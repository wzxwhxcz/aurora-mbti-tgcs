import { NextRequest, NextResponse } from 'next/server'
import { APIConfig, getRuntimeConfig } from '@/lib/api-config'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { provider, apiKey, apiBase, customConfig } = body
    
    // 根据不同的provider获取模型列表
    if (provider === 'openai' || provider === 'custom') {
      const key = apiKey || customConfig?.openaiKey || process.env.OPENAI_API_KEY
      const base = apiBase || customConfig?.openaiBase || process.env.OPENAI_API_BASE || 'https://api.openai.com/v1'
      
      if (!key) {
        return NextResponse.json({
          success: false,
          error: '请先配置API密钥',
          models: getDefaultModels(provider)
        })
      }
      
      try {
        // 调用OpenAI的models API
        const response = await fetch(`${base}/models`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${key}`
          }
        })
        
        if (response.ok) {
          const data = await response.json()
          
          // 过滤出可用于聊天的模型
          const chatModels = data.data
            .filter((model: any) => 
              model.id.includes('gpt') || 
              model.id.includes('claude') ||
              model.id.includes('chat') ||
              model.id.includes('turbo') ||
              model.id.includes('davinci') ||
              model.id.includes('text')
            )
            .map((model: any) => ({
              id: model.id,
              name: formatModelName(model.id),
              created: model.created
            }))
            .sort((a: any, b: any) => {
              // 优先显示常用模型
              const priority = ['gpt-4', 'gpt-3.5', 'claude']
              const aPriority = priority.findIndex(p => a.id.includes(p))
              const bPriority = priority.findIndex(p => b.id.includes(p))
              if (aPriority !== -1 && bPriority !== -1) {
                return aPriority - bPriority
              }
              if (aPriority !== -1) return -1
              if (bPriority !== -1) return 1
              return b.created - a.created
            })
          
          return NextResponse.json({
            success: true,
            models: chatModels,
            source: 'api'
          })
        } else {
          // API调用失败，返回默认列表
          return NextResponse.json({
            success: false,
            error: '无法获取模型列表，显示默认选项',
            models: getDefaultModels(provider),
            source: 'default'
          })
        }
      } catch (error) {
        console.error('获取模型列表失败:', error)
        return NextResponse.json({
          success: false,
          error: '网络错误，显示默认选项',
          models: getDefaultModels(provider),
          source: 'default'
        })
      }
    }
    
    // 通义千问
    if (provider === 'dashscope') {
      // DashScope暂时返回预设列表，因为它没有公开的模型列表API
      return NextResponse.json({
        success: true,
        models: [
          { id: 'qwen-turbo', name: '通义千问 Turbo (快速)' },
          { id: 'qwen-plus', name: '通义千问 Plus (增强)' },
          { id: 'qwen-max', name: '通义千问 Max (最强)' },
          { id: 'qwen-max-1201', name: '通义千问 Max 1201' },
          { id: 'qwen-max-longcontext', name: '通义千问 Max 长文本' },
          { id: 'qwen-72b-chat', name: '通义千问 72B' },
          { id: 'qwen-14b-chat', name: '通义千问 14B' },
          { id: 'qwen-7b-chat', name: '通义千问 7B' },
        ],
        source: 'preset'
      })
    }
    
    // 其他provider返回空列表
    return NextResponse.json({
      success: true,
      models: [],
      source: 'empty'
    })
    
  } catch (error) {
    console.error('处理请求失败:', error)
    return NextResponse.json({
      success: false,
      error: '处理请求失败',
      models: []
    })
  }
}

// 格式化模型名称，使其更易读
function formatModelName(modelId: string): string {
  // GPT系列
  if (modelId === 'gpt-4') return 'GPT-4'
  if (modelId === 'gpt-4-turbo-preview') return 'GPT-4 Turbo (最新)'
  if (modelId === 'gpt-4-1106-preview') return 'GPT-4 (1106版)'
  if (modelId === 'gpt-4-0125-preview') return 'GPT-4 (0125版)'
  if (modelId === 'gpt-4-vision-preview') return 'GPT-4 Vision'
  if (modelId === 'gpt-4-32k') return 'GPT-4 32K'
  if (modelId === 'gpt-3.5-turbo') return 'GPT-3.5 Turbo'
  if (modelId === 'gpt-3.5-turbo-16k') return 'GPT-3.5 Turbo 16K'
  if (modelId === 'gpt-3.5-turbo-1106') return 'GPT-3.5 Turbo (1106版)'
  if (modelId === 'gpt-3.5-turbo-0125') return 'GPT-3.5 Turbo (0125版)'
  
  // Claude系列
  if (modelId.includes('claude-3-opus')) return 'Claude 3 Opus (最强)'
  if (modelId.includes('claude-3-sonnet')) return 'Claude 3 Sonnet (平衡)'
  if (modelId.includes('claude-3-haiku')) return 'Claude 3 Haiku (快速)'
  if (modelId.includes('claude-2.1')) return 'Claude 2.1'
  if (modelId.includes('claude-2')) return 'Claude 2'
  if (modelId.includes('claude-instant')) return 'Claude Instant'
  
  // 其他模型
  if (modelId.includes('deepseek')) return modelId.replace('deepseek-', 'DeepSeek ')
  if (modelId.includes('moonshot')) return modelId.replace('moonshot-', 'Moonshot ')
  if (modelId.includes('mixtral')) return 'Mixtral ' + modelId.split('-').pop()
  if (modelId.includes('llama')) return 'Llama ' + modelId.split('-').pop()
  
  // 默认返回原始ID
  return modelId
}

// 获取默认模型列表
function getDefaultModels(provider: string) {
  if (provider === 'openai') {
    return [
      { id: 'gpt-4-turbo-preview', name: 'GPT-4 Turbo (最新)' },
      { id: 'gpt-4', name: 'GPT-4' },
      { id: 'gpt-4-32k', name: 'GPT-4 32K' },
      { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo' },
      { id: 'gpt-3.5-turbo-16k', name: 'GPT-3.5 Turbo 16K' },
    ]
  }
  
  if (provider === 'custom') {
    return [
      { id: 'gpt-3.5-turbo', name: '兼容 GPT-3.5' },
      { id: 'gpt-4', name: '兼容 GPT-4' },
      { id: 'claude-3-opus', name: 'Claude 3 Opus' },
      { id: 'claude-3-sonnet', name: 'Claude 3 Sonnet' },
      { id: 'deepseek-chat', name: 'DeepSeek Chat' },
      { id: 'moonshot-v1-8k', name: 'Moonshot 8K' },
      { id: 'moonshot-v1-32k', name: 'Moonshot 32K' },
      { id: 'moonshot-v1-128k', name: 'Moonshot 128K' },
    ]
  }
  
  return []
}