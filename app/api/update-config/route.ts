import { NextRequest, NextResponse } from 'next/server'
import { APIConfig } from '@/lib/api-config'

// 这个API端点用于接收前端的配置更新
// 实际上配置存储在客户端localStorage中
// 这里只是为了提供一个统一的接口
export async function POST(request: NextRequest) {
  try {
    const config: APIConfig = await request.json()
    
    // 验证配置
    if (!config.provider) {
      return NextResponse.json(
        { error: '缺少provider配置' },
        { status: 400 }
      )
    }
    
    // 这里可以添加额外的验证逻辑
    // 例如检查API密钥格式等
    
    return NextResponse.json({
      success: true,
      message: '配置已更新'
    })
  } catch (error) {
    console.error('更新配置失败:', error)
    return NextResponse.json(
      { error: '配置更新失败' },
      { status: 500 }
    )
  }
}