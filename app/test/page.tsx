"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { QUESTIONS, type Question, type Answers, computeSimpTest, type UserProfile } from "@/lib/simp"
import { SiteHeader } from "@/components/site-header"
import { GradientBg } from "@/components/gradient-bg"
import { SimpQuestion, type LikertValue } from "@/components/simp-question"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, ArrowRight, Check, RotateCcw, AlertTriangle, Heart, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

const ANSWERS_KEY = "simp_answers_v1"
const RESULT_KEY = "simp_result_v1"
const PROFILE_KEY = "simp_profile_v1"
const TEST_MODE_KEY = "simp_test_mode_v1"
const AI_QUESTIONS_KEY = "simp_ai_questions_v1"

export default function TestPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [showRepeatDialog, setShowRepeatDialog] = useState(false)
  const [showQuickFillDialog, setShowQuickFillDialog] = useState(false)
  const [testMode, setTestMode] = useState<string>("standard")
  const [testStartTime, setTestStartTime] = useState<number | null>(null)
  
  // 加载个人资料
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [profileLoaded, setProfileLoaded] = useState(false)
  
  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem(PROFILE_KEY)
      if (savedProfile) {
        const profile: UserProfile = JSON.parse(savedProfile)
        // 检查必填项是否完整
        const isComplete = profile.name && profile.age && profile.gender
        if (isComplete) {
          setProfile(profile)
        } else {
          // 资料不完整，重定向到个人资料页面
          router.push('/profile')
          return
        }
      } else {
        // 没有资料，重定向到个人资料页面
        router.push('/profile')
        return
      }
      
      // 加载测试模式
      const savedMode = localStorage.getItem(TEST_MODE_KEY)
      if (savedMode) {
        setTestMode(savedMode)
      }
      
      // 设置测试开始时间
      if (!localStorage.getItem('simp_test_start_time')) {
        const startTime = Date.now()
        localStorage.setItem('simp_test_start_time', startTime.toString())
        setTestStartTime(startTime)
      } else {
        setTestStartTime(parseInt(localStorage.getItem('simp_test_start_time') || '0'))
      }
    } catch {
      router.push('/profile')
      return
    }
    setProfileLoaded(true)
  }, [router])
  
  // 根据测试模式选择题库
  const questions = useMemo(() => {
    if (testMode === "standard") {
      return QUESTIONS
    } else {
      // AI模式：从localStorage获取AI生成的题目
      try {
        const aiQuestions = localStorage.getItem(AI_QUESTIONS_KEY)
        if (aiQuestions) {
          const parsed = JSON.parse(aiQuestions)
          console.log('加载AI题目:', parsed.length, '道')
          return parsed as Question[]
        }
      } catch (error) {
        console.error('加载AI题目失败:', error)
      }
      // 如果AI题目加载失败，回退到标准题库
      return QUESTIONS
    }
  }, [testMode])
  
  const total = questions.length

  const [answers, setAnswers] = useState<Answers>({})
  const currentQuestion: Question = useMemo(() => questions[step], [questions, step])
  const currentValue = answers[currentQuestion?.id] as LikertValue | undefined

  useEffect(() => {
    try {
      const saved = localStorage.getItem(ANSWERS_KEY)
      if (saved) {
        const parsed: Answers = JSON.parse(saved)
        setAnswers(parsed)
        // 移动到第一个未回答的问题
        const idx = questions.findIndex((q: Question) => !parsed[q.id])
        setStep(idx === -1 ? 0 : idx)
      }
    } catch {}
  }, [questions])

  useEffect(() => {
    try {
      localStorage.setItem(ANSWERS_KEY, JSON.stringify(answers))
    } catch {}
  }, [answers])

  const answeredCount = questions.filter((q: Question) => answers[q.id]).length
  const progress = Math.round((answeredCount / total) * 100)

  const onSetValue = (v: LikertValue) => {
    const newAnswers = { ...answers, [currentQuestion.id]: v }
    setAnswers(newAnswers)
    
    // 检查连续5题是否选择了相同答案
    if (step >= 4) {
      const recent5 = questions.slice(step - 4, step + 1)
      const recent5Values = recent5.map((q: Question) => newAnswers[q.id]).filter(Boolean)
      
      if (recent5Values.length === 5 && recent5Values.every((val: LikertValue) => val === v)) {
        setShowRepeatDialog(true)
      }
    }
  }

  const canPrev = step > 0
  const canNext = step < total - 1 && !!currentValue
  const canSubmit = answeredCount === total

  const goPrev = () => setStep((s) => Math.max(0, s - 1))
  const goNext = () => {
    if (!currentValue) return
    setStep((s) => Math.min(total - 1, s + 1))
  }
  const resetAll = () => {
    setAnswers({})
    setStep(0)
    try {
      localStorage.removeItem(ANSWERS_KEY)
      localStorage.removeItem(RESULT_KEY)
    } catch {}
  }

  // 快速填充所有题目为中立答案
  const fillAllNeutral = () => {
    const neutralAnswers: Answers = {}
    questions.forEach((q: Question) => {
      neutralAnswers[q.id] = 3 // 中立选项
    })
    setAnswers(neutralAnswers)
    setShowQuickFillDialog(false)
  }
  
  // 显示快速填充确认对话框
  const showQuickFillConfirm = () => {
    setShowQuickFillDialog(true)
  }

  const submit = () => {
    if (!canSubmit) return
    const result = computeSimpTest(answers)
    try {
      localStorage.setItem(RESULT_KEY, JSON.stringify(result))
      // 清理测试模式和AI题目缓存
      localStorage.removeItem(TEST_MODE_KEY)
      localStorage.removeItem(AI_QUESTIONS_KEY)
    } catch {}
    router.push("/result")
  }

  // 如果资料还没加载完成，显示加载状态（骨架屏）
  if (!profileLoaded) {
    return (
      <GradientBg className="min-h-[100dvh] bg-white">
        <SiteHeader className="backdrop-blur supports-[backdrop-filter]:bg-white/50 sticky top-0 border-b" />
        <main className="max-w-3xl mx-auto px-4 md:px-6 py-6 md:py-10">
          {/* 顶部进度与操作区域骨架 */}
          <div className="mb-4 md:mb-6">
            <div className="flex items-center justify-between mb-2">
              <Skeleton className="h-4 w-24" />
              <div className="flex items-center gap-2">
                <Skeleton className="h-8 w-20 rounded-xl" />
                <Skeleton className="h-8 w-16 rounded-xl" />
              </div>
            </div>
            <Skeleton className="h-2 w-full rounded-full" />
          </div>

          <div className="grid gap-6">
            {/* 题干骨架卡片 */}
            <Card className="rounded-2xl">
              <CardContent className="p-6">
                <Skeleton className="h-6 w-32 mb-3" />
                <div className="space-y-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-11/12" />
                  <Skeleton className="h-4 w-10/12" />
                  <Skeleton className="h-4 w-9/12" />
                </div>
              </CardContent>
            </Card>

            {/* 底部按钮骨架 */}
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-10 w-28 rounded-xl" />
              <Skeleton className="h-10 w-28 rounded-xl" />
            </div>

            {/* 提示信息骨架 */}
            <Card className="rounded-2xl">
              <CardContent className="p-4">
                <Skeleton className="h-4 w-2/3 mx-auto" />
              </CardContent>
            </Card>
          </div>
        </main>
      </GradientBg>
    )
  }

  // 获取当前题目的类别名称
  const getCategoryName = (category: string) => {
    const names: Record<string, string> = {
      behavior: "行为模式",
      mindset: "心态观念",
      emotion: "情绪依赖",
      boundary: "个人边界",
      self_worth: "自我价值"
    }
    return names[category] || category
  }

  // 获取测试模式显示名称
  const getTestModeName = () => {
    switch (testMode) {
      case "ai30":
        return "AI快速测试（30题）"
      case "ai60":
        return "AI深度测试（60题）"
      default:
        return "标准测试（50题）"
    }
  }

  return (
    <GradientBg className="min-h-[100dvh] bg-white">
      <SiteHeader className="backdrop-blur supports-[backdrop-filter]:bg-white/50 sticky top-0 border-b" />
      <main className="max-w-3xl mx-auto px-4 md:px-6 py-6 md:py-10">
        <div className="mb-4 md:mb-6">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-muted-foreground" aria-live="polite">
              已完成 {answeredCount} / {total}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="rounded-xl text-xs text-muted-foreground" onClick={showQuickFillConfirm}>
                快速填充
              </Button>
              <Button variant="ghost" className="rounded-xl text-muted-foreground" onClick={resetAll}>
                <RotateCcw className="w-4 h-4 mr-2" />
                重置
              </Button>
            </div>
          </div>
          <Progress value={progress} className="h-2 bg-muted rounded-full" />
        </div>

        <div className="grid gap-6">
          {/* 测试模式提示 */}
          <Card className="rounded-2xl bg-gradient-to-r from-pink-50 to-red-50 border-pink-200/50">
            <CardContent className="p-4 text-sm">
              <div className="flex items-center gap-2 text-pink-700">
                {testMode !== "standard" ? (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span className="font-medium">{getTestModeName()}</span>
                  </>
                ) : (
                  <>
                    <Heart className="w-4 h-4" />
                    <span className="font-medium">{getTestModeName()}</span>
                  </>
                )}
              </div>
              <p className="text-pink-600 mt-1">
                {testMode !== "standard" 
                  ? `AI为您个性化生成的题目，更贴合您的情况`
                  : `精心设计的标准题库，全面评估您的恋爱模式`
                }
              </p>
              <p className="text-pink-600 mt-1">
                当前维度：{getCategoryName(currentQuestion?.category)}
              </p>
            </CardContent>
          </Card>
          
          <SimpQuestion
            index={step}
            total={total}
            text={currentQuestion?.text || ""}
            value={currentValue}
            onChange={onSetValue}
          />

          <div className="flex items-center justify-between gap-3">
            <Button
              onClick={goPrev}
              variant="outline"
              className={cn("rounded-xl", !canPrev && "opacity-50 cursor-not-allowed")}
              disabled={!canPrev}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              上一题
            </Button>

            {step < total - 1 ? (
              <Button
                onClick={goNext}
                className="rounded-xl bg-gradient-to-br from-pink-500 to-red-500 text-white hover:from-pink-600 hover:to-red-600"
                disabled={!canNext}
              >
                下一题
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={submit}
                className="rounded-xl bg-gradient-to-br from-pink-500 to-red-500 text-white hover:from-pink-600 hover:to-red-600"
                disabled={!canSubmit}
              >
                查看结果
                <Check className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>

          {/* 提示信息 */}
          <Card className="rounded-2xl">
            <CardContent className="p-4 text-center text-xs text-muted-foreground">
              <p>提示：测试共 {total} 道题，请诚实作答以获得准确的分析结果</p>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* 重复选择警告对话框 */}
      <AlertDialog open={showRepeatDialog} onOpenChange={setShowRepeatDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              注意
            </AlertDialogTitle>
            <AlertDialogDescription>
              检测到您连续5题选择了相同的答案。建议您根据每道题的具体内容，认真思考后再作答，这样能获得更准确的测试结果。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction className="rounded-xl">知道了</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 快速填充确认对话框 */}
      <AlertDialog open={showQuickFillDialog} onOpenChange={setShowQuickFillDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>快速填充</AlertDialogTitle>
            <AlertDialogDescription>
              将所有未回答的题目填充为"不确定"选项。这可能会影响测试结果的准确性，建议您认真回答每道题目。确定要继续吗？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button variant="outline" className="rounded-xl" onClick={() => setShowQuickFillDialog(false)}>
              取消
            </Button>
            <AlertDialogAction className="rounded-xl" onClick={fillAllNeutral}>
              确定填充
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </GradientBg>
  )
}