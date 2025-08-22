import { type UserProfile, type Question } from '@/lib/simp'
import { APIConfig, getRuntimeConfig } from '@/lib/api-config'

// AI服务接口
interface AIService {
  generateQuestions(profile: UserProfile, count: number): Promise<Question[]>
}

// OpenAI服务实现
class OpenAIService implements AIService {
  private apiKey: string
  private apiBase: string
  private model: string

  constructor(config?: APIConfig | null) {
    // 优先使用运行时配置
    const runtimeEnv = config ? getRuntimeConfig(config) : {}
    
    this.apiKey = runtimeEnv.OPENAI_API_KEY || process.env.OPENAI_API_KEY || ''
    this.apiBase = runtimeEnv.OPENAI_API_BASE || process.env.OPENAI_API_BASE || 'https://api.openai.com/v1'
    this.model = runtimeEnv.OPENAI_MODEL || process.env.OPENAI_MODEL || 'gpt-3.5-turbo'
  }

  async generateQuestions(profile: UserProfile, count: number): Promise<Question[]> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key not configured')
    }

    const prompt = `你是一个心理测试专家，需要生成${count}道恋爱模式测试题目。

用户资料：
- 姓名：${profile.name}
- 年龄：${profile.age}岁
- 性别：${profile.gender === 'male' ? '男' : profile.gender === 'female' ? '女' : '其他'}
- 关系状态：${profile.relationship === 'single' ? '单身' : profile.relationship === 'dating' ? '恋爱中' : profile.relationship === 'married' ? '已婚' : '其他'}
- 恋爱经验：${profile.experienceLevel === 'none' ? '无' : profile.experienceLevel === 'little' ? '较少' : profile.experienceLevel === 'some' ? '一般' : '丰富'}
- 自我意识：${profile.selfAwareness === 'low' ? '较低' : profile.selfAwareness === 'medium' ? '中等' : '较高'}

请生成${count}道题目，用于评估用户在亲密关系中的行为模式。题目需要涵盖以下5个维度，每个维度生成${Math.ceil(count/5)}道题：
1. behavior（行为模式）：日常互动中的具体行为
2. mindset（心态观念）：对爱情的认知和理念
3. emotion（情绪依赖）：情绪独立性和依赖程度
4. boundary（个人边界）：建立和维护边界的能力
5. self_worth（自我价值）：自我价值感和自信水平

每道题目都应该是一个陈述句，用户将对这个陈述的符合程度进行1-5分的评分。
题目应该贴合用户的年龄、性别和关系状态。

请以JSON格式返回，格式如下：
[
  {
    "id": "q1",
    "text": "题目内容",
    "category": "behavior|mindset|emotion|boundary|self_worth",
    "weight": 1.0
  }
]

注意：
- 题目要具体、易懂
- 避免过于直接或冒犯性的表述
- 根据用户特征调整题目的场景和用词
- weight表示题目权重，重要题目可设为1.1-1.3`

    try {
      const response = await fetch(`${this.apiBase}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model,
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
          max_tokens: 4000
        })
      })

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status}`)
      }

      const data = await response.json()
      const content = data.choices[0].message.content

      // 解析JSON响应
      const questions = JSON.parse(content) as Question[]
      
      // 确保每个题目都有正确的ID
      return questions.map((q, index) => ({
        ...q,
        id: `ai_q${index + 1}`
      }))

    } catch (error) {
      console.error('OpenAI API调用失败:', error)
      throw error
    }
  }
}

// 通义千问服务实现
class DashScopeService implements AIService {
  private apiKey: string

  constructor(config?: APIConfig | null) {
    // 优先使用运行时配置
    const runtimeEnv = config ? getRuntimeConfig(config) : {}
    this.apiKey = runtimeEnv.DASHSCOPE_API_KEY || process.env.DASHSCOPE_API_KEY || ''
  }

  async generateQuestions(profile: UserProfile, count: number): Promise<Question[]> {
    if (!this.apiKey) {
      throw new Error('DashScope API key not configured')
    }

    // 这里实现通义千问的API调用
    // 具体实现略，格式类似OpenAI
    throw new Error('DashScope service not implemented yet')
  }
}

// 模拟服务（用于测试）
class MockAIService implements AIService {
  async generateQuestions(profile: UserProfile, count: number): Promise<Question[]> {
    // 使用原来的模拟生成逻辑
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
}

// 工厂函数：根据配置返回对应的AI服务
export function getAIService(config?: APIConfig | null): AIService {
  // 优先使用运行时配置
  const runtimeEnv = config ? getRuntimeConfig(config) : {}
  const provider = runtimeEnv.AI_PROVIDER || process.env.AI_PROVIDER || 'mock'
  
  switch (provider) {
    case 'openai':
      return new OpenAIService(config)
    case 'dashscope':
      return new DashScopeService(config)
    case 'mock':
    default:
      return new MockAIService()
  }
}

// 导出生成题目的函数
export async function generateAIQuestions(
  profile: UserProfile, 
  count: number, 
  config?: APIConfig | null
): Promise<Question[]> {
  const service = getAIService(config)
  return service.generateQuestions(profile, count)
}