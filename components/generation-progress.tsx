"use client"

import { useEffect, useRef, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Sparkles, CheckCircle, AlertCircle, Loader2, Clock, XCircle, ListChecks } from "lucide-react"
import { cn } from "@/lib/utils"

interface GenerationProgressProps {
  open: boolean
  onOpenChange?: (open: boolean) => void
  title?: string
  description?: string
  cancelable?: boolean
  onCancel?: () => void
  showPreview?: boolean
  previewLimit?: number
}

function formatTime(sec: number) {
  const s = Math.max(0, Math.round(sec))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`
}

export function GenerationProgress({
  open,
  onOpenChange,
  title = "AI正在生成题目",
  description = "正在根据您的个人资料生成个性化题目...",
  cancelable = true,
  onCancel,
  showPreview = true,
  previewLimit = 6,
}: GenerationProgressProps) {
  const [progress, setProgress] = useState(0)
  const [currentMessage, setCurrentMessage] = useState(description)
  const [status, setStatus] = useState<"generating" | "complete" | "error">("generating")
  const [generatedCount, setGeneratedCount] = useState(0)
  const [totalCount, setTotalCount] = useState(0)

  const [previewQuestions, setPreviewQuestions] = useState<string[]>([])

  // 动效与时间估算
  const [dots, setDots] = useState("")
  const [elapsedSec, setElapsedSec] = useState(0)
  const [etaSec, setEtaSec] = useState<number | null>(null)
  const startRef = useRef<number | null>(null)

  // 动态省略号
  useEffect(() => {
    if (status === "generating") {
      const interval = setInterval(() => {
        setDots((prev) => (prev.length >= 3 ? "" : prev + "."))
      }, 500)
      return () => clearInterval(interval)
    }
  }, [status])

  // 打开时重置
  useEffect(() => {
    if (open) {
      setProgress(0)
      setStatus("generating")
      setGeneratedCount(0)
      setTotalCount(0)
      setCurrentMessage(description)
      setPreviewQuestions([])
      setElapsedSec(0)
      setEtaSec(null)
      startRef.current = Date.now()
    }
  }, [open, description])

  // 用时与ETA
  useEffect(() => {
    if (!open || status !== "generating") return
    const timer = setInterval(() => {
      if (startRef.current) {
        const elapsed = (Date.now() - startRef.current) / 1000
        setElapsedSec(elapsed)
        if (progress > 0) {
          const remainFactor = (100 - progress) / progress
          setEtaSec(Math.max(0, Math.round(elapsed * remainFactor)))
        } else {
          setEtaSec(null)
        }
      }
    }, 1000)
    return () => clearInterval(timer)
  }, [open, status, progress])

  // 暴露进度更新函数（兼容已有实现，并增强支持 questions 预览）
  useEffect(() => {
    if (!open) return

    const updateProgress = (data: {
      progress?: number
      message?: string
      status?: "generating" | "complete" | "error"
      current?: number
      total?: number
      questions?: Array<{ text?: string } | string>
    }) => {
      // 兼容两种方式：直接给 progress 或 给 current/total
      if (typeof data.progress === "number") {
        setProgress(Math.max(0, Math.min(100, Math.round(data.progress))))
      } else if (
        typeof data.current === "number" &&
        typeof data.total === "number" &&
        data.total > 0
      ) {
        const pct = Math.round((data.current / data.total) * 100)
        setProgress(Math.max(0, Math.min(100, pct)))
      }

      if (data.message) setCurrentMessage(data.message)
      if (data.status) setStatus(data.status)
      if (typeof data.current === "number") setGeneratedCount(data.current)
      if (typeof data.total === "number") setTotalCount(data.total)

      if (Array.isArray(data.questions) && data.questions.length) {
        setPreviewQuestions((prev) => {
          const questions = data.questions!
          const newItems = questions
            .map((q) => (typeof q === "string" ? q : q?.text || ""))
            .filter(Boolean) as string[]
          const merged = [...prev, ...newItems]
          // 仅保留最后 previewLimit 条
          return merged.slice(-Math.max(1, previewLimit))
        })
      }
    }

    ;(window as any).__updateGenerationProgress = updateProgress
    return () => {
      delete (window as any).__updateGenerationProgress
    }
  }, [open, previewLimit])

  const getStatusIcon = () => {
    switch (status) {
      case "complete":
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case "error":
        return <AlertCircle className="w-5 h-5 text-red-500" />
      default:
        return <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
    }
  }

  const getStatusColor = () => {
    switch (status) {
      case "complete":
        return "text-green-600"
      case "error":
        return "text-red-600"
      default:
        return "text-blue-600"
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center justify-between gap-3">
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-500" />
              {title}
            </DialogTitle>
            {cancelable && status === "generating" && (
              <Button
                variant="outline"
                size="sm"
                className="rounded-lg"
                onClick={() => {
                  setCurrentMessage("已请求取消...")
                  if (onCancel) onCancel()
                }}
              >
                <XCircle className="w-4 h-4 mr-1" />
                取消生成
              </Button>
            )}
          </div>
          <DialogDescription className="sr-only">生成进度对话框</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* 状态行 */}
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <span className={cn("text-sm font-medium", getStatusColor())}>
              {currentMessage}
              {status === "generating" ? dots : ""}
            </span>
          </div>

          {/* 进度条与数值信息 */}
          <div className="space-y-2">
            <Progress value={progress} className="h-2" />
            <div className="flex flex-wrap items-center justify-between text-xs text-muted-foreground gap-2">
              <span>进度: {progress}%</span>
              <div className="flex items-center gap-3">
                {totalCount > 0 && (
                  <span>已生成: {generatedCount}/{totalCount}</span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  用时: {formatTime(elapsedSec)}
                </span>
                {etaSec !== null && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    预计剩余: {formatTime(etaSec)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* 生成中提示 */}
          {status === "generating" && (
            <Card className="bg-muted/50">
              <CardContent className="p-3">
                <p className="text-xs text-muted-foreground">
                  AI正在分析您的个人资料并生成个性化题目，这通常需要10-30秒。请勿关闭或刷新页面。
                </p>
              </CardContent>
            </Card>
          )}

          {/* 预览最近题目 */}
          {showPreview && previewQuestions.length > 0 && (
            <Card className="bg-background">
              <CardContent className="p-3 space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <ListChecks className="w-4 h-4 text-purple-500" />
                  最近生成的题目
                </div>
                <ul className="space-y-1.5 max-h-40 overflow-auto pr-1">
                  {previewQuestions.slice(-previewLimit).map((text, idx) => (
                    <li key={`${idx}-${text.slice(0, 8)}`} className="text-xs text-muted-foreground leading-snug">
                      • {text}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* 完成/错误提示 */}
          {status === "complete" && (
            <Card className="bg-green-50 border-green-200">
              <CardContent className="p-3">
                <p className="text-xs text-green-700">
                  题目生成成功！正在跳转到测试页面...
                </p>
              </CardContent>
            </Card>
          )}

          {status === "error" && (
            <Card className="bg-red-50 border-red-200">
              <CardContent className="p-3">
                <p className="text-xs text-red-700">
                  生成已中止或发生错误，请重试或选择标准模式
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}