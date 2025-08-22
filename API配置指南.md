# AI API 配置指南

## 概述
本项目支持多种AI服务来生成个性化的测试题目。默认使用模拟生成，您可以配置真实的AI API以获得更好的效果。

## 快速开始

### 1. 创建环境变量文件
```bash
# 复制示例文件
cp .env.local.example .env.local
```

### 2. 选择并配置AI服务

## 支持的AI服务

### 方案1：OpenAI（推荐）
```env
# .env.local
AI_PROVIDER=openai
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxx
OPENAI_MODEL=gpt-3.5-turbo
```

**获取API Key：**
1. 访问 https://platform.openai.com
2. 注册/登录账号
3. 在 API Keys 页面创建新的密钥

**支持的模型：**
- `gpt-3.5-turbo`（便宜、快速）
- `gpt-4`（更智能、更贵）

### 方案2：Azure OpenAI
```env
# .env.local
AI_PROVIDER=openai
OPENAI_API_KEY=your_azure_key
OPENAI_API_BASE=https://your-resource.openai.azure.com
OPENAI_MODEL=your-deployment-name
```

### 方案3：国内API代理
如果无法直接访问OpenAI，可以使用API代理服务：

```env
# .env.local
AI_PROVIDER=openai
OPENAI_API_KEY=your_api_key
OPENAI_API_BASE=https://api.your-proxy.com/v1
OPENAI_MODEL=gpt-3.5-turbo
```

**推荐的代理服务：**
- [API2D](https://api2d.com)
- [OpenAI-SB](https://openai-sb.com)

### 方案4：模拟模式（默认）
如果不配置API，系统会使用内置的模拟生成器：

```env
# .env.local
AI_PROVIDER=mock
```

## 配置文件结构

### `.env.local` 文件位置
```
aurora-mbti/
├── .env.local          ← 创建此文件
├── .env.local.example  ← 参考示例
└── ...
```

### 完整配置示例
```env
# AI服务选择 (openai/mock)
AI_PROVIDER=openai

# OpenAI配置
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxx
OPENAI_API_BASE=https://api.openai.com/v1
OPENAI_MODEL=gpt-3.5-turbo

# 可选：请求超时（毫秒）
AI_REQUEST_TIMEOUT=30000
```

## 测试配置

### 1. 检查配置是否生效
重启开发服务器：
```bash
npm run dev
```

### 2. 测试AI生成
1. 访问 http://localhost:3000
2. 完善个人资料
3. 选择"AI快速测试"或"AI深度测试"
4. 如果配置正确，应该能成功生成题目

### 3. 查看错误信息
如果生成失败，检查：
- 浏览器控制台（F12）
- 终端输出
- API密钥是否正确
- 网络是否能访问API

## 费用说明

### OpenAI API 费用
- GPT-3.5-turbo：约 $0.002 / 1K tokens
- 生成30道题目：约 $0.01-0.02
- 生成60道题目：约 $0.02-0.04

### 节省费用技巧
1. 使用 gpt-3.5-turbo 而非 gpt-4
2. 优先使用30题快速测试
3. 开发时使用模拟模式

## 常见问题

### Q: 提示"AI服务未配置"
A: 检查 .env.local 文件是否创建，API密钥是否正确填写

### Q: 生成速度很慢
A: 
- AI生成需要10-30秒是正常的
- 可以考虑使用国内API代理
- 检查网络连接

### Q: 生成的题目质量不好
A: 
- 尝试使用 gpt-4 模型
- 调整 lib/ai-service.ts 中的 prompt
- 确保用户资料填写完整

### Q: 如何切换回模拟模式？
A: 在 .env.local 中设置：
```env
AI_PROVIDER=mock
```

## 安全提醒

⚠️ **重要：**
- 不要将 API 密钥提交到 Git
- 不要在前端代码中暴露 API 密钥
- .env.local 文件已在 .gitignore 中

## 需要帮助？

如有问题，请检查：
1. `.env.local` 文件配置
2. `lib/ai-service.ts` 中的服务实现
3. `app/api/generate-simp-questions/route.ts` API路由

---
*提示：首次使用建议先用模拟模式测试，确认流程正常后再配置真实API。*