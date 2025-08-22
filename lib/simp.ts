export type SimpLevel = "ultimate" | "extreme" | "moderate" | "mild" | "normal"
export type Likert = 1 | 2 | 3 | 4 | 5

export type UserProfile = {
  name: string
  age: number
  gender: "male" | "female" | "other" | ""
  occupation: string
  relationship: "single" | "dating" | "married" | "other" | ""
  interests: string
  experienceLevel: "none" | "little" | "some" | "experienced" | ""
  selfAwareness: "low" | "medium" | "high" | ""
}

export type QuestionCategory = "behavior" | "mindset" | "emotion" | "boundary" | "self_worth"

export type Question = {
  id: string
  text: string
  category: QuestionCategory
  weight?: number // 题目权重，某些行为更能体现舔狗特征
}

export const QUESTIONS: Question[] = [
  // 行为类题目 (behavior)
  { id: "q1", text: "即使对方不回消息，我也会继续发送关心问候。", category: "behavior", weight: 1.2 },
  { id: "q2", text: "我经常主动为对方买礼物，即使对方没有要求。", category: "behavior", weight: 1.1 },
  { id: "q3", text: "对方的任何要求我都会尽力满足。", category: "behavior", weight: 1.3 },
  { id: "q4", text: "我会放弃自己的计划来配合对方的时间。", category: "behavior", weight: 1.2 },
  { id: "q5", text: "我常常秒回对方的消息，但对方很少秒回我。", category: "behavior", weight: 1.2 },
  { id: "q6", text: "我会为对方做很多事情，即使得不到回应。", category: "behavior", weight: 1.3 },
  { id: "q7", text: "看到对方和异性互动，我会感到焦虑但不敢表达。", category: "behavior", weight: 1.1 },
  { id: "q8", text: "我会主动承担所有约会的费用。", category: "behavior", weight: 1.0 },
  { id: "q9", text: "对方生气时，我总是第一个道歉，即使不是我的错。", category: "behavior", weight: 1.3 },
  { id: "q10", text: "我会频繁查看对方的社交媒体动态。", category: "behavior", weight: 1.0 },
  
  // 心态类题目 (mindset)
  { id: "q11", text: "我觉得只要对对方足够好，终究会感动对方。", category: "mindset", weight: 1.4 },
  { id: "q12", text: "我认为在感情中付出越多越好。", category: "mindset", weight: 1.2 },
  { id: "q13", text: "我觉得对方的快乐比我的快乐更重要。", category: "mindset", weight: 1.3 },
  { id: "q14", text: "我相信真爱就是无条件的付出。", category: "mindset", weight: 1.2 },
  { id: "q15", text: "我认为对方的所有缺点都可以接受。", category: "mindset", weight: 1.1 },
  { id: "q16", text: "我觉得被需要比被爱更重要。", category: "mindset", weight: 1.3 },
  { id: "q17", text: "我认为感情中不应该计较得失。", category: "mindset", weight: 1.1 },
  { id: "q18", text: "我觉得对方选择我是我的幸运。", category: "mindset", weight: 1.3 },
  { id: "q19", text: "我认为为爱牺牲是浪漫的。", category: "mindset", weight: 1.2 },
  { id: "q20", text: "我觉得对方的任何行为都有合理的解释。", category: "mindset", weight: 1.2 },
  
  // 情绪类题目 (emotion)
  { id: "q21", text: "对方的情绪变化会严重影响我的心情。", category: "emotion", weight: 1.2 },
  { id: "q22", text: "没有收到对方的回应会让我焦虑不安。", category: "emotion", weight: 1.1 },
  { id: "q23", text: "我害怕失去对方，即使关系并不健康。", category: "emotion", weight: 1.4 },
  { id: "q24", text: "对方的认可对我来说极其重要。", category: "emotion", weight: 1.2 },
  { id: "q25", text: "我经常担心自己不够好配不上对方。", category: "emotion", weight: 1.3 },
  { id: "q26", text: "看到对方开心，即使与我无关，我也会很满足。", category: "emotion", weight: 1.1 },
  { id: "q27", text: "我会因为对方的冷淡而自我怀疑。", category: "emotion", weight: 1.2 },
  { id: "q28", text: "我的情绪完全依赖于对方的态度。", category: "emotion", weight: 1.4 },
  { id: "q29", text: "即使被伤害，我也舍不得离开。", category: "emotion", weight: 1.4 },
  { id: "q30", text: "我经常感到在这段关系中很卑微。", category: "emotion", weight: 1.3 },
  
  // 边界类题目 (boundary)
  { id: "q31", text: "我很难对对方说'不'。", category: "boundary", weight: 1.3 },
  { id: "q32", text: "我会容忍对方的无理要求。", category: "boundary", weight: 1.3 },
  { id: "q33", text: "我允许对方侵犯我的个人空间和时间。", category: "boundary", weight: 1.2 },
  { id: "q34", text: "我不敢表达自己的真实需求。", category: "boundary", weight: 1.2 },
  { id: "q35", text: "我会为对方改变自己的原则和底线。", category: "boundary", weight: 1.4 },
  { id: "q36", text: "即使不舒服，我也会迎合对方的喜好。", category: "boundary", weight: 1.2 },
  { id: "q37", text: "我很少坚持自己的立场。", category: "boundary", weight: 1.1 },
  { id: "q38", text: "我会忽视自己的感受来避免冲突。", category: "boundary", weight: 1.2 },
  { id: "q39", text: "对方的朋友和家人的意见比我的更重要。", category: "boundary", weight: 1.1 },
  { id: "q40", text: "我会接受不平等的关系条件。", category: "boundary", weight: 1.4 },
  
  // 自我价值类题目 (self_worth)
  { id: "q41", text: "我觉得自己不值得被更好地对待。", category: "self_worth", weight: 1.4 },
  { id: "q42", text: "我的价值取决于对方对我的评价。", category: "self_worth", weight: 1.3 },
  { id: "q43", text: "没有这段关系，我会觉得人生没有意义。", category: "self_worth", weight: 1.4 },
  { id: "q44", text: "我觉得自己很幸运能和对方在一起。", category: "self_worth", weight: 1.2 },
  { id: "q45", text: "我认为自己的需求不如对方的重要。", category: "self_worth", weight: 1.3 },
  { id: "q46", text: "我经常贬低自己来博取对方的同情。", category: "self_worth", weight: 1.2 },
  { id: "q47", text: "我觉得只有通过付出才能获得爱。", category: "self_worth", weight: 1.3 },
  { id: "q48", text: "我不相信自己值得被无条件地爱。", category: "self_worth", weight: 1.4 },
  { id: "q49", text: "我把对方的成功当作自己的成就。", category: "self_worth", weight: 1.1 },
  { id: "q50", text: "失去这段关系会让我觉得自己是失败者。", category: "self_worth", weight: 1.3 },
]

export type Answers = Record<string, Likert>

export type SimpScore = {
  totalScore: number
  maxPossibleScore: number
  level: SimpLevel
  percentage: number
  categoryScores: Record<QuestionCategory, {
    score: number
    maxScore: number
    percentage: number
  }>
}

export type SimpResult = {
  score: SimpScore
  level: SimpLevel
  analysis: {
    mainIssues: string[]
    suggestions: string[]
    strengths: string[]
  }
}

// 计算舔狗分数
export function calculateSimpScore(answers: Answers): SimpScore {
  let totalScore = 0
  let maxPossibleScore = 0
  
  const categoryScores: Record<QuestionCategory, { score: number; maxScore: number; percentage: number }> = {
    behavior: { score: 0, maxScore: 0, percentage: 0 },
    mindset: { score: 0, maxScore: 0, percentage: 0 },
    emotion: { score: 0, maxScore: 0, percentage: 0 },
    boundary: { score: 0, maxScore: 0, percentage: 0 },
    self_worth: { score: 0, maxScore: 0, percentage: 0 },
  }
  
  for (const question of QUESTIONS) {
    const answer = answers[question.id]
    if (answer) {
      const weight = question.weight || 1.0
      const score = answer * weight
      
      totalScore += score
      categoryScores[question.category].score += score
      
      const maxScore = 5 * weight
      maxPossibleScore += maxScore
      categoryScores[question.category].maxScore += maxScore
    }
  }
  
  // 计算各类别百分比
  for (const category in categoryScores) {
    const cat = category as QuestionCategory
    if (categoryScores[cat].maxScore > 0) {
      categoryScores[cat].percentage = Math.round(
        (categoryScores[cat].score / categoryScores[cat].maxScore) * 100
      )
    }
  }
  
  const percentage = Math.round((totalScore / maxPossibleScore) * 100)
  
  // 确定舔狗等级
  let level: SimpLevel
  if (percentage >= 80) {
    level = "ultimate"
  } else if (percentage >= 65) {
    level = "extreme"
  } else if (percentage >= 50) {
    level = "moderate"
  } else if (percentage >= 35) {
    level = "mild"
  } else {
    level = "normal"
  }
  
  return {
    totalScore,
    maxPossibleScore,
    level,
    percentage,
    categoryScores,
  }
}

// 生成详细分析
export function generateAnalysis(score: SimpScore): SimpResult["analysis"] {
  const mainIssues: string[] = []
  const suggestions: string[] = []
  const strengths: string[] = []
  
  // 根据得分等级生成分析
  if (score.level === "ultimate") {
    mainIssues.push(
      "极度缺乏自我价值感和独立性",
      "完全失去了关系中的平等地位",
      "严重的情感依赖和边界缺失"
    )
    suggestions.push(
      "强烈建议寻求专业心理咨询师的帮助",
      "需要重新建立自我认知和价值体系",
      "学习设立健康的个人边界",
      "考虑暂时脱离当前的不健康关系"
    )
  } else if (score.level === "extreme") {
    mainIssues.push(
      "过度付出而忽视自身需求",
      "缺乏健康的关系边界",
      "自我价值感严重依赖他人认可"
    )
    suggestions.push(
      "学习表达自己的需求和感受",
      "建立独立的兴趣爱好和社交圈",
      "练习说'不'并坚持自己的底线",
      "考虑阅读关于健康关系的书籍"
    )
  } else if (score.level === "moderate") {
    mainIssues.push(
      "倾向于在关系中过度妥协",
      "有时会忽视自己的感受",
      "需要更好地平衡付出与接受"
    )
    suggestions.push(
      "提高自我觉察，识别不平等的关系模式",
      "培养自信，相信自己值得被平等对待",
      "学习健康的沟通技巧"
    )
    strengths.push(
      "有改变的意识和潜力",
      "还保留一定的自我意识"
    )
  } else if (score.level === "mild") {
    mainIssues.push(
      "偶尔会过度迎合他人",
      "在某些情况下边界不够清晰"
    )
    suggestions.push(
      "继续保持自我意识",
      "在关系中保持平等和相互尊重",
      "定期反思关系的健康程度"
    )
    strengths.push(
      "整体保持较好的自我价值感",
      "能够维护基本的个人边界",
      "有健康的关系观念"
    )
  } else {
    strengths.push(
      "拥有健康的自我价值感",
      "能够在关系中保持独立性",
      "懂得平等和相互尊重的重要性",
      "有清晰的个人边界"
    )
    suggestions.push(
      "继续保持健康的关系模式",
      "可以帮助身边的朋友识别不健康的关系"
    )
  }
  
  // 根据类别得分添加具体建议
  const categories = score.categoryScores
  
  if (categories.self_worth.percentage > 70) {
    mainIssues.push("自我价值感严重不足")
    suggestions.push("建议通过自我肯定练习重建自信")
  }
  
  if (categories.boundary.percentage > 70) {
    mainIssues.push("个人边界严重缺失")
    suggestions.push("学习如何设立和维护健康的边界")
  }
  
  if (categories.emotion.percentage > 70) {
    mainIssues.push("情绪过度依赖他人")
    suggestions.push("培养情绪独立性，学习自我调节")
  }
  
  return {
    mainIssues,
    suggestions,
    strengths,
  }
}

// 获取等级信息
export const LEVEL_INFO: Record<SimpLevel, {
  name: string
  title: string
  description: string
  color: string
  gradient: string
  emoji: string
}> = {
  ultimate: {
    name: "终极舔狗",
    title: "爱的供养者",
    description: "你在关系中完全失去了自我，将对方视为生活的全部意义。这种程度的付出已经严重影响到你的身心健康。",
    color: "red",
    gradient: "from-red-600 to-red-800",
    emoji: "🥺"
  },
  extreme: {
    name: "重度舔狗",
    title: "无私奉献者",
    description: "你在关系中严重失衡，过度付出而忽视自己的需求。你需要重新审视这段关系的健康程度。",
    color: "orange",
    gradient: "from-orange-500 to-red-600",
    emoji: "😔"
  },
  moderate: {
    name: "中度舔狗",
    title: "讨好型人格",
    description: "你有明显的讨好倾向，经常为了维护关系而委屈自己。学会爱自己和被爱同样重要。",
    color: "yellow",
    gradient: "from-yellow-500 to-orange-500",
    emoji: "😟"
  },
  mild: {
    name: "轻度舔狗",
    title: "偶尔妥协者",
    description: "你偶尔会过度迁就对方，但整体保持着相对健康的关系模式。继续保持自我意识很重要。",
    color: "blue",
    gradient: "from-blue-500 to-green-500",
    emoji: "🤔"
  },
  normal: {
    name: "正常恋爱",
    title: "平等伴侣",
    description: "恭喜！你拥有健康的恋爱观，懂得在关系中保持平等和相互尊重。这是理想的关系状态。",
    color: "green",
    gradient: "from-green-500 to-emerald-600",
    emoji: "😊"
  }
}

// 主计算函数
export function computeSimpTest(answers: Answers): SimpResult {
  const score = calculateSimpScore(answers)
  const analysis = generateAnalysis(score)
  
  return {
    score,
    level: score.level,
    analysis,
  }
}

// 根据用户资料调整问题权重
export function adjustQuestionWeight(question: Question, profile?: UserProfile | null): number {
  if (!profile) return question.weight || 1.0
  
  let weight = question.weight || 1.0
  
  // 根据关系状态调整权重
  if (profile.relationship === "single" && question.category === "behavior") {
    weight *= 0.9 // 单身者的行为类题目权重略低
  } else if (profile.relationship === "dating" && question.category === "emotion") {
    weight *= 1.1 // 恋爱中的人情绪类题目权重略高
  }
  
  // 根据自我意识水平调整
  if (profile.selfAwareness === "high" && question.category === "self_worth") {
    weight *= 0.95 // 自我意识高的人可能已经有所改善
  } else if (profile.selfAwareness === "low") {
    weight *= 1.05 // 自我意识低的人问题可能更严重
  }
  
  // 根据经验水平调整
  if (profile.experienceLevel === "none" && question.category === "boundary") {
    weight *= 1.1 // 缺乏经验的人边界问题可能更多
  }
  
  return Math.max(0.5, Math.min(2.0, weight))
}

// 生成个性化建议
export function generatePersonalizedSuggestions(
  result: SimpResult,
  profile?: UserProfile | null
): string[] {
  const suggestions = [...result.analysis.suggestions]
  
  if (!profile) return suggestions
  
  // 根据年龄添加建议
  if (profile.age < 25) {
    suggestions.push("年轻的你还有很多时间成长，不要急于在一段关系中失去自我")
  } else if (profile.age > 35) {
    suggestions.push("成熟的年龄应该带来成熟的爱情观，相信自己值得更好的对待")
  }
  
  // 根据关系状态添加建议
  if (profile.relationship === "single") {
    suggestions.push("单身是认识自我的好时机，建立自信后再开始下一段关系")
  } else if (profile.relationship === "dating") {
    suggestions.push("及时审视当前关系的健康程度，必要时寻求改变")
  }
  
  // 根据自我意识添加建议
  if (profile.selfAwareness === "low") {
    suggestions.push("提高自我觉察是改变的第一步，试着每天记录自己的感受")
  }
  
  return suggestions
}