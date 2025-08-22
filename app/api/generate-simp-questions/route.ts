import { NextRequest, NextResponse } from 'next/server'
import { generateAIQuestions } from '@/lib/ai-service'
import { getAPIConfig } from '@/lib/api-config'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { profile, questionCount = 30, apiConfig } = body
    
    if (!profile) {
      return NextResponse.json(
        { error: '缺少用户资料信息' },
        { status: 400 }
      )
    }
    
    // 验证题目数量
    if (questionCount !== 30 && questionCount !== 60) {
      return NextResponse.json(
        { error: '题目数量必须是30或60' },
        { status: 400 }
      )
    }
    
    try {
      // 使用AI服务生成题目，传入运行时配置
      const questions = await generateAIQuestions(profile, questionCount, apiConfig)
      
      return NextResponse.json({
        success: true,
        questions,
        count: questions.length,
        profile: {
          name: profile.name,
          age: profile.age,
          gender: profile.gender,
          relationship: profile.relationship
        }
      })
    } catch (aiError: any) {
      console.error('AI生成失败，使用备用方案:', aiError)
      
      // 如果AI生成失败，返回错误提示
      if (aiError.message?.includes('not configured')) {
        return NextResponse.json(
          { 
            error: 'AI服务未配置，请在 .env.local 中配置API密钥',
            details: '请参考 .env.local.example 文件配置您的AI API'
          },
          { status: 500 }
        )
      }
      
      return NextResponse.json(
        { 
          error: 'AI生成题目失败',
          details: aiError.message 
        },
        { status: 500 }
      )
    }
    
  } catch (error) {
    console.error('请求处理失败:', error)
    return NextResponse.json(
      { error: '请求处理失败，请重试' },
      { status: 500 }
    )
  }
}