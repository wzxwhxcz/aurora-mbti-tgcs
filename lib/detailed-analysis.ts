// 详细分析报告生成
import { type SimpResult, type UserProfile } from './simp'

export interface DetailedAnalysis {
  // 核心分析
  summary: {
    title: string
    description: string
    severity: 'low' | 'medium' | 'high' | 'critical'
  }
  
  // 各维度详细解读
  dimensions: {
    [key: string]: {
      name: string
      score: number
      level: string
      interpretation: string
      signs: string[] // 具体表现
      risks: string[] // 潜在风险
      improvements: string[] // 改善建议
    }
  }
  
  // 个性化建议
  personalizedAdvice: {
    immediate: string[] // 立即可以做的
    shortTerm: string[] // 短期目标（1-3个月）
    longTerm: string[] // 长期目标（3-6个月）
  }
  
  // 行动指南
  actionPlan: {
    daily: string[] // 每日练习
    weekly: string[] // 每周任务
    monthly: string[] // 每月回顾
  }
  
  // 心理学知识
  psychology: {
    concepts: Array<{
      term: string
      definition: string
      relevance: string
    }>
    theories: Array<{
      name: string
      description: string
      application: string
    }>
    resources: Array<{
      type: 'book' | 'article' | 'video' | 'course'
      title: string
      author?: string
      description: string
      link?: string
    }>
  }
  
  // 警示信号
  warningSignals: {
    red: string[] // 红色警报
    yellow: string[] // 黄色警告
    green: string[] // 积极信号
  }
}

// 生成详细分析报告
export function generateDetailedAnalysis(
  result: SimpResult,
  profile?: UserProfile | null
): DetailedAnalysis {
  const { level, score } = result
  const overallScore = score.percentage
  const categoryScores = score.categoryScores
  
  // 判断严重程度
  const severity: 'low' | 'medium' | 'high' | 'critical' = overallScore >= 80 ? 'critical' : 
                   overallScore >= 60 ? 'high' :
                   overallScore >= 40 ? 'medium' : 'low'
  
  // 生成核心摘要
  const summary = {
    title: getSummaryTitle(level),
    description: getSummaryDescription(level, overallScore),
    severity
  }
  
  // 生成各维度详细分析
  const dimensions: DetailedAnalysis['dimensions'] = {}
  
  Object.entries(categoryScores).forEach(([category, categoryScore]) => {
    dimensions[category] = generateDimensionAnalysis(category, categoryScore.percentage)
  })
  
  // 生成个性化建议
  const personalizedAdvice = generatePersonalizedAdvice(result, profile)
  
  // 生成行动计划
  const actionPlan = generateActionPlan(result)
  
  // 生成心理学知识
  const psychology = generatePsychologyContent(result)
  
  // 生成警示信号
  const warningSignals = generateWarningSignals(result)
  
  return {
    summary,
    dimensions,
    personalizedAdvice,
    actionPlan,
    psychology,
    warningSignals
  }
}

// 获取摘要标题
function getSummaryTitle(level: string): string {
  const titles = {
    normal: "恭喜！您的恋爱模式健康正常",
    mild: "轻度依赖倾向，需要适当调整",
    moderate: "中度舔狗特征，建议重视改善",
    extreme: "重度依赖模式，强烈建议干预",
    ultimate: "极度不健康模式，需要专业帮助"
  }
  return titles[level as keyof typeof titles] || "测试结果分析"
}

// 获取摘要描述
function getSummaryDescription(level: string, score: number): string {
  const descriptions = {
    normal: `您的得分为${score}分，显示出健康的恋爱模式。您能够在关系中保持独立性和自我价值，同时也能够给予和接受爱。继续保持这种平衡的状态。`,
    mild: `您的得分为${score}分，存在轻度的依赖倾向。您可能在某些情况下过度迎合对方，建议增强自我意识，学会设立健康的边界。`,
    moderate: `您的得分为${score}分，显示出中度的舔狗特征。您在关系中可能失去了部分自我，建议重新审视自己的需求和价值，学会平等地对待关系。`,
    extreme: `您的得分为${score}分，表现出重度的依赖模式。您可能在关系中完全失去自我，强烈建议寻求改变，重建自尊和独立性。`,
    ultimate: `您的得分为${score}分，处于极度不健康的关系模式中。这种模式可能严重影响您的心理健康和生活质量，建议寻求专业心理咨询师的帮助。`
  }
  return descriptions[level as keyof typeof descriptions] || `您的得分为${score}分。`
}

// 生成维度分析
function generateDimensionAnalysis(category: string, score: number) {
  const dimensionData = {
    behavior: {
      name: "行为模式",
      interpretations: {
        high: "您在日常互动中表现出过度迎合和讨好的行为，经常牺牲自己的需求来满足对方。",
        medium: "您有时会过度关注对方的需求，在某些情况下忽视了自己的感受。",
        low: "您的行为模式相对健康，能够在关系中保持适度的给予和接受。"
      },
      signs: {
        high: ["频繁发送消息寻求回应", "总是第一个道歉", "过度赠送礼物", "放弃自己的计划迁就对方"],
        medium: ["偶尔会过度关注对方动态", "有时难以拒绝对方要求", "倾向于避免冲突"],
        low: ["能够合理表达需求", "保持适度的联系频率", "礼物赠送合理"]
      },
      risks: {
        high: ["失去个人空间", "经济负担过重", "形成依赖性人格", "被对方轻视"],
        medium: ["逐渐失去自我", "关系失衡", "积累负面情绪"],
        low: ["需要继续保持平衡", "避免过度倾斜"]
      },
      improvements: {
        high: ["学会延迟回复，不要秒回", "设定每日联系时间上限", "练习说'不'", "培养个人兴趣爱好"],
        medium: ["增加独处时间", "学会表达自己的需求", "设立合理的边界"],
        low: ["继续保持健康模式", "定期自我检查", "保持独立性"]
      }
    },
    mindset: {
      name: "心态观念",
      interpretations: {
        high: "您对爱情抱有不切实际的幻想，认为无条件的付出就是爱，这种观念可能导致关系失衡。",
        medium: "您的爱情观存在一些偏差，可能过度理想化爱情或对方。",
        low: "您对爱情有较为成熟的认识，理解健康关系需要双方的共同努力。"
      },
      signs: {
        high: ["认为爱就是全部付出", "觉得对方的快乐是自己的责任", "相信只要足够努力就能让对方爱上自己"],
        medium: ["有时会过度美化对方", "倾向于忽视关系中的问题", "对爱情抱有过高期待"],
        low: ["理解爱情需要相互尊重", "能够客观看待关系", "接受不完美"]
      },
      risks: {
        high: ["陷入单方面付出", "忽视关系中的红旗", "形成错误的爱情模式"],
        medium: ["可能错过真正合适的人", "难以建立平等关系"],
        low: ["需要保持理性", "避免过度浪漫化"]
      },
      improvements: {
        high: ["阅读健康关系相关书籍", "观察身边的健康伴侣关系", "挑战不合理的信念"],
        medium: ["学习关系心理学", "与朋友讨论健康的爱情观", "保持理性思考"],
        low: ["继续学习成长", "分享经验帮助他人", "保持开放心态"]
      }
    },
    emotion: {
      name: "情绪依赖",
      interpretations: {
        high: "您的情绪严重依赖于对方的态度和行为，缺乏情绪独立性，这会让您在关系中处于被动地位。",
        medium: "您的情绪在一定程度上受对方影响较大，需要增强情绪管理能力。",
        low: "您有较好的情绪独立性，能够管理自己的情绪，不过度依赖他人。"
      },
      signs: {
        high: ["对方不回消息就焦虑", "情绪完全取决于对方态度", "无法独处", "经常需要对方的肯定"],
        medium: ["有时会因对方而情绪波动", "需要较多的情感支持", "独处时偶尔感到空虚"],
        low: ["能够自我调节情绪", "享受独处时光", "情绪相对稳定"]
      },
      risks: {
        high: ["发展成焦虑症", "失去情绪控制能力", "形成病态依赖", "影响日常生活"],
        medium: ["情绪不稳定", "影响工作学习", "增加关系压力"],
        low: ["需要保持情绪独立", "避免过度依赖"]
      },
      improvements: {
        high: ["学习正念冥想", "建立情绪日记", "寻求心理咨询", "培养独处能力"],
        medium: ["练习情绪觉察", "发展支持网络", "学习自我安抚技巧"],
        low: ["继续保持情绪独立", "帮助他人提升情绪管理", "深化自我认识"]
      }
    },
    boundary: {
      name: "个人边界",
      interpretations: {
        high: "您的个人边界非常模糊，经常允许他人侵犯您的底线，这会导致您在关系中受到伤害。",
        medium: "您的边界意识较弱，有时难以坚持自己的原则和底线。",
        low: "您有较清晰的个人边界，能够在关系中保护自己的权益。"
      },
      signs: {
        high: ["无法拒绝不合理要求", "经常牺牲自己的原则", "允许他人不尊重自己", "没有个人空间"],
        medium: ["偶尔难以说不", "有时会违背自己的意愿", "边界时紧时松"],
        low: ["能够坚持原则", "懂得拒绝", "保持个人空间"]
      },
      risks: {
        high: ["被他人利用", "失去自尊", "形成受害者心态", "吸引有害关系"],
        medium: ["逐渐失去原则", "积累怨气", "关系失衡"],
        low: ["需要继续坚持", "避免边界过于僵硬"]
      },
      improvements: {
        high: ["列出不可协商的底线", "练习坚定地说不", "学习自信沟通", "寻求支持"],
        medium: ["明确个人边界", "练习边界设定", "学会优先考虑自己"],
        low: ["保持边界弹性", "继续自我保护", "帮助他人建立边界"]
      }
    },
    self_worth: {
      name: "自我价值",
      interpretations: {
        high: "您的自我价值感极低，认为自己不值得被爱，这是形成不健康关系模式的根源。",
        medium: "您的自我价值感不够稳定，有时会怀疑自己的价值。",
        low: "您有健康的自我价值感，相信自己值得被爱和尊重。"
      },
      signs: {
        high: ["觉得配不上对方", "认为自己不值得被爱", "需要他人认可才有价值", "自我贬低"],
        medium: ["有时缺乏自信", "偶尔自我怀疑", "过度在意他人评价"],
        low: ["自信且自爱", "内在价值稳定", "不依赖外界认可"]
      },
      risks: {
        high: ["吸引不健康关系", "被他人轻视", "陷入自我否定循环", "错失机会"],
        medium: ["自信心波动", "影响关系质量", "限制个人发展"],
        low: ["需要保持自信", "避免自负"]
      },
      improvements: {
        high: ["列出自己的优点", "记录每日成就", "接受心理治疗", "自我肯定练习"],
        medium: ["培养自我欣赏", "设定并达成小目标", "减少社交比较"],
        low: ["继续自我成长", "分享自信心", "成为他人榜样"]
      }
    }
  }
  
  const level = score >= 80 ? 'high' : score >= 40 ? 'medium' : 'low'
  const data = dimensionData[category as keyof typeof dimensionData] || dimensionData.behavior
  
  return {
    name: data.name,
    score,
    level: level === 'high' ? '高风险' : level === 'medium' ? '中等' : '健康',
    interpretation: data.interpretations[level],
    signs: data.signs[level],
    risks: data.risks[level],
    improvements: data.improvements[level]
  }
}

// 生成个性化建议
function generatePersonalizedAdvice(result: SimpResult, profile?: UserProfile | null) {
  const { level, score } = result
  const categoryScores = score.categoryScores
  const age = profile?.age || 25
  const gender = profile?.gender || 'other'
  const relationship = profile?.relationship || 'single'
  
  // 找出最需要改善的维度
  const worstDimension = Object.entries(categoryScores).reduce((a, b) => 
    a[1].percentage > b[1].percentage ? a : b
  )[0]
  
  const immediate: string[] = []
  const shortTerm: string[] = []
  const longTerm: string[] = []
  
  // 立即行动
  if (level === 'ultimate' || level === 'extreme') {
    immediate.push("今天就开始记录自己的情绪和想法")
    immediate.push("设定每天至少2小时的个人时间")
    immediate.push("暂停主动联系对方24小时，观察自己的感受")
    immediate.push("找一个信任的朋友倾诉")
  } else if (level === 'moderate') {
    immediate.push("每天写下3件让自己开心的事（与对方无关）")
    immediate.push("恢复一项被搁置的个人爱好")
    immediate.push("练习每天至少拒绝一个小要求")
  } else {
    immediate.push("继续保持独立的生活")
    immediate.push("定期进行自我反思")
    immediate.push("帮助身边需要帮助的朋友")
  }
  
  // 短期目标（1-3个月）
  if (worstDimension === 'behavior') {
    shortTerm.push("建立健康的沟通模式，不再秒回消息")
    shortTerm.push("减少主动联系的频率到每周3-4次")
  } else if (worstDimension === 'emotion') {
    shortTerm.push("学习情绪管理技巧，如深呼吸、正念")
    shortTerm.push("建立情绪支持网络，不只依赖一个人")
  } else if (worstDimension === 'boundary') {
    shortTerm.push("明确列出自己的底线并坚守")
    shortTerm.push("学习自信沟通技巧")
  }
  
  // 根据年龄调整建议
  if (age < 25) {
    shortTerm.push("多参加社交活动，扩大朋友圈")
    shortTerm.push("专注于学业或事业发展")
  } else if (age >= 25 && age < 35) {
    shortTerm.push("明确自己的人生目标和关系期待")
    shortTerm.push("考虑参加个人成长课程")
  } else {
    shortTerm.push("重新评估自己的关系需求")
    shortTerm.push("寻求专业的关系咨询")
  }
  
  // 长期目标（3-6个月）
  longTerm.push("建立稳定的自我价值感，不依赖他人认可")
  longTerm.push("发展健康的依恋模式")
  longTerm.push("学会在关系中保持独立性和亲密性的平衡")
  
  if (relationship === 'single') {
    longTerm.push("在进入下一段关系前，先建立健康的自我")
  } else if (relationship === 'dating') {
    longTerm.push("与伴侣开诚布公地讨论关系期待")
    longTerm.push("共同成长，而不是单方面改变")
  }
  
  return { immediate, shortTerm, longTerm }
}

// 生成行动计划
function generateActionPlan(result: SimpResult) {
  const { level } = result
  
  const daily: string[] = []
  const weekly: string[] = []
  const monthly: string[] = []
  
  // 每日练习
  daily.push("早晨5分钟自我肯定练习")
  daily.push("记录3件与关系无关的个人成就")
  daily.push("睡前10分钟冥想或深呼吸")
  
  if (level === 'ultimate' || level === 'extreme') {
    daily.push("限制查看对方社交媒体不超过2次")
    daily.push("至少1小时完全属于自己的时间")
  }
  
  // 每周任务
  weekly.push("与朋友进行一次深度交流")
  weekly.push("完成一项个人目标或爱好活动")
  weekly.push("回顾本周的进步和挑战")
  
  if (level !== 'normal') {
    weekly.push("阅读一章关于健康关系的书籍")
    weekly.push("参加一次社交活动或兴趣小组")
  }
  
  // 每月回顾
  monthly.push("评估关系中的进步和变化")
  monthly.push("调整个人成长计划")
  monthly.push("庆祝自己的成长和进步")
  monthly.push("重新进行测试，对比结果")
  
  return { daily, weekly, monthly }
}

// 生成心理学知识
function generatePsychologyContent(result: SimpResult) {
  const concepts = [
    {
      term: "依恋理论",
      definition: "描述人们在亲密关系中形成的情感联结模式",
      relevance: "了解自己的依恋类型有助于理解当前的关系模式"
    },
    {
      term: "自我分化",
      definition: "在保持亲密关系的同时维持个人独立性的能力",
      relevance: "提高自我分化水平是改善关系质量的关键"
    },
    {
      term: "情绪调节",
      definition: "管理和调节自己情绪反应的能力",
      relevance: "良好的情绪调节能力有助于维持健康的关系"
    },
    {
      term: "认知扭曲",
      definition: "不合理的思维模式，导致对现实的错误解读",
      relevance: "识别并纠正认知扭曲可以改善关系中的行为模式"
    }
  ]
  
  const theories = [
    {
      name: "三角理论",
      description: "斯腾伯格提出爱情由亲密、激情和承诺三要素组成",
      application: "平衡这三要素有助于建立健康持久的关系"
    },
    {
      name: "相互依赖理论",
      description: "健康关系中双方既保持独立又相互支持",
      application: "学会在独立和依赖之间找到平衡点"
    }
  ]
  
  const resources = [
    {
      type: 'book' as const,
      title: "《依恋：为什么我们的人际关系是这样的》",
      author: "阿米尔·莱文",
      description: "深入了解依恋理论及其在成人关系中的应用"
    },
    {
      type: 'book' as const,
      title: "《非暴力沟通》",
      author: "马歇尔·卢森堡",
      description: "学习如何在关系中进行有效和富有同理心的沟通"
    },
    {
      type: 'article' as const,
      title: "健康关系的七个特征",
      description: "了解什么样的关系模式是健康和可持续的"
    },
    {
      type: 'course' as const,
      title: "情绪管理与自我成长",
      description: "系统学习情绪管理技巧，提升自我认知"
    }
  ]
  
  return { concepts, theories, resources }
}

// 生成警示信号
function generateWarningSignals(result: SimpResult) {
  const { level, score } = result
  const categoryScores = score.categoryScores
  
  const red: string[] = []
  const yellow: string[] = []
  const green: string[] = []
  
  // 红色警报
  if (level === 'ultimate' || level === 'extreme') {
    red.push("完全失去自我，生活围绕对方转")
    red.push("允许对方不尊重甚至伤害自己")
    red.push("出现抑郁或焦虑症状")
    red.push("朋友和家人表达担忧")
  }
  
  if (categoryScores.self_worth.percentage > 80) {
    red.push("认为自己完全不值得被爱")
  }
  
  if (categoryScores.boundary.percentage > 80) {
    red.push("没有任何个人边界")
  }
  
  // 黄色警告
  if (level === 'moderate' || level === 'mild') {
    yellow.push("开始忽视自己的需求")
    yellow.push("情绪起伏较大")
    yellow.push("难以拒绝对方要求")
  }
  
  if (categoryScores.emotion.percentage > 60) {
    yellow.push("情绪过度依赖对方")
  }
  
  if (categoryScores.behavior.percentage > 60) {
    yellow.push("行为模式开始失衡")
  }
  
  // 绿色信号（积极的）
  if (level === 'normal' || level === 'mild') {
    green.push("能够保持个人兴趣爱好")
    green.push("有独立的朋友圈")
    green.push("能够表达自己的需求")
  }
  
  if (categoryScores.self_worth.percentage < 40) {
    green.push("有健康的自我价值感")
  }
  
  if (categoryScores.boundary.percentage < 40) {
    green.push("能够设立和维护边界")
  }
  
  // 总是添加一些积极信号以鼓励
  green.push("愿意进行测试和自我反思")
  green.push("有改变的意愿和动力")
  
  return { red, yellow, green }
}