"use client"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ShareCard } from "./share-card"
import { type SimpResult } from "@/lib/simp"
import { 
  Download, 
  Copy, 
  Share2, 
  MessageCircle,
  Send,
  Twitter,
  Link,
  CheckCircle,
  QrCode,
  Smartphone
} from "lucide-react"
import { toast } from "sonner"
import QRCode from "qrcode"

interface ShareModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  result: SimpResult
  userName?: string
}

export function ShareModal({ open, onOpenChange, result, userName = "用户" }: ShareModalProps) {
  const [cardImageUrl, setCardImageUrl] = useState<string>("")
  const [shareLink, setShareLink] = useState<string>("")
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("")
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState("card")
  
  // 生成分享链接
  useEffect(() => {
    if (open) {
      // 生成分享ID（base64url，不截断，避免解码失败）
      const payload = JSON.stringify({
        result: result.level,
        score: result.score.percentage,
        time: Date.now()
      })
      const toBase64Url = (s: string) =>
        btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/,'')
      const shareId = toBase64Url(payload)
      
      const baseUrl = typeof window !== 'undefined' ? window.location.origin : ''
      const link = `${baseUrl}/share/${shareId}`
      setShareLink(link)
      
      // 生成二维码
      QRCode.toDataURL(link, {
        width: 200,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      }).then(setQrCodeUrl).catch(console.error)
    }
  }, [open, result])
  
  // 下载图片
  const downloadImage = () => {
    if (!cardImageUrl) return
    
    const link = document.createElement('a')
    link.download = `恋爱模式测试结果_${new Date().getTime()}.png`
    link.href = cardImageUrl
    link.click()
    
    toast.success("图片已下载")
  }
  
  // 复制链接
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLink)
      setCopied(true)
      toast.success("链接已复制")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("复制失败，请手动复制")
    }
  }
  
  // 复制文字
  const copyText = async () => {
    const text = `我的恋爱模式测试结果：${result.level === 'normal' ? '正常' : 
                  result.level === 'mild' ? '轻度舔狗' :
                  result.level === 'moderate' ? '中度舔狗' :
                  result.level === 'extreme' ? '重度舔狗' : '终极舔狗'}（${result.score.percentage}分）
                  
快来测测你的恋爱模式吧！
${shareLink}`
    
    try {
      await navigator.clipboard.writeText(text)
      toast.success("文字已复制")
    } catch {
      toast.error("复制失败")
    }
  }
  
  // 分享到社交媒体
  const shareToSocial = (platform: string) => {
    const text = `我刚完成了恋爱模式测试，结果很有意思！快来测测你的恋爱模式吧！`
    const url = shareLink
    
    let shareUrl = ""
    
    switch (platform) {
      case 'wechat':
        toast.info("请保存图片后在微信中分享")
        downloadImage()
        break
        
      case 'weibo':
        shareUrl = `https://service.weibo.com/share/share.php?title=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`
        window.open(shareUrl, '_blank')
        break
        
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`
        window.open(shareUrl, '_blank')
        break
        
      case 'telegram':
        shareUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
        window.open(shareUrl, '_blank')
        break
        
      default:
        // 使用原生分享API
        if (navigator.share) {
          navigator.share({
            title: '恋爱模式测试结果',
            text: text,
            url: url
          }).catch(() => {})
        }
    }
  }
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>分享测试结果</DialogTitle>
          <DialogDescription>
            选择你喜欢的方式分享测试结果
          </DialogDescription>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="card">分享卡片</TabsTrigger>
            <TabsTrigger value="link">分享链接</TabsTrigger>
            <TabsTrigger value="social">社交媒体</TabsTrigger>
          </TabsList>
          
          {/* 分享卡片 */}
          <TabsContent value="card" className="space-y-4">
            <div className="flex justify-center">
              <ShareCard 
                result={result} 
                userName={userName}
                onGenerated={setCardImageUrl}
              />
            </div>
            
            <div className="flex justify-center gap-3">
              <Button onClick={downloadImage} disabled={!cardImageUrl}>
                <Download className="w-4 h-4 mr-2" />
                保存图片
              </Button>
              <Button variant="outline" onClick={() => shareToSocial('wechat')}>
                <MessageCircle className="w-4 h-4 mr-2" />
                分享到微信
              </Button>
            </div>
            
            <Alert>
              <Smartphone className="h-4 w-4" />
              <AlertDescription>
                提示：保存图片后可以分享到朋友圈、微信群或其他社交平台
              </AlertDescription>
            </Alert>
          </TabsContent>
          
          {/* 分享链接 */}
          <TabsContent value="link" className="space-y-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="share-link">分享链接</Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    id="share-link"
                    value={shareLink}
                    readOnly
                    className="font-mono text-sm"
                  />
                  <Button onClick={copyLink} variant="outline">
                    {copied ? (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        已复制
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-2" />
                        复制
                      </>
                    )}
                  </Button>
                </div>
              </div>
              
              {/* 二维码 */}
              <div className="text-center">
                <Label>扫码查看结果</Label>
                {qrCodeUrl && (
                  <div className="mt-2 inline-block p-4 bg-white rounded-lg border">
                    <img src={qrCodeUrl} alt="QR Code" className="w-48 h-48" />
                  </div>
                )}
                <p className="text-sm text-muted-foreground mt-2">
                  扫描二维码直接查看测试结果
                </p>
              </div>
              
              <Button onClick={copyText} variant="outline" className="w-full">
                <Copy className="w-4 h-4 mr-2" />
                复制分享文字
              </Button>
            </div>
          </TabsContent>
          
          {/* 社交媒体 */}
          <TabsContent value="social" className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Button 
                className="h-auto py-4"
                variant="outline"
                onClick={() => shareToSocial('wechat')}
              >
                <div className="flex flex-col items-center gap-2">
                  <MessageCircle className="w-6 h-6 text-green-500" />
                  <span>微信</span>
                </div>
              </Button>
              
              <Button 
                className="h-auto py-4"
                variant="outline"
                onClick={() => shareToSocial('weibo')}
              >
                <div className="flex flex-col items-center gap-2">
                  <Share2 className="w-6 h-6 text-orange-500" />
                  <span>微博</span>
                </div>
              </Button>
              
              <Button 
                className="h-auto py-4"
                variant="outline"
                onClick={() => shareToSocial('twitter')}
              >
                <div className="flex flex-col items-center gap-2">
                  <Twitter className="w-6 h-6 text-blue-400" />
                  <span>Twitter</span>
                </div>
              </Button>
              
              <Button 
                className="h-auto py-4"
                variant="outline"
                onClick={() => shareToSocial('telegram')}
              >
                <div className="flex flex-col items-center gap-2">
                  <Send className="w-6 h-6 text-blue-500" />
                  <span>Telegram</span>
                </div>
              </Button>
            </div>
            
            <Button 
              className="w-full"
              onClick={() => shareToSocial('native')}
            >
              <Share2 className="w-4 h-4 mr-2" />
              更多分享选项
            </Button>
            
            <Alert>
              <AlertDescription>
                点击对应平台即可快速分享，部分平台可能需要您已登录账号
              </AlertDescription>
            </Alert>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}