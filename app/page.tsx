"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { SiteHeader } from "@/components/site-header"
import { GradientBg } from "@/components/gradient-bg"
import { ArrowRight, Sparkles, ShieldCheck, Gauge, Heart, User, Brain, AlertCircle, Zap, CheckCircle, HelpCircle, FileText, Target, Users, MessageSquare, Settings, History as HistoryIcon } from "lucide-react"
import { type UserProfile } from "@/lib/simp"

const PROFILE_KEY = "simp_profile_v1"

export default function Page() {
  const [hasProfile, setHasProfile] = useState<boolean | null>(null)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(PROFILE_KEY)
      if (saved) {
        const profile: UserProfile = JSON.parse(saved)
        // 检查必填项是否完整
        const isComplete = !!(profile.name && profile.age && profile.gender)
        setHasProfile(isComplete)
      } else {
        setHasProfile(false)
      }
    } catch {
      setHasProfile(false)
    }
  }, [])
  return (
    <GradientBg className="min-h-[100dvh] bg-white">
      <SiteHeader />
      <main className="relative">
        <section className="pt-6 md:pt-12">
          <div className="max-w-6xl mx-auto px-4 md:px-6 grid gap-10 md:gap-14">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-pink-500 to-red-500 text-white shadow-sm">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>专业 · 私密 · 深度分析</span>
                </div>
                <h1 className="text-4xl md:text-6xl font-semibold leading-tight tracking-tight">
                  测测你的恋爱模式
                  <span className="block text-transparent bg-clip-text bg-gradient-to-br from-pink-500 via-red-500 to-orange-500">
                    健康关系，从认识自己开始
                  </span>
                </h1>
                <p className="text-muted-foreground text-lg leading-relaxed">
                  50道精心设计的题目，专业评估你在亲密关系中的行为模式。帮助你识别不健康的关系模式，建立平等、相互尊重的爱情观。
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  {hasProfile ? (
                    <Link href="/test-mode" className="w-full sm:w-auto">
                      <Button
                        size="lg"
                        className="w-full rounded-2xl px-6 bg-gradient-to-br from-pink-500 to-red-500 text-white hover:from-pink-600 hover:to-red-600"
                      >
                        立即开始测试
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                  ) : (
                    <Button
                      size="lg"
                      disabled
                      className="w-full sm:w-auto rounded-2xl px-6 opacity-50 cursor-not-allowed bg-muted text-muted-foreground"
                    >
                      立即开始测试
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  )}
                  <Link href="/profile" className="w-full sm:w-auto">
                    <Button
                      size="lg"
                      variant="outline"
                      className="w-full rounded-2xl px-6 bg-transparent border-2 hover:bg-muted/50"
                    >
                      <User className="w-4 h-4 mr-2" />
                      {hasProfile ? "修改资料" : "完善资料"}
                    </Button>
                  </Link>
                  <Link href="/types" className="w-full sm:w-auto">
                    <Button size="lg" variant="outline" className="w-full rounded-2xl px-6 bg-transparent">
                      了解更多
                    </Button>
                  </Link>
                </div>
                
                {/* 添加设置和历史按钮 */}
                <div className="flex gap-3">
                  <Link href="/history">
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="rounded-xl px-4 text-muted-foreground hover:text-foreground"
                    >
                      <HistoryIcon className="w-4 h-4 mr-2" />
                      测试历史
                    </Button>
                  </Link>
                  <Link href="/settings">
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="rounded-xl px-4 text-muted-foreground hover:text-foreground"
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      API设置
                    </Button>
                  </Link>
                </div>
                
                {/* 提示信息 */}
                {hasProfile === false && (
                  <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-200">
                    <div className="flex items-center gap-2 text-amber-700 text-sm">
                      <User className="w-4 h-4" />
                      <span className="font-medium">需要完善资料</span>
                    </div>
                    <p className="text-amber-600 text-sm mt-1">
                      为了提供更准确的个性化分析，请先完善您的基本资料
                    </p>
                  </div>
                )}
              </div>
              <div className="relative">
                <div className="aspect-[4/3] rounded-3xl border bg-gradient-to-br from-pink-50 via-red-50 to-orange-50 p-2 shadow-sm">
                  <div className="h-full w-full rounded-2xl bg-white/70 backdrop-blur-sm border flex items-center justify-center">
                    <div className="text-center space-y-4">
                      <div className="w-24 h-24 rounded-full bg-gradient-to-br from-pink-500 to-red-500 text-white flex items-center justify-center mx-auto animate-pulse">
                        <Heart className="w-12 h-12" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="font-semibold text-xl">恋爱模式测试</h3>
                        <p className="text-muted-foreground text-sm px-8">
                          科学评估你的恋爱行为模式<br />
                          帮助建立健康的亲密关系
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div id="features" className="grid md:grid-cols-3 gap-4">
              <Card className="rounded-2xl">
                <CardContent className="p-6">
                  <div className="w-10 h-10 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center mb-4">
                    <Heart className="w-5 h-5" />
                  </div>
                  <div className="font-semibold text-lg mb-1">深度分析</div>
                  <p className="text-sm text-muted-foreground">从行为、心态、情绪、边界、自我价值五个维度全面评估。</p>
                </CardContent>
              </Card>
              <Card className="rounded-2xl">
                <CardContent className="p-6">
                  <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center mb-4">
                    <Gauge className="w-5 h-5" />
                  </div>
                  <div className="font-semibold text-lg mb-1">精准评估</div>
                  <p className="text-sm text-muted-foreground">50道专业题目，科学算法评估你的恋爱行为模式。</p>
                </CardContent>
              </Card>
              <Card className="rounded-2xl">
                <CardContent className="p-6">
                  <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center mb-4">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="font-semibold text-lg mb-1">隐私保护</div>
                  <p className="text-sm text-muted-foreground">数据仅保存在你的设备上，无需登录，完全保护隐私。</p>
                </CardContent>
              </Card>
            </div>

            {/* 测试维度介绍 */}
            <section className="py-16 border-t border-muted/20">
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-sm mb-4">
                  <Brain className="w-3.5 h-3.5" />
                  <span>测试维度</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-semibold mb-4">全方位评估你的恋爱模式</h2>
                <p className="text-muted-foreground text-lg max-w-3xl mx-auto leading-relaxed">
                  通过五个核心维度的综合评估，帮助你深入了解自己在亲密关系中的行为模式，识别潜在的问题，建立更健康的恋爱观。
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6">
                <Card className="rounded-2xl text-center">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 text-white flex items-center justify-center mx-auto mb-4">
                      <Users className="w-6 h-6" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">行为模式</h3>
                    <p className="text-sm text-muted-foreground">
                      评估你在关系中的具体行为表现
                    </p>
                  </CardContent>
                </Card>

                <Card className="rounded-2xl text-center">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 text-white flex items-center justify-center mx-auto mb-4">
                      <Brain className="w-6 h-6" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">心态观念</h3>
                    <p className="text-sm text-muted-foreground">
                      分析你对爱情和关系的认知
                    </p>
                  </CardContent>
                </Card>

                <Card className="rounded-2xl text-center">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-red-500 text-white flex items-center justify-center mx-auto mb-4">
                      <Heart className="w-6 h-6" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">情绪依赖</h3>
                    <p className="text-sm text-muted-foreground">
                      测量情绪独立性和依赖程度
                    </p>
                  </CardContent>
                </Card>

                <Card className="rounded-2xl text-center">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 text-white flex items-center justify-center mx-auto mb-4">
                      <AlertCircle className="w-6 h-6" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">个人边界</h3>
                    <p className="text-sm text-muted-foreground">
                      评估建立和维护边界的能力
                    </p>
                  </CardContent>
                </Card>

                <Card className="rounded-2xl text-center">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500 text-white flex items-center justify-center mx-auto mb-4">
                      <Target className="w-6 h-6" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">自我价值</h3>
                    <p className="text-sm text-muted-foreground">
                      检测自我价值感和自信水平
                    </p>
                  </CardContent>
                </Card>
              </div>
            </section>

            {/* 如何运作流程 */}
            <section className="py-16 border-t border-muted/20">
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-sm mb-4">
                  <Zap className="w-3.5 h-3.5" />
                  <span>简单 3 步</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-semibold mb-4">如何获得你的专属分析</h2>
                <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
                  只需几分钟，就能获得详细的恋爱模式分析和改善建议
                </p>
              </div>
              
              <div className="grid md:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500 to-red-500 text-white flex items-center justify-center mx-auto mb-6 text-2xl font-bold">
                      1
                    </div>
                    <div className="hidden md:block absolute top-6 left-full w-full flex justify-center">
                      <ArrowRight className="w-6 h-6 text-muted-foreground/60" />
                    </div>
                  </div>
                  <h3 className="font-semibold text-xl mb-3">完善个人资料</h3>
                  <p className="text-muted-foreground">
                    填写基本信息，帮助我们为你生成更准确的分析结果
                  </p>
                </div>

                <div className="text-center">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 text-white flex items-center justify-center mx-auto mb-6 text-2xl font-bold">
                      2
                    </div>
                    <div className="hidden md:block absolute top-6 left-full w-full flex justify-center">
                      <ArrowRight className="w-6 h-6 text-muted-foreground/60" />
                    </div>
                  </div>
                  <h3 className="font-semibold text-xl mb-3">完成测试题目</h3>
                  <p className="text-muted-foreground">
                    诚实回答50道题目，真实反映你的恋爱状态
                  </p>
                </div>

                <div className="text-center">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center mx-auto mb-6 text-2xl font-bold">
                    3
                  </div>
                  <h3 className="font-semibold text-xl mb-3">获得专属报告</h3>
                  <p className="text-muted-foreground">
                    查看详细的分析报告，包含问题识别和改善建议
                  </p>
                </div>
              </div>
            </section>

            {/* 为什么重要 */}
            <section className="py-16 border-t border-muted/20">
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-violet-500 to-purple-500 text-white shadow-sm mb-4">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>为什么重要</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-semibold mb-4">健康的关系从自我认识开始</h2>
                <p className="text-muted-foreground text-lg max-w-3xl mx-auto leading-relaxed">
                  识别不健康的恋爱模式是改变的第一步，了解自己才能建立更好的关系
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-pink-500 text-white flex items-center justify-center flex-shrink-0">
                      <AlertCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-2">识别问题模式</h3>
                      <p className="text-muted-foreground">
                        帮助你识别在关系中的不健康行为模式，如过度付出、缺乏边界、情感依赖等问题。
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 text-white flex items-center justify-center flex-shrink-0">
                      <Brain className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-2">提升自我意识</h3>
                      <p className="text-muted-foreground">
                        通过科学的评估方法，提高对自己行为和情绪模式的觉察，促进个人成长。
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center flex-shrink-0">
                      <Target className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-2">建立健康关系</h3>
                      <p className="text-muted-foreground">
                        获得专业的改善建议，学习建立平等、相互尊重、情感独立的健康亲密关系。
                      </p>
                    </div>
                  </div>
                </div>

                <div className="relative">
                  <div className="aspect-square rounded-3xl border bg-gradient-to-br from-pink-50 via-red-50 to-orange-50 p-8 shadow-sm">
                    <div className="h-full w-full rounded-2xl bg-white/80 backdrop-blur-sm border flex items-center justify-center">
                      <div className="text-center space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-red-500 to-pink-500 text-white flex items-center justify-center mx-auto">
                              <span className="text-2xl font-bold">5</span>
                            </div>
                            <p className="text-sm text-muted-foreground">评估维度</p>
                          </div>
                          <div className="space-y-2">
                            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 text-white flex items-center justify-center mx-auto">
                              <span className="text-2xl font-bold">50</span>
                            </div>
                            <p className="text-sm text-muted-foreground">专业题目</p>
                          </div>
                        </div>
                        <div className="pt-4">
                          <h3 className="font-semibold text-lg">全面深入</h3>
                          <p className="text-muted-foreground text-sm">
                            科学评估你的恋爱模式
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* FAQ 常见问题 */}
            <section className="py-16 border-t border-muted/20">
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm mb-4">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>常见问题</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-semibold mb-4">你可能想知道的</h2>
                <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
                  关于恋爱模式测试的一些常见疑问
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                <Card className="rounded-2xl">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0">
                        <HelpCircle className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-semibold mb-2">测试需要多长时间？</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          大约需要10-15分钟完成50道题目。建议在安静的环境中，诚实地回答每个问题。
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="rounded-2xl">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-semibold mb-2">测试结果会被保存吗？</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          所有数据仅保存在您的设备本地，不会上传到服务器，完全保护您的隐私。
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="rounded-2xl">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                        <Target className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-semibold mb-2">测试结果准确吗？</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          基于心理学理论设计，能较准确地反映你的恋爱行为模式，但仅供参考，不作为专业诊断。
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="rounded-2xl">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-semibold mb-2">可以重新测试吗？</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          当然可以！建议隔一段时间后重新测试，观察自己的成长和改变。
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </section>
          </div>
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