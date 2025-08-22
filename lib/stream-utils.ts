// 流式响应处理工具

export interface StreamMessage {
  type: 'start' | 'progress' | 'complete' | 'error'
  message?: string
  current?: number
  total?: number
  questions?: any[]
  count?: number
  error?: string
}

export async function* streamGenerator(response: Response): AsyncGenerator<StreamMessage> {
  const reader = response.body?.getReader()
  const decoder = new TextDecoder()
  
  if (!reader) {
    throw new Error('No response body')
  }
  
  let buffer = ''
  
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''
      
      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed || !trimmed.startsWith('data: ')) continue
        
        const data = trimmed.slice(6)
        if (data === '[DONE]') continue
        
        try {
          const message = JSON.parse(data) as StreamMessage
          yield message
        } catch (error) {
          console.error('解析流数据失败:', error, data)
        }
      }
    }
  } finally {
    reader.releaseLock()
  }
}

export async function consumeStream(
  response: Response,
  onMessage: (message: StreamMessage) => void
): Promise<void> {
  for await (const message of streamGenerator(response)) {
    onMessage(message)
  }
}