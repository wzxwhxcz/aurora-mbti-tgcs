"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { SiteHeader } from "@/components/site-header"
import { GradientBg } from "@/components/gradient-bg"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle,
  Info,
  Target,
  Brain,
  Heart,
  Shield,
  Award,
  BookOpen,
  Lightbulb,
  Calendar,
  Clock,
  TrendingUp,
  AlertCircle,
  ChevronRight,
  Download,
  Share2
} from "lucide-react"
import { type SimpResult, type UserProfile } from "@/lib/simp"
import { generateDetailedAnalysis, type DetailedAnalysis } from "@/lib/detailed-analysis"
import { ShareModal } from "@/components/share-modal"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

const RESULT_KEY = "simp_result_v1"
const PROFILE_KEY = "simp_profile_v1"

export default function ReportPage() {
  const router = useRouter()
  const [result, setResult] = useState<SimpResult | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [analysis, setAnalysis] = useState<DetailedAnalysis | null>(null)
  const [activeTab, setActiveTab] = useState("overview")
  const [showShareModal, setShowShareModal] = useState(false)

  useEffect(() => {
    try {
      // 加载测试结果
      const savedResult = localStorage.getItem(RESULT_KEY)
      if (savedResult) {
        const resultData = JSON.parse(savedResult) as SimpResult
        setResult(resultData)
        
        // 加载用户资料
        const savedProfile = localStorage.getItem(PROFILE_KEY)
        const profileData = savedProfile ? JSON.parse(savedProfile) : null
        setProfile(profileData)
        
        // 生成详细分析
        const detailedAnalysis = generateDetailedAnalysis(resultData, profileData)
        setAnalysis(detailedAnalysis)
      } else {
        // 没有结果，返回首页
        router.push('/')
      }
    } catch (error) {
      console.error("加载报告失败:", error)
      router.push('/')
    }
  }, [router])

  if (!result || !analysis) {
    return (
      <GradientBg className="min-h-[100dvh] bg-white">
        <SiteHeader />
        <main className="max-w-4xl mx-auto px-4 md:px-6 py-12 md:py-16">
          <Card className="rounded-2xl">
            <CardContent className="p-12 text-center">
              <div className="text-xl font-semibold mb-2">正在生成详细报告...</div>
              <p className="text-muted-foreground">请稍等片刻</p>
            </CardContent>
          </Card>
        </main>
      </GradientBg>
    )
  }

  const getSeverityColor = (severity: string) => {
    const colors = {
      low: "text-green-600 bg-green-50",
      medium: "text-yellow-600 bg-yellow-50",
      high: "text-orange-600 bg-orange-50",
      critical: "text-red-600 bg-red-50"
    }
    return colors[severity as keyof typeof colors] || "text-gray-600 bg-gray-50"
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
    return <Icon className="w-5 h-5" />
  }

  return (
    <GradientBg className="min-h-[100dvh] bg-white">
      <SiteHeader />
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
        {/* 返回按钮 */}
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            className="-ml-2"
            onClick={() => router.push("/result")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回结果页
          </Button>
          
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              导出PDF
            </Button>
            <Button variant="outline" size="sm" onClick={() => setShowShareModal(true)}>
              <Share2 className="w-4 h-4 mr-2" />
              分享
            </Button>
          </div>
        </div>

        {/* 报告标题 */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">恋爱模式详细分析报告</h1>
          <p className="text-muted-foreground">
            生成时间：{new Date().toLocaleDateString('zh-CN')}
          </p>
        </div>

        {/* 核心摘要 */}
        <Card className="rounded-2xl mb-6">
          <CardHeader>
            <CardTitle className="text-2xl">{analysis.summary.title}</CardTitle>
            <Badge className={cn("w-fit", getSeverityColor(analysis.summary.severity))}>
              {analysis.summary.severity === 'critical' ? '严重' : 
               analysis.summary.severity === 'high' ? '高风险' :
               analysis.summary.severity === 'medium' ? '中等' : '轻微'}
            </Badge>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed">
              {analysis.summary.description}
            </p>
          </CardContent>
        </Card>

        {/* 标签页导航 */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid grid-cols-5 w-full">
            <TabsTrigger value="overview">总览</TabsTrigger>
            <TabsTrigger value="dimensions">维度分析</TabsTrigger>
            <TabsTrigger value="advice">个性建议</TabsTrigger>
            <TabsTrigger value="action">行动计划</TabsTrigger>
            <TabsTrigger value="knowledge">心理知识</TabsTrigger>
          </TabsList>

          {/* 总览标签 */}
          <TabsContent value="overview" className="space-y-6">
            {/* 警示信号 */}
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  警示信号
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {analysis.warningSignals.red.length > 0 && (
                  <Alert className="border-red-200 bg-red-50">
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                    <AlertTitle className="text-red-800">红色警报</AlertTitle>
                    <AlertDescription>
                      <ul className="mt-2 space-y-1">
                        {analysis.warningSignals.red.map((signal, i) => (
                          <li key={i} className="text-red-700">• {signal}</li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                )}
                
                {analysis.warningSignals.yellow.length > 0 && (
                  <Alert className="border-yellow-200 bg-yellow-50">
                    <Info className="h-4 w-4 text-yellow-600" />
                    <AlertTitle className="text-yellow-800">黄色警告</AlertTitle>
                    <AlertDescription>
                      <ul className="mt-2 space-y-1">
                        {analysis.warningSignals.yellow.map((signal, i) => (
                          <li key={i} className="text-yellow-700">• {signal}</li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                )}
                
                {analysis.warningSignals.green.length > 0 && (
                  <Alert className="border-green-200 bg-green-50">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <AlertTitle className="text-green-800">积极信号</AlertTitle>
                    <AlertDescription>
                      <ul className="mt-2 space-y-1">
                        {analysis.warningSignals.green.map((signal, i) => (
                          <li key={i} className="text-green-700">• {signal}</li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            {/* 各维度得分概览 */}
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>各维度得分</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(analysis.dimensions).map(([key, dim]) => (
                  <div key={key} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getCategoryIcon(key)}
                        <span className="font-medium">{dim.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={dim.score >= 60 ? "destructive" : dim.score >= 40 ? "secondary" : "default"}>
                          {dim.level}
                        </Badge>
                        <span className="text-sm text-muted-foreground">{dim.score}分</span>
                      </div>
                    </div>
                    <Progress value={dim.score} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* 维度分析标签 */}
          <TabsContent value="dimensions" className="space-y-6">
            {Object.entries(analysis.dimensions).map(([key, dim]) => (
              <Card key={key} className="rounded-2xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {getCategoryIcon(key)}
                    {dim.name}
                    <Badge className="ml-auto">{dim.level}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">解读</h4>
                    <p className="text-muted-foreground">{dim.interpretation}</p>
                  </div>
                  
                  <Separator />
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-semibold mb-2 flex items-center gap-2">
                        <Target className="w-4 h-4" />
                        具体表现
                      </h4>
                      <ul className="space-y-1 text-sm text-muted-foreground">
                        {dim.signs.map((sign, i) => (
                          <li key={i}>• {sign}</li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold mb-2 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        潜在风险
                      </h4>
                      <ul className="space-y-1 text-sm text-muted-foreground">
                        {dim.risks.map((risk, i) => (
                          <li key={i}>• {risk}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div>
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <Lightbulb className="w-4 h-4" />
                      改善建议
                    </h4>
                    <ul className="space-y-1 text-sm">
                      {dim.improvements.map((imp, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                          <span>{imp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* 个性建议标签 */}
          <TabsContent value="advice" className="space-y-6">
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>个性化改善建议</CardTitle>
                <CardDescription>根据您的测试结果量身定制</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    立即行动（今天就开始）
                  </h4>
                  <div className="grid gap-2">
                    {analysis.personalizedAdvice.immediate.map((advice, i) => (
                      <Card key={i} className="p-3 bg-green-50 border-green-200">
                        <div className="flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                          <span className="text-sm">{advice}</span>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    短期目标（1-3个月）
                  </h4>
                  <div className="grid gap-2">
                    {analysis.personalizedAdvice.shortTerm.map((advice, i) => (
                      <Card key={i} className="p-3 bg-blue-50 border-blue-200">
                        <div className="flex items-start gap-2">
                          <Target className="w-4 h-4 text-blue-600 mt-0.5" />
                          <span className="text-sm">{advice}</span>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    长期目标（3-6个月）
                  </h4>
                  <div className="grid gap-2">
                    {analysis.personalizedAdvice.longTerm.map((advice, i) => (
                      <Card key={i} className="p-3 bg-purple-50 border-purple-200">
                        <div className="flex items-start gap-2">
                          <Award className="w-4 h-4 text-purple-600 mt-0.5" />
                          <span className="text-sm">{advice}</span>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 行动计划标签 */}
          <TabsContent value="action" className="space-y-6">
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>21天行动计划</CardTitle>
                <CardDescription>坚持21天，养成新的习惯</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-3 gap-6">
                  <Card className="p-4 bg-gradient-to-br from-pink-50 to-red-50">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      每日练习
                    </h4>
                    <ul className="space-y-2">
                      {analysis.actionPlan.daily.map((action, i) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <span className="text-pink-600">✓</span>
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                  
                  <Card className="p-4 bg-gradient-to-br from-blue-50 to-purple-50">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      每周任务
                    </h4>
                    <ul className="space-y-2">
                      {analysis.actionPlan.weekly.map((action, i) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <span className="text-blue-600">✓</span>
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                  
                  <Card className="p-4 bg-gradient-to-br from-green-50 to-emerald-50">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <Award className="w-4 h-4" />
                      每月回顾
                    </h4>
                    <ul className="space-y-2">
                      {analysis.actionPlan.monthly.map((action, i) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <span className="text-green-600">✓</span>
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 心理知识标签 */}
          <TabsContent value="knowledge" className="space-y-6">
            {/* 核心概念 */}
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="w-5 h-5" />
                  核心心理学概念
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {analysis.psychology.concepts.map((concept, i) => (
                  <div key={i} className="space-y-2 p-4 bg-muted/50 rounded-lg">
                    <h4 className="font-semibold">{concept.term}</h4>
                    <p className="text-sm text-muted-foreground">{concept.definition}</p>
                    <p className="text-sm text-blue-600">
                      <span className="font-medium">相关性：</span> {concept.relevance}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* 相关理论 */}
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  相关理论
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {analysis.psychology.theories.map((theory, i) => (
                  <div key={i} className="space-y-2 p-4 bg-muted/50 rounded-lg">
                    <h4 className="font-semibold">{theory.name}</h4>
                    <p className="text-sm text-muted-foreground">{theory.description}</p>
                    <p className="text-sm text-green-600">
                      <span className="font-medium">应用：</span> {theory.application}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* 推荐资源 */}
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>推荐学习资源</CardTitle>
              </CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-4">
                {analysis.psychology.resources.map((resource, i) => (
                  <Card key={i} className="p-4">
                    <div className="flex items-start gap-3">
                      <Badge variant="outline">{resource.type === 'book' ? '书籍' : 
                                                  resource.type === 'article' ? '文章' :
                                                  resource.type === 'video' ? '视频' : '课程'}</Badge>
                      <div className="flex-1">
                        <h5 className="font-semibold text-sm">{resource.title}</h5>
                        {resource.author && (
                          <p className="text-xs text-muted-foreground">作者：{resource.author}</p>
                        )}
                        <p className="text-sm text-muted-foreground mt-1">{resource.description}</p>
                      </div>
                    </div>
                  </Card>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* 底部行动呼吁 */}
        <Card className="rounded-2xl mt-8 bg-gradient-to-r from-pink-50 to-red-50 border-pink-200">
          <CardContent className="p-8 text-center">
            <h3 className="text-2xl font-semibold mb-4">开始您的改变之旅</h3>
            <p className="text-muted-foreground mb-6">
              记住，改变需要时间和坚持。每一小步都是进步，相信自己能够建立更健康的关系模式。
            </p>
            <div className="flex justify-center gap-4">
              <Button className="rounded-xl" onClick={() => router.push('/test-mode')}>
                一个月后再测
              </Button>
              <Button variant="outline" className="rounded-xl" onClick={() => router.push('/history')}>
                查看历史进展
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
      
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