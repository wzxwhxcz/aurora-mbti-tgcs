"use client"

import { useRef, useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { type SimpResult, LEVEL_INFO } from "@/lib/simp"
import { Heart, Brain, Target, Shield, Award } from "lucide-react"
import { cn } from "@/lib/utils"
import html2canvas from "html2canvas"

interface ShareCardProps {
  result: SimpResult
  userName?: string
  onGenerated?: (imageUrl: string) => void
}

export function ShareCard({ result, userName = "我", onGenerated }: ShareCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  
  const levelInfo = LEVEL_INFO[result.level]
  
  // 获取等级颜色
  const getLevelGradient = () => {
    const gradients = {
      normal: "from-green-400 to-emerald-500",
      mild: "from-blue-400 to-cyan-500",
      moderate: "from-yellow-400 to-orange-500",
      extreme: "from-orange-500 to-red-500",
      ultimate: "from-red-500 to-pink-500"
    }
    return gradients[result.level as keyof typeof gradients] || "from-gray-400 to-gray-500"
  }
  
  // 获取维度图标
  const getDimensionIcon = (key: string) => {
    const icons = {
      behavior: Heart,
      mindset: Brain,
      emotion: Target,
      boundary: Shield,
      self_worth: Award
    }
    const Icon = icons[key as keyof typeof icons] || Heart
    return <Icon className="w-4 h-4" />
  }
  
  // 获取维度名称
  const getDimensionName = (key: string) => {
    const names = {
      behavior: "行为",
      mindset: "心态",
      emotion: "情绪",
      boundary: "边界",
      self_worth: "价值"
    }
    return names[key as keyof typeof names] || key
  }
  
  // 生成图片
  const generateImage = async () => {
    if (!cardRef.current || isGenerating) return
    
    setIsGenerating(true)
    
    try {
      // 等待字体加载
      await document.fonts.ready
      // 再等待两帧，确保布局/字体渲染完成，避免截到空白
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
      const node = cardRef.current
      if (!node) throw new Error('ShareCard node not found')

      // 使用html2canvas生成图片
      const canvas = await html2canvas(node, {
        backgroundColor: '#ffffff',
        scale: 2, // 提高清晰度
        logging: false,
        useCORS: true,
        allowTaint: true,
        foreignObjectRendering: true,
        // 明确尺寸，防止高度/宽度为0导致空白
        width: Math.ceil(node.scrollWidth || node.clientWidth),
        height: Math.ceil(node.scrollHeight || node.clientHeight),
        windowWidth: Math.max(document.documentElement.clientWidth, window.innerWidth || 0),
        windowHeight: Math.max(document.documentElement.clientHeight, window.innerHeight || 0),
        // 在克隆的文档里注入sRGB变量，避免解析 oklch 报错
        onclone: (doc) => {
          try {
            const style = doc.createElement('style')
            style.setAttribute('data-h2c-safe-theme', 'true')
            style.textContent = `
:root, .dark {
  --background: #ffffff;
  --foreground: #111827;
  --card: #ffffff;
  --card-foreground: #111827;
  --popover: #ffffff;
  --popover-foreground: #111827;
  --primary: #111827;
  --primary-foreground: #ffffff;
  --secondary: #f3f4f6;
  --secondary-foreground: #111827;
  --muted: #f3f4f6;
  --muted-foreground: #6b7280;
  --accent: #f3f4f6;
  --accent-foreground: #111827;
  --destructive: #ef4444;
  --destructive-foreground: #ffffff;
  --border: #e5e7eb;
  --input: #e5e7eb;
  --ring: #9ca3af;
  --chart-1: #ef4444;
  --chart-2: #22c55e;
  --chart-3: #3b82f6;
  --chart-4: #eab308;
  --chart-5: #06b6d4;
  --sidebar: #ffffff;
  --sidebar-foreground: #111827;
  --sidebar-primary: #111827;
  --sidebar-primary-foreground: #ffffff;
  --sidebar-accent: #f3f4f6;
  --sidebar-accent-foreground: #111827;
  --sidebar-border: #e5e7eb;
  --sidebar-ring: #9ca3af;
}
/* 截图期间移除动画/变换/滤镜，强制可见 */
[data-h2c-target], [data-h2c-target] *, [data-h2c-target] *::before, [data-h2c-target] *::after {
  opacity: 1 !important;
  transform: none !important;
  animation: none !important;
  transition: none !important;
  filter: none !important;
}
body { background: #ffffff !important; }
`
            doc.head.appendChild(style)
          } catch {}
        }
      })
      
      // 转换为图片URL
      const imageUrl = canvas.toDataURL('image/png')
      
      if (onGenerated) {
        onGenerated(imageUrl)
      }
      
      return imageUrl
    } catch (error) {
      console.error('生成分享卡片失败:', error)
    } finally {
      setIsGenerating(false)
    }
  }
  
  useEffect(() => {
    // 组件加载后自动生成图片
    const timer = setTimeout(() => {
      generateImage()
    }, 100)
    
    return () => clearTimeout(timer)
  }, [])
  
  return (
    <div className="relative">
      {/* 分享卡片内容 */}
      <div ref={cardRef} className="w-[400px] bg-white p-8">
        {/* 背景装饰 */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full bg-pink-100 opacity-50" />
          <div className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full bg-purple-100 opacity-50" />
        </div>
        
        <div className="relative">
          {/* 标题 */}
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold mb-2">恋爱模式测试</h2>
            <p className="text-sm text-gray-600">{userName}的测试结果</p>
          </div>
          
          {/* 等级展示 */}
          <div className="flex flex-col items-center mb-6">
            <div className={cn(
              "w-32 h-32 rounded-full flex items-center justify-center text-6xl mb-4",
              "bg-gradient-to-br shadow-lg",
              getLevelGradient()
            )}>
              <span className="filter drop-shadow-md">{levelInfo.emoji}</span>
            </div>
            
            <Badge className={cn(
              "px-4 py-2 text-lg font-bold",
              "bg-gradient-to-r text-white",
              getLevelGradient()
            )}>
              {levelInfo.name}
            </Badge>
            
            <div className="mt-2 text-3xl font-bold text-gray-800">
              {result.score.percentage}分
            </div>
            
            <p className="mt-2 text-sm text-gray-600 text-center px-4">
              {levelInfo.title}
            </p>
          </div>
          
          {/* 维度得分 */}
          <div className="space-y-2 mb-6">
            <div className="text-sm font-medium text-gray-700 mb-2">各维度得分</div>
            <div className="grid grid-cols-5 gap-2">
              {Object.entries(result.score.categoryScores).map(([key, score]) => (
                <div key={key} className="text-center">
                  <div className="flex justify-center mb-1">
                    {getDimensionIcon(key)}
                  </div>
                  <div className="text-xs text-gray-600">{getDimensionName(key)}</div>
                  <div className="text-sm font-bold">{score.percentage}</div>
                </div>
              ))}
            </div>
          </div>
          
          {/* 底部信息 */}
          <div className="border-t pt-4">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-500">
                测试日期：{new Date().toLocaleDateString('zh-CN')}
              </div>
              <div className="flex items-center gap-2">
                <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-[8px] text-gray-500">扫码测试</div>
                    <div className="w-12 h-12 bg-white rounded border-2 border-gray-300 mt-1 flex items-center justify-center">
                      <div className="grid grid-cols-3 gap-0.5">
                        {[...Array(9)].map((_, i) => (
                          <div key={i} className="w-1 h-1 bg-gray-400 rounded-sm" />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-3 text-center">
              <p className="text-xs text-gray-500">
                来测测你的恋爱模式
              </p>
              <p className="text-xs text-gray-400 mt-1">
                simp-test.com
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* 生成中提示 */}
      {isGenerating && (
        <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500 mx-auto mb-2" />
            <p className="text-sm text-gray-600">正在生成分享卡片...</p>
          </div>
        </div>
      )}
    </div>
  )
}