import { NextRequest, NextResponse } from 'next/server'
import { APIConfig } from '@/lib/api-config'

export async function POST(request: NextRequest) {
  try {
    const config: APIConfig = await request.json()
    
    // 模拟模式直接返回成功
    if (config.provider === 'mock') {
      return NextResponse.json({
        success: true,
        message: '模拟模式无需测试连接'
      })
    }
    
    // 根据不同的provider测试连接
    if (config.provider === 'openai' || config.provider === 'custom') {
      const apiKey = config.provider === 'openai' ? config.openaiKey : config.customKey
      const apiBase = config.provider === 'openai' 
        ? (config.openaiBase || 'https://api.openai.com/v1')
        : config.customBase
      const model = config.provider === 'openai' 
        ? (config.openaiModel || 'gpt-3.5-turbo')
        : config.customModel
      
      if (!apiKey) {
        return NextResponse.json({
          success: false,
          error: 'API密钥未配置'
        })
      }
      
      try {
        // 发送一个简单的测试请求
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
                role: 'user',
                content: 'Hello'
              }
            ],
            max_tokens: 5
          })
        })
        
        if (response.ok) {
          return NextResponse.json({
            success: true,
            message: `成功连接到${config.provider === 'openai' ? 'OpenAI' : '自定义API'}服务`
          })
        } else {
          const error = await response.text()
          return NextResponse.json({
            success: false,
            error: `API返回错误: ${response.status}`
          })
        }
      } catch (error) {
        return NextResponse.json({
          success: false,
          error: '无法连接到API服务，请检查网络和API地址'
        })
      }
    }
    
    if (config.provider === 'dashscope') {
      if (!config.dashscopeKey) {
        return NextResponse.json({
          success: false,
          error: 'DashScope API密钥未配置'
        })
      }
      
      // 这里可以添加通义千问的连接测试
      // 暂时返回成功
      return NextResponse.json({
        success: true,
        message: 'DashScope配置已保存（实际测试需要实现具体API调用）'
      })
    }
    
    return NextResponse.json({
      success: false,
      error: '不支持的provider类型'
    })
    
  } catch (error) {
    console.error('测试连接失败:', error)
    return NextResponse.json({
      success: false,
      error: '测试失败，请检查配置'
    })
  }
}