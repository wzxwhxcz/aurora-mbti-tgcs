"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { SiteHeader } from "@/components/site-header"
import { GradientBg } from "@/components/gradient-bg"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, Save, AlertCircle, Check, Loader2, Key, Globe, Shield, RefreshCw } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

const API_CONFIG_KEY = "simp_api_config_v1"

interface APIConfig {
  provider: string
  openaiKey?: string
  openaiBase?: string
  openaiModel?: string
  dashscopeKey?: string
  dashscopeModel?: string
  customKey?: string
  customBase?: string
  customModel?: string
  useEnv?: boolean
}

export default function SettingsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [testing, setTesting] = useState(false)
  const [config, setConfig] = useState<APIConfig>({
    provider: "mock",
    useEnv: false
  })
  const [models, setModels] = useState<Array<{id: string, name: string}>>([])  
  const [loadingModels, setLoadingModels] = useState(false)

  // 加载保存的配置
  useEffect(() => {
    try {
      const saved = localStorage.getItem(API_CONFIG_KEY)
      if (saved) {
        setConfig(JSON.parse(saved))
      }
    } catch (error) {
      console.error("加载API配置失败:", error)
    }
  }, [])
  
  // 当provider或API密钥改变时，获取模型列表
  useEffect(() => {
    if (config.provider && config.provider !== 'mock') {
      fetchModels()
    }
  }, [config.provider, config.openaiKey, config.openaiBase, config.dashscopeKey, config.customKey, config.customBase])
  
  // 获取模型列表
  const fetchModels = async () => {
    setLoadingModels(true)
    try {
      const response = await fetch('/api/get-models', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: config.provider,
          apiKey: config.provider === 'openai' ? config.openaiKey : 
                  config.provider === 'dashscope' ? config.dashscopeKey :
                  config.customKey,
          apiBase: config.provider === 'openai' ? config.openaiBase : 
                   config.provider === 'custom' ? config.customBase : undefined,
          customConfig: config
        })
      })
      
      const data = await response.json()
      if (data.models && data.models.length > 0) {
        setModels(data.models)
      }
      
      if (!data.success && data.error) {
        console.log('获取模型列表提示:', data.error)
      }
    } catch (error) {
      console.error('获取模型列表失败:', error)
    } finally {
      setLoadingModels(false)
    }
  }

  // 保存配置
  const saveConfig = async () => {
    setLoading(true)
    try {
      // 保存到localStorage
      localStorage.setItem(API_CONFIG_KEY, JSON.stringify(config))
      
      // 调用API更新服务端配置
      const response = await fetch("/api/update-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config)
      })

      if (response.ok) {
        toast.success("API配置已保存")
      } else {
        toast.error("保存失败，配置将仅在本地生效")
      }
    } catch (error) {
      console.error("保存配置失败:", error)
      toast.error("保存失败，请重试")
    } finally {
      setLoading(false)
    }
  }

  // 测试API连接
  const testConnection = async () => {
    setTesting(true)
    try {
      const response = await fetch("/api/test-connection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config)
      })

      const result = await response.json()
      
      if (result.success) {
        toast.success("API连接成功！", {
          description: result.message || "您的API配置正常工作"
        })
      } else {
        toast.error("API连接失败", {
          description: result.error || "请检查您的配置"
        })
      }
    } catch (error) {
      toast.error("测试失败", {
        description: "无法连接到API服务"
      })
    } finally {
      setTesting(false)
    }
  }

  return (
    <GradientBg className="min-h-[100dvh] bg-white">
      <SiteHeader />
      <main className="max-w-4xl mx-auto px-4 md:px-6 py-12 md:py-16">
        {/* 返回按钮 */}
        <Button
          variant="ghost"
          className="mb-6 -ml-2"
          onClick={() => router.push("/")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          返回首页
        </Button>

        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Key className="w-6 h-6" />
              API配置
            </CardTitle>
            <CardDescription>
              配置AI服务来生成个性化的测试题目
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* 配置来源选择 */}
            <div className="space-y-4">
              <Label>配置来源</Label>
              <Tabs value={config.useEnv ? "env" : "custom"} onValueChange={(v) => setConfig({...config, useEnv: v === "env"})}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="custom">
                    <Globe className="w-4 h-4 mr-2" />
                    自定义配置
                  </TabsTrigger>
                  <TabsTrigger value="env">
                    <Shield className="w-4 h-4 mr-2" />
                    使用环境变量
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="custom" className="space-y-4 mt-4">
                  {/* AI服务选择 */}
                  <div className="space-y-2">
                    <Label htmlFor="provider">AI服务提供商</Label>
                    <Select value={config.provider} onValueChange={(v) => setConfig({...config, provider: v})}>
                      <SelectTrigger id="provider">
                        <SelectValue placeholder="选择AI服务" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mock">模拟模式（免费）</SelectItem>
                        <SelectItem value="openai">OpenAI</SelectItem>
                        <SelectItem value="dashscope">阿里通义千问</SelectItem>
                        <SelectItem value="custom">自定义API</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* OpenAI配置 */}
                  {config.provider === "openai" && (
                    <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
                      <div className="space-y-2">
                        <Label htmlFor="openai-key">API密钥</Label>
                        <Input
                          id="openai-key"
                          type="password"
                          placeholder="sk-..."
                          value={config.openaiKey || ""}
                          onChange={(e) => setConfig({...config, openaiKey: e.target.value})}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="openai-base">API地址（可选）</Label>
                        <Input
                          id="openai-base"
                          placeholder="https://api.openai.com/v1"
                          value={config.openaiBase || ""}
                          onChange={(e) => setConfig({...config, openaiBase: e.target.value})}
                        />
                        <p className="text-xs text-muted-foreground">
                          留空使用默认地址，或输入代理地址
                        </p>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="openai-model">模型</Label>
                        <div className="flex gap-2">
                          <Input
                            id="openai-model"
                            placeholder="输入模型名称，如: gpt-3.5-turbo"
                            value={config.openaiModel || ""}
                            onChange={(e) => setConfig({...config, openaiModel: e.target.value})}
                            className="flex-1"
                          />
                          <Select value={config.openaiModel || ""} onValueChange={(v) => setConfig({...config, openaiModel: v})}>
                            <SelectTrigger className="w-[200px]">
                              <SelectValue placeholder={loadingModels ? "加载中..." : "选择模型"} />
                            </SelectTrigger>
                            <SelectContent>
                              {loadingModels ? (
                                <div className="flex items-center justify-center py-2 text-sm text-muted-foreground">
                                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                  正在获取模型列表...
                                </div>
                              ) : models.length > 0 ? (
                                models.map(model => (
                                  <SelectItem key={model.id} value={model.id}>
                                    {model.name}
                                  </SelectItem>
                                ))
                              ) : (
                                <div className="py-2 text-center text-sm text-muted-foreground">
                                  暂无可用模型
                                </div>
                              )}
                            </SelectContent>
                          </Select>
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={fetchModels}
                            disabled={loadingModels}
                            title="刷新模型列表"
                          >
                            <RefreshCw className={cn("w-4 h-4", loadingModels && "animate-spin")} />
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          可以手动输入模型名称或从API获取的模型列表中选择
                        </p>
                      </div>
                    </div>
                  )}

                  {/* 通义千问配置 */}
                  {config.provider === "dashscope" && (
                    <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
                      <div className="space-y-2">
                        <Label htmlFor="dashscope-key">API密钥</Label>
                        <Input
                          id="dashscope-key"
                          type="password"
                          placeholder="sk-..."
                          value={config.dashscopeKey || ""}
                          onChange={(e) => setConfig({...config, dashscopeKey: e.target.value})}
                        />
                        <p className="text-xs text-muted-foreground">
                          从阿里云DashScope控制台获取
                        </p>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="dashscope-model">模型</Label>
                        <div className="flex gap-2">
                          <Input
                            id="dashscope-model"
                            placeholder="输入模型名称，如: qwen-turbo"
                            value={config.dashscopeModel || ""}
                            onChange={(e) => setConfig({...config, dashscopeModel: e.target.value})}
                            className="flex-1"
                          />
                          <Select value={config.dashscopeModel || ""} onValueChange={(v) => setConfig({...config, dashscopeModel: v})}>
                            <SelectTrigger className="w-[200px]">
                              <SelectValue placeholder={loadingModels ? "加载中..." : "选择模型"} />
                            </SelectTrigger>
                            <SelectContent>
                              {loadingModels ? (
                                <div className="flex items-center justify-center py-2 text-sm text-muted-foreground">
                                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                  正在获取模型列表...
                                </div>
                              ) : models.length > 0 ? (
                                models.map(model => (
                                  <SelectItem key={model.id} value={model.id}>
                                    {model.name}
                                  </SelectItem>
                                ))
                              ) : (
                                <div className="py-2 text-center text-sm text-muted-foreground">
                                  暂无可用模型
                                </div>
                              )}
                            </SelectContent>
                          </Select>
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={fetchModels}
                            disabled={loadingModels}
                            title="刷新模型列表"
                          >
                            <RefreshCw className={cn("w-4 h-4", loadingModels && "animate-spin")} />
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          支持通义千问系列模型
                        </p>
                      </div>
                    </div>
                  )}

                  {/* 自定义API配置 */}
                  {config.provider === "custom" && (
                    <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
                      <div className="space-y-2">
                        <Label htmlFor="custom-base">API地址</Label>
                        <Input
                          id="custom-base"
                          placeholder="https://your-api.com/v1"
                          value={config.customBase || ""}
                          onChange={(e) => setConfig({...config, customBase: e.target.value})}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="custom-key">API密钥</Label>
                        <Input
                          id="custom-key"
                          type="password"
                          placeholder="your-api-key"
                          value={config.customKey || ""}
                          onChange={(e) => setConfig({...config, customKey: e.target.value})}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="custom-model">模型名称</Label>
                        <div className="flex gap-2">
                          <Input
                            id="custom-model"
                            placeholder="输入您的模型名称，如: deepseek-chat, moonshot-v1-8k"
                            value={config.customModel || ""}
                            onChange={(e) => setConfig({...config, customModel: e.target.value})}
                            className="flex-1"
                          />
                          <Select value={config.customModel || ""} onValueChange={(v) => setConfig({...config, customModel: v})}>
                            <SelectTrigger className="w-[200px]">
                              <SelectValue placeholder={loadingModels ? "加载中..." : "选择模型"} />
                            </SelectTrigger>
                            <SelectContent>
                              {loadingModels ? (
                                <div className="flex items-center justify-center py-2 text-sm text-muted-foreground">
                                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                  正在获取模型列表...
                                </div>
                              ) : models.length > 0 ? (
                                models.map(model => (
                                  <SelectItem key={model.id} value={model.id}>
                                    {model.name}
                                  </SelectItem>
                                ))
                              ) : (
                                <div className="py-2 text-center text-sm text-muted-foreground">
                                  暂无可用模型
                                </div>
                              )}
                            </SelectContent>
                          </Select>
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={fetchModels}
                            disabled={loadingModels}
                            title="刷新模型列表"
                          >
                            <RefreshCw className={cn("w-4 h-4", loadingModels && "animate-spin")} />
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          输入您的API提供商所需的模型名称，或从API获取的列表中选择
                        </p>
                      </div>
                    </div>
                  )}

                  {/* 模拟模式说明 */}
                  {config.provider === "mock" && (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        模拟模式使用预设的题目模板，不需要API密钥，适合测试和体验。
                      </AlertDescription>
                    </Alert>
                  )}
                </TabsContent>

                <TabsContent value="env" className="mt-4">
                  <Alert>
                    <Shield className="h-4 w-4" />
                    <AlertDescription>
                      使用环境变量配置（.env.local文件）。这是最安全的方式，API密钥不会暴露在前端。
                      <br />
                      <br />
                      当前状态：{config.useEnv ? "已启用" : "未启用"}
                    </AlertDescription>
                  </Alert>
                </TabsContent>
              </Tabs>
            </div>

            {/* 操作按钮 */}
            <div className="flex gap-3">
              <Button
                className="flex-1"
                onClick={saveConfig}
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                保存配置
              </Button>
              
              <Button
                variant="outline"
                onClick={testConnection}
                disabled={testing || config.provider === "mock"}
              >
                {testing ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Check className="w-4 h-4 mr-2" />
                )}
                测试连接
              </Button>
            </div>

            {/* 费用提示 */}
            {config.provider === "openai" && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>费用估算：</strong>
                  <br />
                  • GPT-3.5-turbo：约 ¥0.1-0.2 / 次测试
                  <br />
                  • GPT-4：约 ¥0.5-1.0 / 次测试
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </main>
    </GradientBg>
  )
}