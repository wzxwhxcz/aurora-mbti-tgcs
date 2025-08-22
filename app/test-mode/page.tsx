"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SiteHeader } from "@/components/site-header"
import { GradientBg } from "@/components/gradient-bg"
import { type UserProfile } from "@/lib/simp"
import { getAPIConfig } from "@/lib/api-config"
import { consumeStream, type StreamMessage } from "@/lib/stream-utils"
import { GenerationProgress } from "@/components/generation-progress"
import { ArrowLeft, ArrowRight, Sparkles, Zap, Brain, Loader, Heart, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"
import { Skeleton } from "@/components/ui/skeleton"

const PROFILE_KEY = "simp_profile_v1"

type TestMode = "standard" | "ai30" | "ai60"

export default function TestModePage() {
  const router = useRouter()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [selectedMode, setSelectedMode] = useState<TestMode>("standard")
  const [isGenerating, setIsGenerating] = useState(false)
  const [showProgress, setShowProgress] = useState(false)
  const [hasUnfinishedTest, setHasUnfinishedTest] = useState(false)
  const { toast } = useToast()
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem(PROFILE_KEY)
      if (savedProfile) {
        const profile: UserProfile = JSON.parse(savedProfile)
        const isComplete = profile.name && profile.age && profile.gender
        if (isComplete) {
          setProfile(profile)
        } else {
          router.push('/profile')
          return
        }
      } else {
        router.push('/profile')
        return
      }
      
      // 检查是否有未完成的测试
      const savedAnswers = localStorage.getItem('simp_answers_v1')
      if (savedAnswers) {
        const answers = JSON.parse(savedAnswers)
        if (Object.keys(answers).length > 0) {
          setHasUnfinishedTest(true)
        }
      }
    } catch {
      router.push('/profile')
      return
    }
  }, [router])

  const startTest = async () => {
    if (!profile) return
    
    if (selectedMode === "standard") {
      // 设置标准模式到localStorage
      try {
        localStorage.setItem("simp_test_mode_v1", "standard")
        // 清理AI题目缓存，确保使用标准题库
        localStorage.removeItem("simp_ai_questions_v1")
      } catch {}
      router.push("/test")
      return
    }

    // AI生成题目（使用流式API）
    setIsGenerating(true)
    setShowProgress(true)
    
    try {
      const questionCount = selectedMode === "ai30" ? 30 : 60
      const apiConfig = getAPIConfig()

      // 准备可取消的请求
      const controller = new AbortController()
      abortRef.current = controller
      
      // 调用流式AI生成API
      const response = await fetch('/api/generate-simp-questions-stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          profile,
          questionCount,
          apiConfig,
          testType: 'simp'
        }),
        signal: controller.signal
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `生成失败 (状态码: ${response.status})`)
      }
      
      let allQuestions: any[] = []
      let lastProgress = 0
      
      // 处理流式响应
      await consumeStream(response, (message: StreamMessage) => {
        // 更新进度对话框
        const updateProgress = (window as any).__updateGenerationProgress
        
        switch (message.type) {
          case 'start':
            if (updateProgress) {
              updateProgress({
                message: message.message || '开始生成题目...',
                progress: 0,
                status: 'generating'
              })
            }
            break
            
          case 'progress':
            if (message.questions) {
              // 累积所有题目
              allQuestions = [...allQuestions, ...message.questions]
            }
            
            if (message.current && message.total) {
              const progress = Math.round((message.current / message.total) * 100)
              lastProgress = progress
              
              if (updateProgress) {
                updateProgress({
                  progress,
                  current: message.current,
                  total: message.total,
                  message: `正在生成题目...`,
                  status: 'generating',
                  questions: message.questions || []
                })
              }
            }
            break
            
          case 'complete':
            if (message.questions) {
              allQuestions = message.questions
            }
            
            // 保存题目
            localStorage.setItem("simp_ai_questions_v1", JSON.stringify(allQuestions))
            localStorage.setItem("simp_test_mode_v1", selectedMode)
            
            if (updateProgress) {
              updateProgress({
                progress: 100,
                message: '题目生成成功！',
                status: 'complete'
              })
            }
            
            // 延迟一下让用户看到成功消息
            setTimeout(() => {
              setShowProgress(false)
              router.push("/test")
            }, 1500)
            break
            
          case 'error':
            throw new Error(message.error || 'AI生成题目失败')
        }
      })
      
    } catch (error) {
      console.error('生成题目失败:', error)
      const isAbort = (error as any)?.name === 'AbortError'
      
      // 更新进度对话框显示状态
      const updateProgress = (window as any).__updateGenerationProgress
      if (updateProgress) {
        updateProgress({
          status: 'error',
          message: isAbort ? '已取消生成' : (error instanceof Error ? error.message : '生成失败，请重试')
        })
      }
      
      if (isAbort) {
        toast({
          title: "已取消",
          description: "已取消AI题目生成"
        })
      } else {
        toast({
          title: "生成失败",
          description: error instanceof Error ? error.message : "AI生成题目失败，请重试或选择标准模式",
          variant: "destructive",
        })
      }

      abortRef.current = null
      
      setTimeout(() => {
        setShowProgress(false)
        setIsGenerating(false)
      }, 1000)
    }
  }

  const modes = [
    {
      id: "standard" as TestMode,
      title: "标准测试",
      subtitle: "50道固定题目",
      description: "使用精心设计的标准题库，全面评估你的恋爱行为模式",
      icon: Heart,
      gradient: "from-pink-500 to-red-500",
      duration: "10-15分钟",
      recommended: true,
    },
    {
      id: "ai30" as TestMode,
      title: "AI快速测试",
      subtitle: "30道AI题目",
      description: "AI根据你的个人资料生成个性化题目，更贴合你的情况",
      icon: Zap,
      gradient: "from-purple-500 to-pink-500",
      duration: "5-8分钟",
    },
    {
      id: "ai60" as TestMode,
      title: "AI深度测试",
      subtitle: "60道AI题目",
      description: "AI生成更多题目，深度分析你的恋爱行为模式",
      icon: Brain,
      gradient: "from-orange-500 to-red-500",
      duration: "15-20分钟",
    },
  ]

  if (!profile) {
    return (
      <GradientBg className="min-h-[100dvh] bg-white">
        <SiteHeader />
        <main className="max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-12">
          <div className="mb-8">
            <Skeleton className="h-4 w-28 mb-4" />
            <div className="text-center space-y-4">
              <Skeleton className="h-8 w-56 mx-auto" />
              <Skeleton className="h-5 w-80 mx-auto" />
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="rounded-2xl">
                <CardHeader className="pb-4">
                  <Skeleton className="h-12 w-12 rounded-xl mb-3" />
                  <Skeleton className="h-5 w-24 mb-2" />
                  <Skeleton className="h-4 w-32" />
                </CardHeader>
                <CardContent className="pt-0 space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-4 w-2/3" />
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-3 w-28" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center">
            <Skeleton className="h-12 w-40 mx-auto rounded-xl" />
          </div>
        </main>
      </GradientBg>
    )
  }

  return (
    <GradientBg className="min-h-[100dvh] bg-white">
      <SiteHeader />
      <main className="max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="mb-8">
          <Link href="/profile" className="inline-flex items-center text-sm text-muted-foreground hover:underline mb-4">
            <ArrowLeft className="w-4 h-4 mr-1" />
            返回资料页
          </Link>
          <div className="text-center space-y-4">
            <h1 className="text-3xl md:text-4xl font-semibold">选择测试模式</h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              选择适合你的测试方式，标准模式或AI个性化模式
            </p>
          </div>
        </div>

        {/* 用户信息提示 */}
        <Card className="rounded-2xl bg-gradient-to-r from-pink-50 to-red-50 border-pink-200/50 mb-6">
          <CardContent className="p-4 text-sm">
            <div className="flex items-center gap-2 text-pink-700">
              <Heart className="w-4 h-4" />
              <span className="font-medium">欢迎，{profile.name}！</span>
            </div>
            <p className="text-pink-600 mt-1">
              请选择一种测试模式，我们将为你生成最适合的题目
            </p>
          </CardContent>
        </Card>

        {/* 未完成测试提示 */}
        {hasUnfinishedTest && (
          <Card className="rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200/50 mb-6">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-amber-700 font-medium mb-1">
                    <AlertCircle className="w-4 h-4" />
                    您有未完成的测试
                  </div>
                  <p className="text-amber-600 text-sm">
                    检测到您之前有未完成的测试，是否要继续？
                  </p>
                </div>
                <div className="flex gap-2 ml-4">
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-lg"
                    onClick={() => {
                      localStorage.removeItem('simp_answers_v1')
                      localStorage.removeItem('simp_test_start_time')
                      setHasUnfinishedTest(false)
                      toast({
                        title: "已清除",
                        description: "之前的测试进度已清除"
                      })
                    }}
                  >
                    重新开始
                  </Button>
                  <Button
                    size="sm"
                    className="rounded-lg bg-amber-600 hover:bg-amber-700"
                    onClick={() => router.push('/test')}
                  >
                    继续测试
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 测试模式卡片 */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {modes.map((mode) => {
            const Icon = mode.icon
            const isSelected = selectedMode === mode.id
            return (
              <Card
                key={mode.id}
                className={cn(
                  "rounded-2xl cursor-pointer transition-all",
                  isSelected ? "ring-2 ring-pink-500 shadow-lg" : "hover:shadow-md",
                  mode.recommended && "relative"
                )}
                onClick={() => setSelectedMode(mode.id)}
              >
                {mode.recommended && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-pink-500 to-red-500 text-white">
                      推荐
                    </span>
                  </div>
                )}
                <CardHeader className="pb-4">
                  <div className={cn("w-12 h-12 rounded-xl bg-gradient-to-br text-white flex items-center justify-center mb-3", mode.gradient)}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-lg">{mode.title}</CardTitle>
                  <p className="text-sm text-muted-foreground">{mode.subtitle}</p>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
                    {mode.description}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Sparkles className="w-3 h-3" />
                    <span>预计时长：{mode.duration}</span>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* 开始测试按钮 */}
        <div className="text-center">
          <Button
            onClick={startTest}
            disabled={isGenerating}
            className={cn(
              "rounded-xl px-8 py-6 text-lg",
              isGenerating 
                ? "opacity-50 cursor-not-allowed" 
                : "bg-gradient-to-br from-pink-500 to-red-500 text-white hover:from-pink-600 hover:to-red-600"
            )}
          >
            {isGenerating ? (
              <>
                <Loader className="w-5 h-5 mr-2 animate-spin" />
                正在生成题目...
              </>
            ) : (
              <>
                开始测试
                <ArrowRight className="w-5 h-5 ml-2" />
              </>
            )}
          </Button>
        </div>

        {/* 说明信息 */}
        <div className="mt-12 grid md:grid-cols-2 gap-6">
          <Card className="rounded-2xl">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-500" />
                关于AI生成
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-purple-500 mt-0.5">•</span>
                  <span>AI会根据你的年龄、性别、关系状态生成个性化题目</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-500 mt-0.5">•</span>
                  <span>题目更贴合你的实际情况，分析更精准</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-500 mt-0.5">•</span>
                  <span>生成过程需要10-30秒，请耐心等待</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="rounded-2xl">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Heart className="w-4 h-4 text-pink-500" />
                温馨提示
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-pink-500 mt-0.5">•</span>
                  <span>请根据真实情况作答，确保结果准确</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-pink-500 mt-0.5">•</span>
                  <span>测试结果仅供参考，不作为专业诊断</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-pink-500 mt-0.5">•</span>
                  <span>如需专业帮助，请咨询心理咨询师</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </main>
      
      {/* 生成进度对话框 */}
      <GenerationProgress
        open={showProgress}
        onOpenChange={setShowProgress}
        title="AI正在生成个性化题目"
        description={`正在为您生成${selectedMode === "ai30" ? "30" : "60"}道个性化舔狗测试题目...`}
        cancelable={true}
        onCancel={() => {
          try {
            abortRef.current?.abort()
          } finally {
            setIsGenerating(false)
          }
        }}
      />
    </GradientBg>
  )
}