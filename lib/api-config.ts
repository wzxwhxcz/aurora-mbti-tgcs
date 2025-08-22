// API配置管理
export interface APIConfig {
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

const API_CONFIG_KEY = "simp_api_config_v1"

// 获取API配置
export function getAPIConfig(): APIConfig | null {
  // 仅在客户端运行
  if (typeof window === 'undefined') {
    return null
  }
  
  try {
    const saved = localStorage.getItem(API_CONFIG_KEY)
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (error) {
    console.error("读取API配置失败:", error)
  }
  
  return null
}

// 保存API配置
export function saveAPIConfig(config: APIConfig): void {
  if (typeof window === 'undefined') {
    return
  }
  
  try {
    localStorage.setItem(API_CONFIG_KEY, JSON.stringify(config))
  } catch (error) {
    console.error("保存API配置失败:", error)
  }
}

// 获取运行时配置的环境变量
export function getRuntimeConfig(config: APIConfig | null): Record<string, string> {
  if (!config || config.useEnv) {
    // 使用环境变量
    return {}
  }
  
  const env: Record<string, string> = {}
  
  // 根据provider设置对应的环境变量
  switch (config.provider) {
    case 'openai':
      if (config.openaiKey) env.OPENAI_API_KEY = config.openaiKey
      if (config.openaiBase) env.OPENAI_API_BASE = config.openaiBase
      if (config.openaiModel) env.OPENAI_MODEL = config.openaiModel
      env.AI_PROVIDER = 'openai'
      break
      
    case 'dashscope':
      if (config.dashscopeKey) env.DASHSCOPE_API_KEY = config.dashscopeKey
      if (config.dashscopeModel) env.DASHSCOPE_MODEL = config.dashscopeModel
      env.AI_PROVIDER = 'dashscope'
      break
      
    case 'custom':
      if (config.customKey) env.OPENAI_API_KEY = config.customKey
      if (config.customBase) env.OPENAI_API_BASE = config.customBase
      if (config.customModel) env.OPENAI_MODEL = config.customModel
      env.AI_PROVIDER = 'openai' // 使用OpenAI兼容的接口
      break
      
    default:
      env.AI_PROVIDER = 'mock'
  }
  
  return env
}