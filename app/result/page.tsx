"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { SiteHeader } from "@/components/site-header"
import { GradientBg } from "@/components/gradient-bg"
import { ShareModal } from "@/components/share-modal"
import { computeSimpTest, LEVEL_INFO, type SimpResult, type UserProfile } from "@/lib/simp"
import { saveTestResult } from "@/lib/history"
import { ArrowLeft, Copy, Home, Share2, Heart, AlertCircle, Target, TrendingUp, Brain, Shield, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"

const RESULT_KEY = "simp_result_v1"
const ANSWERS_KEY = "simp_answers_v1"
const PROFILE_KEY = "simp_profile_v1"
const HISTORY_SAVED_TS_KEY = "simp_history_saved_ts_v1"

export default function ResultPage() {
  const [result, setResult] = useState<SimpResult | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [showShareModal, setShowShareModal] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    try {
      // 先检查是否有已保存的结果（从历史记录查看时）
      const savedResult = localStorage.getItem(RESULT_KEY)
      if (savedResult) {
        setResult(JSON.parse(savedResult))
        // 如果是从答题页跳转并且尚未写入历史，这里补录历史记录
        try {
          const r: SimpResult = JSON.parse(savedResult)
          const startTime = localStorage.getItem('simp_test_start_time')
          const lastSavedTs = localStorage.getItem(HISTORY_SAVED_TS_KEY)

          if (startTime && startTime !== lastSavedTs) {
            const testMode = (localStorage.getItem('simp_test_mode_v1') || 'standard') as 'standard' | 'ai30' | 'ai60'
            const questionsCount = testMode === 'ai30' ? 30 : testMode === 'ai60' ? 60 : 50
            const completionTime = Math.floor((Date.now() - parseInt(startTime)) / 1000)

            saveTestResult(r, completionTime, questionsCount, testMode as any)

            // 标记已保存并清理一次性状态，避免重复写入
            localStorage.setItem(HISTORY_SAVED_TS_KEY, startTime)
            localStorage.removeItem('simp_test_start_time')
            localStorage.removeItem('simp_test_mode_v1')
            localStorage.removeItem(ANSWERS_KEY)
          }
        } catch {}
      } else {
        // 获取答案并计算结果
        const savedAnswers = localStorage.getItem(ANSWERS_KEY)
        if (savedAnswers) {
          const answers = JSON.parse(savedAnswers)
          const testResult = computeSimpTest(answers)
          setResult(testResult)
          
          // 保存结果
          localStorage.setItem(RESULT_KEY, JSON.stringify(testResult))
          
          // 保存到历史记录
          const startTime = localStorage.getItem('simp_test_start_time')
          const testMode = localStorage.getItem('simp_test_mode_v1') || 'standard'
          const questionsCount = testMode === 'ai30' ? 30 : testMode === 'ai60' ? 60 : 50
          
          let completionTime = 300 // 默认5分钟
          if (startTime) {
            completionTime = Math.floor((Date.now() - parseInt(startTime)) / 1000)
            localStorage.removeItem('simp_test_start_time')
          }
          
          saveTestResult(testResult, completionTime, questionsCount, testMode as any)
          
          // 清理答案数据
          localStorage.removeItem(ANSWERS_KEY)
        }
      }
      
      // 获取用户资料
      const savedProfile = localStorage.getItem(PROFILE_KEY)
      if (savedProfile) {
        setProfile(JSON.parse(savedProfile))
      }
    } catch (error) {
      console.error("Error loading result:", error)
    }
  }, [])

  const share = () => {
    setShowShareModal(true)
  }

  const copyResult = async () => {
    if (!result) return
    const levelInfo = LEVEL_INFO[result.level]
    const categories = result.score.categoryScores
    
    const text = `【恋爱模式测试结果】
等级：${levelInfo.name}
得分：${result.score.percentage}分
描述：${levelInfo.description}

各维度得分：
• 行为模式：${categories.behavior.percentage}%
• 心态观念：${categories.mindset.percentage}%
• 情绪依赖：${categories.emotion.percentage}%
• 个人边界：${categories.boundary.percentage}%
• 自我价值：${categories.self_worth.percentage}%

主要问题：
${result.analysis.mainIssues.map(issue => `• ${issue}`).join('\n')}

改善建议：
${result.analysis.suggestions.map(sug => `• ${sug}`).join('\n')}
${result.analysis.strengths.length > 0 ? `\n优势：\n${result.analysis.strengths.map(str => `• ${str}`).join('\n')}` : ''}`

    try {
      await navigator.clipboard.writeText(text)
      toast({
        title: "复制成功",
        description: "完整结果已复制到剪贴板",
      })
    } catch {
      toast({
        title: "复制失败",
        description: "无法访问剪贴板，请重试",
        variant: "destructive",
      })
    }
  }

  const retake = () => {
    try {
      localStorage.removeItem(RESULT_KEY)
      localStorage.removeItem(ANSWERS_KEY)
    } catch {}
  }

  if (!result) {
    return (
      <GradientBg className="min-h-[100dvh] bg-white">
        <SiteHeader />
        <main className="max-w-3xl mx-auto px-4 md:px-6 py-12 md:py-16">
          <Card className="rounded-2xl">
            <CardContent className="p-8 md:p-10 text-center">
              <div className="text-xl md:text-2xl font-semibold mb-3">尚未生成结果</div>
              <p className="text-muted-foreground mb-6">请先完成测试，然后在这里查看你的恋爱模式分析。</p>
              <Link href="/test">
                <Button className="rounded-xl bg-gradient-to-br from-pink-500 to-red-500 text-white hover:from-pink-600 hover:to-red-600">
                  去开始测试
                  <Heart className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </main>
      </GradientBg>
    )
  }

  const levelInfo = LEVEL_INFO[result.level]
  const categories = result.score.categoryScores
  const gradient = levelInfo.gradient

  // 各维度数据
  const dimensions = [
    {
      name: "行为模式",
      key: "behavior",
      score: categories.behavior.percentage,
      icon: Brain,
      color: "from-blue-500 to-purple-500",
      description: "日常互动中的具体行为表现"
    },
    {
      name: "心态观念",
      key: "mindset",
      score: categories.mindset.percentage,
      icon: Target,
      color: "from-purple-500 to-pink-500",
      description: "对爱情和关系的认知理念"
    },
    {
      name: "情绪依赖",
      key: "emotion",
      score: categories.emotion.percentage,
      icon: Heart,
      color: "from-pink-500 to-red-500",
      description: "情绪独立性和依赖程度"
    },
    {
      name: "个人边界",
      key: "boundary",
      score: categories.boundary.percentage,
      icon: Shield,
      color: "from-orange-500 to-red-500",
      description: "建立和维护边界的能力"
    },
    {
      name: "自我价值",
      key: "self_worth",
      score: categories.self_worth.percentage,
      icon: TrendingUp,
      color: "from-yellow-500 to-orange-500",
      description: "自我价值感和自信水平"
    },
  ]

  return (
    <GradientBg className="min-h-[100dvh] bg-white">
      <SiteHeader className="backdrop-blur supports-[backdrop-filter]:bg-white/50 sticky top-0 border-b" />
      <main className="max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="grid lg:grid-cols-[1.2fr_1fr] gap-8">
          <section>
            {/* 主要结果卡片 */}
            <div className={cn("rounded-3xl p-6 md:p-8 border relative overflow-hidden")}>
              <div className={cn("absolute inset-0 opacity-20 bg-gradient-to-br", gradient)} />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <Link href="/" className="text-sm text-muted-foreground hover:underline flex items-center">
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    返回首页
                  </Link>
                  <div className="flex gap-2">
                    <Button variant="outline" className="rounded-xl bg-transparent" onClick={copyResult}>
                      复制结果
                      <Copy className="w-4 h-4 ml-2" />
                    </Button>
                    <Button
                      className="rounded-xl bg-gradient-to-br from-pink-500 to-red-500 text-white hover:from-pink-600 hover:to-red-600"
                      onClick={share}
                    >
                      分享
                      <Share2 className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-6">
                  <div>
                    <div className="text-sm text-muted-foreground">你的恋爱模式等级</div>
                    <div className="text-4xl md:text-6xl font-semibold tracking-tight">
                      <span className={cn("text-transparent bg-clip-text bg-gradient-to-br", gradient)}>
                        {levelInfo.name}
                      </span>
                    </div>
                    <div className="mt-3 text-sm md:text-base text-muted-foreground">{levelInfo.description}</div>
                    <div className="mt-4 flex items-center gap-4">
                      <div className="text-2xl md:text-3xl font-bold">{result.score.percentage}分</div>
                      <div className="text-sm text-muted-foreground">综合得分</div>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <div
                      className={cn(
                        "w-28 h-28 md:w-32 md:h-32 rounded-full border-4 border-white flex items-center justify-center text-5xl bg-gradient-to-br shadow-lg",
                        gradient,
                      )}
                    >
                      <span>{levelInfo.emoji}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 维度得分 */}
            <div className="mt-6 grid gap-4">
              {dimensions.map((dim) => (
                <div key={dim.key} className="rounded-2xl border p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className={cn("w-8 h-8 rounded-lg bg-gradient-to-br text-white flex items-center justify-center", dim.color)}>
                        <dim.icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-medium">{dim.name}</div>
                        <div className="text-xs text-muted-foreground">{dim.description}</div>
                      </div>
                    </div>
                    <div className="text-xl font-bold">{dim.score}%</div>
                  </div>
                  <div className="relative h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className={cn("absolute left-0 top-0 h-full bg-gradient-to-r", dim.color)}
                      style={{ width: `${dim.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* 主要问题 */}
            {result.analysis.mainIssues.length > 0 && (
              <Card className="rounded-2xl mt-6">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-red-500 to-pink-500 text-white flex items-center justify-center">
                      <AlertCircle className="w-4 h-4" />
                    </div>
                    <div className="font-semibold">主要问题</div>
                  </div>
                  <ul className="space-y-2">
                    {result.analysis.mainIssues.map((issue, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <span className="text-red-500 mt-0.5">•</span>
                        <span>{issue}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* 下一步 */}
            <Card className="rounded-2xl mt-6">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center">
                    <Target className="w-4 h-4" />
                  </div>
                  <div className="font-semibold">下一步</div>
                </div>
                <div className="grid gap-3">
                  <Link href="/test" onClick={retake}>
                    <Button variant="outline" className="w-full rounded-xl bg-transparent hover:bg-muted/50">
                      🔄 再测一次
                    </Button>
                  </Link>
                  <Link href="/">
                    <Button className="w-full rounded-xl bg-gradient-to-br from-pink-500 to-red-500 text-white hover:from-pink-600 hover:to-red-600">
                      🏠 返回首页
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </section>

          <aside className="space-y-6">
            {/* 改善建议 */}
            {result.analysis.suggestions.length > 0 && (
              <Card className="rounded-2xl">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 text-white flex items-center justify-center">
                      <Brain className="w-4 h-4" />
                    </div>
                    <div className="font-semibold">改善建议</div>
                  </div>
                  <ul className="space-y-3">
                    {result.analysis.suggestions.map((suggestion, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <span className="text-purple-500 mt-0.5">💡</span>
                        <span>{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* 优势 */}
            {result.analysis.strengths.length > 0 && (
              <Card className="rounded-2xl">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div className="font-semibold">你的优势</div>
                  </div>
                  <ul className="space-y-2">
                    {result.analysis.strengths.map((strength, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <span className="text-emerald-500 mt-0.5">✨</span>
                        <span>{strength}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* 等级说明 */}
            <Card className="rounded-2xl">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className={cn("w-8 h-8 rounded-xl bg-gradient-to-br text-white flex items-center justify-center", gradient)}>
                    <Heart className="w-4 h-4" />
                  </div>
                  <div className="font-semibold">关于{levelInfo.name}</div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <div className="text-sm font-medium text-foreground mb-2">称号</div>
                    <div className="text-sm text-muted-foreground">{levelInfo.title}</div>
                  </div>
                  
                  <div className="pt-2 border-t border-muted/30">
                    <div className="text-sm font-medium text-foreground mb-2">特征描述</div>
                    <div className="text-sm text-muted-foreground leading-relaxed">
                      {levelInfo.description}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-muted/30">
                    <div className="text-sm font-medium text-foreground mb-2">得分范围</div>
                    <div className="text-sm text-muted-foreground">
                      {result.level === "ultimate" && "80-100分：极度需要关注"}
                      {result.level === "extreme" && "65-79分：严重问题"}
                      {result.level === "moderate" && "50-64分：中度问题"}
                      {result.level === "mild" && "35-49分：轻度倾向"}
                      {result.level === "normal" && "0-34分：健康状态"}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 查看详细报告按钮 */}
            <Card className="rounded-2xl bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold mb-2">获取深度分析报告</h3>
                    <p className="text-sm text-muted-foreground">
                      查看更详细的维度分析、个性化建议和行动计划
                    </p>
                  </div>
                  <Link href="/report">
                    <Button className="rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                      查看详细报告
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* 专业建议 */}
            {(result.level === "ultimate" || result.level === "extreme") && (
              <Card className="rounded-2xl border-red-200 bg-red-50">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-xl bg-red-500 text-white flex items-center justify-center">
                      <AlertCircle className="w-4 h-4" />
                    </div>
                    <div className="font-semibold text-red-700">重要提醒</div>
                  </div>
                  <p className="text-sm text-red-600 leading-relaxed">
                    你的测试结果显示存在较严重的关系模式问题。强烈建议寻求专业心理咨询师的帮助，以建立更健康的亲密关系。记住，寻求帮助是勇敢的表现，不是软弱。
                  </p>
                </CardContent>
              </Card>
            )}
          </aside>
        </div>
      </main>
      <footer className="py-10">
        <div className="max-w-6xl mx-auto px-4 md:px-6 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} 恋爱模式测试 · 仅供参考与自我探索，不作为专业心理诊断依据
        </div>
      </footer>
      
      {/* 分享模态框 */}
      {result && (
        <ShareModal
          open={showShareModal}
          onOpenChange={setShowShareModal}
          result={result}
          userName={profile?.name}
        />
      )}
    </GradientBg>
  )
}