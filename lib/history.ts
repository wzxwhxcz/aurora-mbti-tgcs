// 测试历史记录管理
import { type SimpResult } from './simp'

export interface TestHistory {
  id: string
  date: string
  timestamp: number
  result: SimpResult
  completionTime: number // 完成测试所用时间（秒）
  questionsCount: number
  testMode: 'standard' | 'ai30' | 'ai60'
}

export interface HistoryStats {
  totalTests: number
  firstTestDate: string
  lastTestDate: string
  averageScore: number
  trend: 'improving' | 'stable' | 'declining'
  bestCategory: string
  worstCategory: string
}

const HISTORY_KEY = 'simp_test_history_v1'
const MAX_HISTORY_ITEMS = 50 // 最多保存50条记录

// 获取所有历史记录
export function getTestHistory(): TestHistory[] {
  if (typeof window === 'undefined') return []
  
  try {
    const saved = localStorage.getItem(HISTORY_KEY)
    if (saved) {
      const history = JSON.parse(saved) as TestHistory[]
      // 按时间倒序排序
      return history.sort((a, b) => b.timestamp - a.timestamp)
    }
  } catch (error) {
    console.error('获取历史记录失败:', error)
  }
  
  return []
}

// 保存测试结果到历史
export function saveTestResult(
  result: SimpResult, 
  completionTime: number,
  questionsCount: number,
  testMode: 'standard' | 'ai30' | 'ai60' = 'standard'
): string {
  if (typeof window === 'undefined') return ''
  
  const history = getTestHistory()
  const now = new Date()
  
  const newRecord: TestHistory = {
    id: `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    date: now.toISOString(),
    timestamp: now.getTime(),
    result,
    completionTime,
    questionsCount,
    testMode
  }
  
  // 添加新记录到开头
  history.unshift(newRecord)
  
  // 限制历史记录数量
  if (history.length > MAX_HISTORY_ITEMS) {
    history.splice(MAX_HISTORY_ITEMS)
  }
  
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
  } catch (error) {
    console.error('保存历史记录失败:', error)
  }
  
  return newRecord.id
}

// 删除单条历史记录
export function deleteTestHistory(id: string): boolean {
  if (typeof window === 'undefined') return false
  
  try {
    const history = getTestHistory()
    const filtered = history.filter(item => item.id !== id)
    
    if (filtered.length < history.length) {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(filtered))
      return true
    }
  } catch (error) {
    console.error('删除历史记录失败:', error)
  }
  
  return false
}

// 清空所有历史记录
export function clearAllHistory(): boolean {
  if (typeof window === 'undefined') return false
  
  try {
    localStorage.removeItem(HISTORY_KEY)
    return true
  } catch (error) {
    console.error('清空历史记录失败:', error)
  }
  
  return false
}

// 获取历史统计信息
export function getHistoryStats(): HistoryStats | null {
  const history = getTestHistory()
  
  if (history.length === 0) return null
  
  // 计算平均分
  const scores = history.map(h => ((h.result as any)?.score?.percentage ?? 0))
  const averageScore = scores.reduce((a, b) => a + b, 0) / scores.length
  
  // 判断趋势（比较最近5次和之前5次的平均分）
  let trend: 'improving' | 'stable' | 'declining' = 'stable'
  if (history.length >= 3) {
    const recentCount = Math.min(3, Math.floor(history.length / 2))
    const recentScores = scores.slice(0, recentCount)
    const olderScores = scores.slice(recentCount, recentCount * 2)
    
    const recentAvg = recentScores.reduce((a, b) => a + b, 0) / recentScores.length
    const olderAvg = olderScores.reduce((a, b) => a + b, 0) / olderScores.length
    
    if (recentAvg < olderAvg - 5) {
      trend = 'improving' // 分数降低表示改善
    } else if (recentAvg > olderAvg + 5) {
      trend = 'declining'
    }
  }
  
  // 找出最好和最差的维度
  const categoryScores: Record<string, number[]> = {}
  history.forEach(h => {
    Object.entries((h.result as any)?.score?.categoryScores || {}).forEach(([cat, score]) => {
      if (!categoryScores[cat]) categoryScores[cat] = []
      categoryScores[cat].push(((score as any)?.percentage ?? (typeof score === "number" ? score : 0)))
    })
  })
  
  const categoryAverages = Object.entries(categoryScores).map(([cat, scores]) => ({
    category: cat,
    average: scores.reduce((a, b) => a + b, 0) / scores.length
  }))
  
  categoryAverages.sort((a, b) => a.average - b.average)
  const bestCategory = categoryAverages[0]?.category || 'behavior'
  const worstCategory = categoryAverages[categoryAverages.length - 1]?.category || 'self_worth'
  
  return {
    totalTests: history.length,
    firstTestDate: history[history.length - 1]?.date || '',
    lastTestDate: history[0]?.date || '',
    averageScore,
    trend,
    bestCategory,
    worstCategory
  }
}

// 获取某个维度的历史数据（用于图表）
export function getCategoryTrend(category: string, limit: number = 10): {
  dates: string[]
  scores: number[]
} {
  const history = getTestHistory().slice(0, limit).reverse()
  
  return {
    dates: history.map(h => new Date(h.date).toLocaleDateString('zh-CN')),
    scores: history.map(h => ((((h.result as any)?.score?.categoryScores as any)?.[category]?.percentage) ?? 0))
  }
}

// 获取总分趋势（用于图表）
export function getOverallTrend(limit: number = 10): {
  dates: string[]
  scores: number[]
  levels: string[]
} {
  const history = getTestHistory().slice(0, limit).reverse()
  
  return {
    dates: history.map(h => new Date(h.date).toLocaleDateString('zh-CN')),
    scores: history.map(h => ((h.result as any)?.score?.percentage ?? 0)),
    levels: history.map(h => h.result.level)
  }
}