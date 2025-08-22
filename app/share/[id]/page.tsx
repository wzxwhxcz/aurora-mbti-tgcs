"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { SiteHeader } from "@/components/site-header"
import { GradientBg } from "@/components/gradient-bg"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { LEVEL_INFO } from "@/lib/simp"
import { ArrowRight, Heart, Share2, Users, TrendingUp, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

// base64url 解码（兼容 -/_ 以及无填充情况）
function decodeBase64Url(input: string): string {
  try {
    let b64 = input.replace(/-/g, '+').replace(/_/g, '/')
    const pad = b64.length % 4
    if (pad) b64 += '='.repeat(4 - pad)
    return atob(b64)
  } catch {
    // 兜底：直接尝试原始 atob
    return atob(input)
  }
}
interface ShareData {
  result: string
  score: number
  time: number
}

export default function SharePage() {
  const router = useRouter()
  const params = useParams() as { id: string }
  const [shareData, setShareData] = useState<ShareData | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!params?.id) return
    try {
      // 解码分享ID
      const decoded = atob(params.id)
      const data = JSON.parse(decoded) as ShareData
      setShareData(data)
    } catch {
      setError(true)
    }
  }, [params?.id])

  if (error || !shareData) {
    return (
      <GradientBg className="min-h-[100dvh] bg-white">
        <SiteHeader />
        <main className="max-w-4xl mx-auto px-4 md:px-6 py-12 md:py-16">
          <Card className="rounded-2xl">
            <CardContent className="p-12 text-center">
              <AlertCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h2 className="text-2xl font-semibold mb-2">分享链接无效</h2>
              <p className="text-muted-foreground mb-6">
                该分享链接可能已过期或无效
              </p>
              <Link href="/">
                <Button className="rounded-xl">
                  去测试
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </main>
      </GradientBg>
    )
  }

  const levelInfo = LEVEL_INFO[shareData.result as keyof typeof LEVEL_INFO]
  const shareDate = new Date(shareData.time)
  
  const getLevelGradient = () => {
    const gradients = {
      normal: "from-green-500 to-emerald-500",
      mild: "from-blue-500 to-cyan-500",
      moderate: "from-yellow-500 to-orange-500",
      extreme: "from-orange-500 to-red-500",
      ultimate: "from-red-500 to-pink-500"
    }
    return gradients[shareData.result as keyof typeof gradients] || "from-gray-500 to-gray-500"
  }

  return (
    <GradientBg className="min-h-[100dvh] bg-white">
      <SiteHeader />
      <main className="max-w-4xl mx-auto px-4 md:px-6 py-8 md:py-12">
        {/* 分享提示 */}
        <Alert className="mb-6 border-pink-200 bg-pink-50">
          <Share2 className="h-4 w-4 text-pink-600" />
          <AlertDescription className="text-pink-700">
            有朋友分享了TA的恋爱模式测试结果，快来看看吧！
          </AlertDescription>
        </Alert>

        {/* 结果展示 */}
        <Card className="rounded-2xl mb-6">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <div className={cn(
                "w-32 h-32 mx-auto rounded-full flex items-center justify-center text-6xl mb-4",
                "bg-gradient-to-br shadow-lg",
                getLevelGradient()
              )}>
                <span className="filter drop-shadow-md">{levelInfo.emoji}</span>
              </div>
              
              <Badge className={cn(
                "px-4 py-2 text-lg font-bold mb-3",
                "bg-gradient-to-r text-white",
                getLevelGradient()
              )}>
                {levelInfo.name}
              </Badge>
              
              <div className="text-3xl font-bold mb-2">{shareData.score}分</div>
              
              <p className="text-muted-foreground text-sm">
                测试时间：{shareDate.toLocaleDateString('zh-CN')}
              </p>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-muted/50 rounded-xl">
                <h3 className="font-semibold mb-2">{levelInfo.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {levelInfo.description}
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <Card className="p-4 bg-gradient-to-br from-pink-50 to-red-50">
                  <div className="flex items-center gap-2 mb-2">
                    <Heart className="w-5 h-5 text-pink-500" />
                    <span className="font-semibold">等级说明</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {shareData.result === "ultimate" && "80-100分：极度需要关注"}
                    {shareData.result === "extreme" && "65-79分：严重问题"}
                    {shareData.result === "moderate" && "50-64分：中度问题"}
                    {shareData.result === "mild" && "35-49分：轻度倾向"}
                    {shareData.result === "normal" && "0-34分：健康状态"}
                  </p>
                </Card>

                <Card className="p-4 bg-gradient-to-br from-blue-50 to-purple-50">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-5 h-5 text-blue-500" />
                    <span className="font-semibold">改善建议</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    了解自己的恋爱模式是改变的第一步
                  </p>
                </Card>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 行动呼吁 */}
        <Card className="rounded-2xl bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
          <CardContent className="p-8 text-center">
            <Users className="w-12 h-12 mx-auto mb-4 text-purple-500" />
            <h2 className="text-2xl font-bold mb-3">你也来测测吧！</h2>
            <p className="text-muted-foreground mb-6">
              通过50道专业题目，深入了解你在亲密关系中的行为模式
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/profile">
                <Button 
                  size="lg"
                  className="rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                >
                  开始测试
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/types">
                <Button size="lg" variant="outline" className="rounded-xl">
                  了解更多
                </Button>
              </Link>
            </div>

            <div className="mt-8 pt-6 border-t">
              <h3 className="font-semibold mb-3">测试特点</h3>
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="font-medium text-purple-600">5个维度</div>
                  <div className="text-muted-foreground">全面评估</div>
                </div>
                <div>
                  <div className="font-medium text-purple-600">50道题目</div>
                  <div className="text-muted-foreground">专业设计</div>
                </div>
                <div>
                  <div className="font-medium text-purple-600">10-15分钟</div>
                  <div className="text-muted-foreground">快速完成</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </GradientBg>
  )
}