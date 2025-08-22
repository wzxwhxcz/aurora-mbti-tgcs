"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { SiteHeader } from "@/components/site-header"
import { GradientBg } from "@/components/gradient-bg"
import { type UserProfile } from "@/lib/simp"
import { ArrowLeft, ArrowRight, User, Save, CheckCircle, Heart } from "lucide-react"
import { cn } from "@/lib/utils"

const PROFILE_KEY = "simp_profile_v1"

export default function ProfilePage() {
  const router = useRouter()
  const [profile, setProfile] = useState<UserProfile>({
    name: "",
    age: 18,
    gender: "",
    occupation: "",
    relationship: "",
    interests: "",
    experienceLevel: "",
    selfAwareness: ""
  })
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(PROFILE_KEY)
      if (saved) {
        setProfile(JSON.parse(saved))
      }
    } catch {}
  }, [])

  const updateProfile = (field: keyof UserProfile, value: string | number) => {
    setProfile(prev => ({ ...prev, [field]: value }))
    setSaved(false)
  }

  const saveProfile = () => {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch {}
  }

  const startTest = () => {
    if (!isComplete) return
    saveProfile()
    router.push("/test-mode")
  }

  const isComplete = profile.name && profile.age && profile.gender

  return (
    <GradientBg className="min-h-[100dvh] bg-white">
      <SiteHeader />
      <main className="max-w-4xl mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:underline mb-4">
            <ArrowLeft className="w-4 h-4 mr-1" />
            返回首页
          </Link>
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-red-500 text-white flex items-center justify-center">
                <User className="w-6 h-6" />
              </div>
              <h1 className="text-3xl md:text-4xl font-semibold">完善个人资料</h1>
            </div>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              提供一些基本信息，我们将为您生成更精准的分析和个性化建议。
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-pink-500 to-red-500 text-white flex items-center justify-center text-sm">
                  1
                </div>
                基本信息
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">姓名或昵称 *</Label>
                <Input
                  id="name"
                  placeholder="请输入您的姓名或昵称"
                  value={profile.name}
                  onChange={(e) => updateProfile("name", e.target.value)}
                  className="w-full rounded-xl"
                />
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>年龄 *</Label>
                  <Select value={profile.age ? String(profile.age) : ""} onValueChange={(value) => updateProfile("age", parseInt(value) || 0)}>
                    <SelectTrigger className="w-full rounded-xl h-12">
                      <SelectValue placeholder="请选择年龄" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 83 }, (_, i) => i + 13).map(age => (
                        <SelectItem key={age} value={String(age)}>
                          {age}岁
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>性别 *</Label>
                  <Select value={profile.gender} onValueChange={(value) => updateProfile("gender", value)}>
                    <SelectTrigger className="w-full rounded-xl h-12">
                      <SelectValue placeholder="请选择性别" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">男</SelectItem>
                      <SelectItem value="female">女</SelectItem>
                      <SelectItem value="other">其他</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>职业</Label>
                <Input
                  placeholder="例如：学生、工程师、教师等"
                  value={profile.occupation}
                  onChange={(e) => updateProfile("occupation", e.target.value)}
                  className="w-full rounded-xl"
                />
              </div>

              <div className="space-y-2">
                <Label>感情状况</Label>
                <Select value={profile.relationship} onValueChange={(value) => updateProfile("relationship", value)}>
                  <SelectTrigger className="w-full rounded-xl h-12">
                    <SelectValue placeholder="请选择感情状况" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single">单身</SelectItem>
                    <SelectItem value="dating">恋爱中</SelectItem>
                    <SelectItem value="married">已婚</SelectItem>
                    <SelectItem value="other">其他</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 text-white flex items-center justify-center text-sm">
                  2
                </div>
                关系经验
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>恋爱经验</Label>
                <Select value={profile.experienceLevel} onValueChange={(value) => updateProfile("experienceLevel", value)}>
                  <SelectTrigger className="w-full rounded-xl h-12">
                    <SelectValue placeholder="请选择恋爱经验" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">没有恋爱经验</SelectItem>
                    <SelectItem value="little">较少（1-2段）</SelectItem>
                    <SelectItem value="some">一般（3-5段）</SelectItem>
                    <SelectItem value="experienced">丰富（5段以上）</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>自我意识水平</Label>
                <Select value={profile.selfAwareness} onValueChange={(value) => updateProfile("selfAwareness", value)}>
                  <SelectTrigger className="w-full rounded-xl h-12">
                    <SelectValue placeholder="请选择自我意识水平" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">较低 - 很少反思自己的行为</SelectItem>
                    <SelectItem value="medium">中等 - 偶尔会反思和调整</SelectItem>
                    <SelectItem value="high">较高 - 经常自省并改进</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="interests">兴趣爱好</Label>
                <Textarea
                  id="interests"
                  placeholder="描述一下您的兴趣爱好，如：阅读、运动、音乐、旅行等"
                  value={profile.interests}
                  onChange={(e) => updateProfile("interests", e.target.value)}
                  className="w-full rounded-xl min-h-[100px]"
                />
              </div>

              <div className="pt-4 space-y-3">
                <Button 
                  onClick={saveProfile}
                  variant="outline" 
                  className={cn(
                    "w-full rounded-xl transition-all",
                    saved && "border-emerald-500 text-emerald-600"
                  )}
                >
                  {saved ? (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      已保存
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      保存资料
                    </>
                  )}
                </Button>

                <Button 
                  onClick={startTest}
                  disabled={!isComplete}
                  className={cn(
                    "w-full rounded-xl",
                    isComplete 
                      ? "bg-gradient-to-br from-pink-500 to-red-500 text-white hover:from-pink-600 hover:to-red-600" 
                      : "opacity-50 cursor-not-allowed"
                  )}
                >
                  开始测试
                  <Heart className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 温馨提示 */}
        <div className="grid lg:grid-cols-2 gap-8 mt-8">
          <Card className="rounded-2xl bg-pink-50 border-pink-200">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-pink-500 text-white flex items-center justify-center flex-shrink-0">
                  <Heart className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-pink-900">关于测试</h3>
                  <p className="text-sm text-pink-700 leading-relaxed">
                    本测试旨在帮助您了解自己在亲密关系中的行为模式，所有题目请根据真实情况作答，这样才能获得准确的分析结果。
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 text-white flex items-center justify-center flex-shrink-0">
                  🔒
                </div>
                <div>
                  <h3 className="font-semibold mb-2">隐私保护</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    您的个人信息仅用于生成个性化分析，数据存储在您的设备本地，不会上传至服务器。您可以随时修改或删除这些信息。
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </GradientBg>
  )
}