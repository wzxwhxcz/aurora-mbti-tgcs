import { NextRequest } from 'next/server'
import { APIConfig, getRuntimeConfig } from '@/lib/api-config'
import { type UserProfile, type Question } from '@/lib/simp'

// 创建流式响应
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { profile, questionCount = 30, apiConfig } = body
    
    if (!profile) {
      return new Response(
        JSON.stringify({ error: '缺少用户资料信息' }),
        { status: 400 }
      )
    }
    
    // 验证题目数量
    if (questionCount !== 30 && questionCount !== 60) {
      return new Response(
        JSON.stringify({ error: '题目数量必须是30或60' }),
        { status: 400 }
      )
    }
    
    // 创建 ReadableStream 来实现流式响应
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder()
        
        // 发送初始消息
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ 
            type: 'start', 
            message: '开始生成题目...' 
          })}\n\n`)
        )
        
        try {
          // 获取运行时配置
          const runtimeEnv = apiConfig ? getRuntimeConfig(apiConfig as APIConfig) : {}
          const provider = runtimeEnv.AI_PROVIDER || process.env.AI_PROVIDER || 'mock'
          
          if (provider === 'mock') {
            // 模拟模式：分批发送题目
            const questions = await generateMockQuestions(profile, questionCount)
            const batchSize = 5
            
            for (let i = 0; i < questions.length; i += batchSize) {
              const batch = questions.slice(i, i + batchSize)
              
              // 发送进度
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({
                  type: 'progress',
                  current: Math.min(i + batchSize, questions.length),
                  total: questions.length,
                  questions: batch
                })}\n\n`)
              )
              
              // 模拟延迟
              await new Promise(resolve => setTimeout(resolve, 500))
            }
            
            // 发送完成消息
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({
                type: 'complete',
                questions: questions,
                count: questions.length
              })}\n\n`)
            )
          } else {
            // 真实AI模式：使用流式API
            const questions = await generateAIQuestionsStream(
              profile,
              questionCount,
              apiConfig as APIConfig,
              (progress) => {
                // 发送进度更新
                controller.enqueue(
                  encoder.encode(`data: ${JSON.stringify({
                    type: 'progress',
                    ...progress
                  })}\n\n`)
                )
              }
            )
            
            // 发送完成消息
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({
                type: 'complete',
                questions: questions,
                count: questions.length
              })}\n\n`)
            )
          }
        } catch (error: any) {
          // 发送错误消息
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({
              type: 'error',
              error: error.message || '生成失败'
            })}\n\n`)
          )
        } finally {
          // 关闭流
          controller.close()
        }
      }
    })
    
    // 返回流式响应
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
    
  } catch (error) {
    console.error('请求处理失败:', error)
    return new Response(
      JSON.stringify({ error: '请求处理失败，请重试' }),
      { status: 500 }
    )
  }
}

// 生成模拟题目
async function generateMockQuestions(profile: UserProfile, count: number): Promise<Question[]> {
  const questions: Question[] = []
  const categories: Array<Question['category']> = ['behavior', 'mindset', 'emotion', 'boundary', 'self_worth']
  const questionsPerCategory = Math.ceil(count / categories.length)
  
  const templates = {
    behavior: [
      "当对方不回消息时，我会连续发送多条消息。",
      "即使对方说需要空间，我也会想方设法陪伴对方。",
      "我经常主动为对方买礼物。",
      "在关系中，我总是第一个道歉。",
      "对方和异性朋友出去时，我会感到不安。"
    ],
    mindset: [
      "我认为为爱付出一切是浪漫的。",
      "在爱情中，让对方开心是我的责任。",
      "我相信只要足够努力就能让对方爱上我。",
      "真正的爱情就是无条件的包容。",
      "如果对方不开心，说明我做得不够好。"
    ],
    emotion: [
      "当对方不理我时，我会感到极度焦虑。",
      "没有对方的陪伴，我会觉得生活失去意义。",
      "我的心情完全取决于对方的态度。",
      "看到对方和别人聊天，我会嫉妒。",
      "我经常因为对方的冷淡而怀疑自己。"
    ],
    boundary: [
      "当对方提出要求时，我很难拒绝。",
      "我无法拒绝对方的请求。",
      "在关系中，我的个人边界模糊。",
      "面对对方的无理取闹，我会选择忍让。",
      "我很少坚持自己的原则。"
    ],
    self_worth: [
      "我觉得自己配不上对方。",
      "没有这段关系，我会觉得人生失败。",
      "我的价值依赖于对方的评价。",
      "我不相信自己值得被爱。",
      "在关系中，我的地位较低。"
    ]
  }
  
  let id = 1
  for (const category of categories) {
    const categoryTemplates = templates[category]
    for (let i = 0; i < questionsPerCategory && questions.length < count; i++) {
      const text = categoryTemplates[i % categoryTemplates.length]
      questions.push({
        id: `ai_q${id}`,
        text,
        category,
        weight: 1.0
      })
      id++
    }
  }
  
  // 打乱顺序
  for (let i = questions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [questions[i], questions[j]] = [questions[j], questions[i]]
  }
  
  return questions.slice(0, count)
}

// 使用流式API生成题目
async function generateAIQuestionsStream(
  profile: UserProfile,
  count: number,
  config: APIConfig,
  onProgress: (progress: any) => void
): Promise<Question[]> {
  const runtimeEnv = getRuntimeConfig(config)
  const apiKey = runtimeEnv.OPENAI_API_KEY || process.env.OPENAI_API_KEY || ''
  const apiBase = runtimeEnv.OPENAI_API_BASE || process.env.OPENAI_API_BASE || 'https://api.openai.com/v1'
  const model = runtimeEnv.OPENAI_MODEL || process.env.OPENAI_MODEL || 'gpt-3.5-turbo'
  
  if (!apiKey) {
    throw new Error('OpenAI API key not configured')
  }
  
  const prompt = `你是一个心理测试专家，需要生成${count}道恋爱模式测试题目。

用户资料：
- 姓名：${profile.name}
- 年龄：${profile.age}岁
- 性别：${profile.gender === 'male' ? '男' : profile.gender === 'female' ? '女' : '其他'}
- 关系状态：${profile.relationship === 'single' ? '单身' : profile.relationship === 'dating' ? '恋爱中' : profile.relationship === 'married' ? '已婚' : '其他'}

请生成${count}道题目，用于评估用户在亲密关系中的行为模式。题目需要涵盖以下5个维度，每个维度生成${Math.ceil(count/5)}道题：
1. behavior（行为模式）
2. mindset（心态观念）
3. emotion（情绪依赖）
4. boundary（个人边界）
5. self_worth（自我价值）

每道题目都应该是一个陈述句，用户将对这个陈述的符合程度进行1-5分的评分。

请以JSON格式返回，格式如下：
[
  {
    "id": "q1",
    "text": "题目内容",
    "category": "behavior|mindset|emotion|boundary|self_worth",
    "weight": 1.0
  }
]`
  
  try {
    const response = await fetch(`${apiBase}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: model,
        messages: [
          {
            role: 'system',
            content: '你是一个专业的心理测试题目生成助手。'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 4000,
        stream: true // 启用流式响应
      })
    })
    
    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`)
    }
    
    const reader = response.body?.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    let content = ''
    let currentQuestions: Question[] = []
    
    if (!reader) {
      throw new Error('No response body')
    }
    
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''
      
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6)
          if (data === '[DONE]') continue
          
          try {
            const json = JSON.parse(data)
            const chunk = json.choices[0]?.delta?.content || ''
            content += chunk
            
            // 尝试解析部分生成的JSON
            try {
              // 查找完整的JSON数组
              const jsonMatch = content.match(/\[[\s\S]*?\]/g)
              if (jsonMatch) {
                const latestJson = jsonMatch[jsonMatch.length - 1]
                const parsed = JSON.parse(latestJson)
                if (Array.isArray(parsed)) {
                  currentQuestions = parsed.map((q: any, index: number) => ({
                    ...q,
                    id: `ai_q${index + 1}`
                  }))
                  
                  // 发送进度更新
                  onProgress({
                    current: currentQuestions.length,
                    total: count,
                    questions: currentQuestions.slice(-5) // 发送最新的5个题目
                  })
                }
              }
            } catch {
              // 忽略解析错误，继续累积内容
            }
          } catch (error) {
            console.error('解析流数据失败:', error)
          }
        }
      }
    }
    
    // 最终解析完整的响应
    try {
      const jsonMatch = content.match(/\[[\s\S]*\]/g)
      if (jsonMatch) {
        const finalJson = jsonMatch[jsonMatch.length - 1]
        const questions = JSON.parse(finalJson) as Question[]
        return questions.map((q, index) => ({
          ...q,
          id: `ai_q${index + 1}`
        }))
      }
    } catch (error) {
      console.error('解析最终JSON失败:', error)
      throw new Error('无法解析AI生成的题目')
    }
    
    throw new Error('AI未生成有效的题目')
    
  } catch (error) {
    console.error('OpenAI API调用失败:', error)
    throw error
  }
}