"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { SiteHeader } from "@/components/site-header"
import { GradientBg } from "@/components/gradient-bg"
import { LEVEL_INFO } from "@/lib/simp"
import { ArrowLeft, Heart, AlertCircle, Target, TrendingUp, Brain, BookOpen, Users, Lightbulb, CheckCircle, Info, Clock, BarChart3 } from "lucide-react"
import { cn } from "@/lib/utils"

export default function TypesPage() {
  const levels = [
    {
      level: "normal",
      icon: Heart,
      tips: [
        "懂得在关系中保持平衡",
        "有独立的生活和兴趣爱好",
        "能够坦诚表达需求和感受",
        "相互尊重，共同成长"
      ]
    },
    {
      level: "mild",
      icon: Brain,
      tips: [
        "适度表达爱意，避免过度付出",
        "学会说'不'，设立合理边界",
        "保持一定的神秘感和个人空间",
        "培养自信，相信自己的价值"
      ]
    },
    {
      level: "moderate",
      icon: Target,
      tips: [
        "减少讨好行为，建立平等关系",
        "重视自己的感受和需求",
        "发展独立的社交圈",
        "学习健康的沟通方式"
      ]
    },
    {
      level: "extreme",
      icon: AlertCircle,
      tips: [
        "立即停止无底线的付出",
        "寻求朋友或家人的支持",
        "考虑暂时脱离当前关系",
        "建议寻求专业心理咨询"
      ]
    },
    {
      level: "ultimate",
      icon: TrendingUp,
      tips: [
        "强烈建议寻求专业心理帮助",
        "需要重新建立自我认知",
        "学习设立健康的个人边界",
        "从根本上改变对爱情的认知"
      ]
    }
  ]

  return (
    <GradientBg className="min-h-[100dvh] bg-white">
      <SiteHeader />
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
        {/* 页面头部 */}
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:underline mb-4">
            <ArrowLeft className="w-4 h-4 mr-1" />
            返回首页
          </Link>
          <div className="text-center space-y-4">
            <h1 className="text-3xl md:text-5xl font-semibold leading-tight tracking-tight">
              恋爱模式全解析
              <span className="block text-transparent bg-clip-text bg-gradient-to-br from-pink-500 via-red-500 to-orange-500">
                科学认知 · 健康成长
              </span>
            </h1>
            <p className="text-muted-foreground text-lg leading-relaxed max-w-3xl mx-auto">
              基于心理学理论，深度解析五种恋爱行为模式，从识别问题到建立健康关系的完整指南。
            </p>
          </div>
        </div>

        {/* 等级卡片 */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {levels.map(({ level, icon: Icon, tips }) => {
            const info = LEVEL_INFO[level as keyof typeof LEVEL_INFO]
            const isHealthy = level === "normal" || level === "mild"
            return (
              <Card key={level} className="rounded-2xl overflow-hidden hover:shadow-lg transition-shadow">
                <div className={cn("h-2 bg-gradient-to-r", info.gradient)} />
                <CardContent className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <div className={cn("w-12 h-12 rounded-xl bg-gradient-to-br text-white flex items-center justify-center text-2xl", info.gradient)}>
                      {info.emoji}
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{info.name}</h3>
                      <p className="text-sm text-muted-foreground">{info.title}</p>
                      <div className="flex items-center gap-2 mt-2">
                        {isHealthy ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-amber-500" />
                        )}
                        <span className={cn("text-xs font-medium", isHealthy ? "text-green-600" : "text-amber-600")}>
                          {isHealthy ? "健康模式" : "需要改善"}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                    {info.description}
                  </p>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Icon className="w-4 h-4" />
                      <span>特征与建议</span>
                    </div>
                    <ul className="space-y-2">
                      {tips.map((tip, index) => (
                        <li key={index} className="text-xs text-muted-foreground flex items-start gap-2">
                          <span className="text-pink-500 mt-0.5">•</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 pt-4 border-t space-y-2">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <BarChart3 className="w-3 h-3" />
                      <span>得分范围：
                        {level === "normal" && "0-34分"}
                        {level === "mild" && "35-49分"}
                        {level === "moderate" && "50-64分"}
                        {level === "extreme" && "65-79分"}
                        {level === "ultimate" && "80-100分"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      <span>改善时间：
                        {level === "normal" && "持续保持"}
                        {level === "mild" && "1-3个月"}
                        {level === "moderate" && "3-6个月"}
                        {level === "extreme" && "6-12个月"}
                        {level === "ultimate" && "1年以上"}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* 维度说明 */}
        <section className="border-t pt-12">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-semibold mb-4">测试维度说明</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              我们从五个核心维度评估你的恋爱行为模式
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              {
                name: "行为模式",
                icon: "👫",
                description: "日常互动中的具体行为表现，如付出、妥协、迎合等"
              },
              {
                name: "心态观念",
                icon: "💭",
                description: "对爱情和关系的认知理念，如何看待付出与回报"
              },
              {
                name: "情绪依赖",
                icon: "💗",
                description: "情绪独立性和依赖程度，是否过度依赖对方"
              },
              {
                name: "个人边界",
                icon: "🛡️",
                description: "建立和维护边界的能力，能否说'不'"
              },
              {
                name: "自我价值",
                icon: "⭐",
                description: "自我价值感和自信水平，是否低估自己"
              }
            ].map((dimension) => (
              <Card key={dimension.name} className="rounded-2xl">
                <CardContent className="p-6 text-center">
                  <div className="text-3xl mb-3">{dimension.icon}</div>
                  <h3 className="font-semibold mb-2">{dimension.name}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {dimension.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* 行动呼吁 */}
        <section className="mt-16 text-center">
          <Card className="rounded-3xl bg-gradient-to-br from-pink-50 to-red-50 border-pink-200">
            <CardContent className="p-8 md:p-12">
              <h2 className="text-2xl md:text-3xl font-semibold mb-4">
                准备好了解自己了吗？
              </h2>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                通过科学的测试，了解自己的恋爱行为模式，获得专业的分析和改善建议。
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/profile">
                  <Button className="rounded-xl bg-gradient-to-br from-pink-500 to-red-500 text-white hover:from-pink-600 hover:to-red-600">
                    开始测试
                    <Heart className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link href="/">
                  <Button variant="outline" className="rounded-xl">
                    返回首页
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
      
      <footer className="py-10">
        <div className="max-w-6xl mx-auto px-4 md:px-6 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} 恋爱模式测试 · 仅供参考与自我探索，不作为专业心理诊断依据
        </div>
      </footer>
    </GradientBg>
  )
}