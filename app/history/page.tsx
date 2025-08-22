"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { SiteHeader } from "@/components/site-header"
import { GradientBg } from "@/components/gradient-bg"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Trash2,
  BarChart,
  FileText,
  Heart,
  Brain,
  Shield,
  Target,
  Award,
  ChevronRight,
  History as HistoryIcon
} from "lucide-react"
import { 
  getTestHistory, 
  clearAllHistory, 
  deleteTestHistory,
  getHistoryStats,
  getOverallTrend,
  type TestHistory 
} from "@/lib/history"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

export default function HistoryPage() {
  const router = useRouter()
  const [history, setHistory] = useState<TestHistory[]>([])
  const [stats, setStats] = useState(getHistoryStats())
  const [showClearDialog, setShowClearDialog] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [trend, setTrend] = useState(getOverallTrend())

  useEffect(() => {
    const historyData = getTestHistory()
    setHistory(historyData)
    setStats(getHistoryStats())
    setTrend(getOverallTrend())
  }, [])

  const handleDelete = (id: string) => {
    if (deleteTestHistory(id)) {
      const newHistory = history.filter(h => h.id !== id)
      setHistory(newHistory)
      setStats(getHistoryStats())
      setTrend(getOverallTrend())
      toast.success("已删除该记录")
    }
  }

  const handleClearAll = () => {
    if (clearAllHistory()) {
      setHistory([])
      setStats(null)
      setTrend({ dates: [], scores: [], levels: [] })
      toast.success("已清空所有历史记录")
    }
    setShowClearDialog(false)
  }

  const getLevelColor = (level: string) => {
    const colors = {
      normal: "text-green-600 bg-green-50",
      mild: "text-blue-600 bg-blue-50",
      moderate: "text-yellow-600 bg-yellow-50",
      extreme: "text-orange-600 bg-orange-50",
      ultimate: "text-red-600 bg-red-50"
    }
    return colors[level as keyof typeof colors] || "text-gray-600 bg-gray-50"
  }

  const getLevelName = (level: string) => {
    const names = {
      normal: "正常",
      mild: "轻度",
      moderate: "中度",
      extreme: "重度",
      ultimate: "终极"
    }
    return names[level as keyof typeof names] || level
  }

  const getCategoryIcon = (category: string) => {
    const icons = {
      behavior: Heart,
      mindset: Brain,
      emotion: Target,
      boundary: Shield,
      self_worth: Award
    }
    const Icon = icons[category as keyof typeof icons] || Heart
    return <Icon className="w-4 h-4" />
  }

  const getCategoryName = (category: string) => {
    const names = {
      behavior: "行为模式",
      mindset: "心态观念",
      emotion: "情绪依赖",
      boundary: "个人边界",
      self_worth: "自我价值"
    }
    return names[category as keyof typeof names] || category
  }

  const getTrendIcon = (trend: string | undefined) => {
    if (trend === 'improving') return <TrendingDown className="w-4 h-4 text-green-500" />
    if (trend === 'declining') return <TrendingUp className="w-4 h-4 text-red-500" />
    return <Minus className="w-4 h-4 text-gray-500" />
  }

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}分${secs}秒`
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    
    if (days === 0) return "今天"
    if (days === 1) return "昨天"
    if (days < 7) return `${days}天前`
    if (days < 30) return `${Math.floor(days / 7)}周前`
    if (days < 365) return `${Math.floor(days / 30)}个月前`
    return date.toLocaleDateString('zh-CN')
  }

  if (history.length === 0) {
    return (
      <GradientBg className="min-h-[100dvh] bg-white">
        <SiteHeader />
        <main className="max-w-4xl mx-auto px-4 md:px-6 py-12 md:py-16">
          <Button
            variant="ghost"
            className="mb-6 -ml-2"
            onClick={() => router.push("/")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回首页
          </Button>

          <Card className="rounded-2xl">
            <CardContent className="p-12 text-center">
              <HistoryIcon className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h2 className="text-2xl font-semibold mb-2">暂无测试记录</h2>
              <p className="text-muted-foreground mb-6">
                完成测试后，您的历史记录将显示在这里
              </p>
              <Link href="/test-mode">
                <Button className="rounded-xl">
                  开始第一次测试
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </main>
      </GradientBg>
    )
  }

  return (
    <GradientBg className="min-h-[100dvh] bg-white">
      <SiteHeader />
      <main className="max-w-6xl mx-auto px-4 md:px-6 py-12 md:py-16">
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            className="-ml-2"
            onClick={() => router.push("/")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回首页
          </Button>
          
          {history.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              className="text-red-600 hover:text-red-700"
              onClick={() => setShowClearDialog(true)}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              清空历史
            </Button>
          )}
        </div>

        <div className="space-y-6">
          {/* 统计概览 */}
          {stats && (
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart className="w-5 h-5" />
                  测试统计
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">总测试次数</p>
                    <p className="text-2xl font-semibold">{stats.totalTests}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">平均得分</p>
                    <div className="flex items-center gap-2">
                      <p className="text-2xl font-semibold">{stats.averageScore.toFixed(1)}</p>
                      {getTrendIcon(stats.trend)}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">最佳维度</p>
                    <div className="flex items-center gap-2">
                      {getCategoryIcon(stats.bestCategory)}
                      <p className="text-sm font-medium">{getCategoryName(stats.bestCategory)}</p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">待改善维度</p>
                    <div className="flex items-center gap-2">
                      {getCategoryIcon(stats.worstCategory)}
                      <p className="text-sm font-medium">{getCategoryName(stats.worstCategory)}</p>
                    </div>
                  </div>
                </div>

                {/* 趋势提示 */}
                {stats.trend !== 'stable' && (
                  <Alert className="mt-4">
                    <AlertDescription className="flex items-center gap-2">
                      {stats.trend === 'improving' ? (
                        <>
                          <TrendingDown className="w-4 h-4 text-green-500" />
                          <span>太棒了！您的测试结果呈改善趋势，继续保持！</span>
                        </>
                      ) : (
                        <>
                          <TrendingUp className="w-4 h-4 text-orange-500" />
                          <span>最近的测试结果有所波动，建议关注相关维度的改善。</span>
                        </>
                      )}
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          )}

          {/* 历史记录列表 */}
          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle>测试历史</CardTitle>
              <CardDescription>
                最近 {history.length} 次测试记录
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {history.map((item) => (
                  <Card key={item.id} className="rounded-xl hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 space-y-2">
                          {/* 第一行：日期和等级 */}
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Calendar className="w-4 h-4" />
                              <span>{formatDate(item.date)}</span>
                            </div>
                            <Badge className={cn("rounded-full", getLevelColor(item.result.level))}>
                              {getLevelName(item.result.level)}舔狗
                            </Badge>
                            {item.testMode !== 'standard' && (
                              <Badge variant="outline" className="rounded-full">
                                {item.testMode === 'ai30' ? 'AI快速' : 'AI深度'}
                              </Badge>
                            )}
                          </div>
                          
                          {/* 第二行：详细信息 */}
                          <div className="flex items-center gap-4 text-sm">
                            <div className="flex items-center gap-1">
                              <span className="text-muted-foreground">总分:</span>
                              <span className="font-medium">{item.result?.score?.percentage ?? 0}</span>
                            </div>
                            <div className="flex items-center gap-1 text-muted-foreground">
                              <Clock className="w-3.5 h-3.5" />
                              <span>{formatDuration(item.completionTime)}</span>
                            </div>
                            <div className="flex items-center gap-1 text-muted-foreground">
                              <FileText className="w-3.5 h-3.5" />
                              <span>{item.questionsCount}题</span>
                            </div>
                          </div>
                          
                          {/* 第三行：各维度得分 */}
                          <div className="flex flex-wrap gap-2">
                            {Object.entries((item.result as any)?.score?.categoryScores || {}).map(([cat, info]: [string, any]) => (
                              <div key={cat} className="flex items-center gap-1 text-xs">
                                {getCategoryIcon(cat)}
                                <span className="text-muted-foreground">{getCategoryName(cat)}:</span>
                                <span className="font-medium">{(typeof info === 'object' && info ? (info as any).percentage : (typeof info === 'number' ? info : 0))}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        
                        {/* 操作按钮 */}
                        <div className="flex gap-2 ml-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              // 保存该结果到localStorage并跳转到结果页
                              localStorage.setItem('simp_result_v1', JSON.stringify(item.result))
                              router.push('/result')
                            }}
                          >
                            查看详情
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => setDeleteId(item.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 清空确认对话框 */}
        <AlertDialog open={showClearDialog} onOpenChange={setShowClearDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>确认清空所有历史记录？</AlertDialogTitle>
              <AlertDialogDescription>
                此操作将永久删除所有测试历史记录，无法恢复。
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>取消</AlertDialogCancel>
              <AlertDialogAction
                className="bg-red-600 hover:bg-red-700"
                onClick={handleClearAll}
              >
                确认清空
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* 删除单条确认对话框 */}
        <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>确认删除这条记录？</AlertDialogTitle>
              <AlertDialogDescription>
                此操作将永久删除该测试记录，无法恢复。
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>取消</AlertDialogCancel>
              <AlertDialogAction
                className="bg-red-600 hover:bg-red-700"
                onClick={() => {
                  if (deleteId) {
                    handleDelete(deleteId)
                    setDeleteId(null)
                  }
                }}
              >
                确认删除
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </main>
    </GradientBg>
  )
}