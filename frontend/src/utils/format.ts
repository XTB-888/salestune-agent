/**
 * 通用格式化工具函数。
 */

/** 千分位格式化数字 */
export function formatNumber(value: number): string {
  return value.toLocaleString('zh-CN')
}

/** 百分比格式化（0.65 -> 65%） */
export function formatPercent(value: number, digits = 0): string {
  return `${(value * 100).toFixed(digits)}%`
}

/** 保留指定小数位 */
export function formatFixed(value: number, digits = 1): string {
  return value.toFixed(digits)
}

/** 趋势箭头：正数返回 ↑，负数返回 ↓ */
export function trendArrow(value: number): '↑' | '↓' | '·' {
  if (value > 0) return '↑'
  if (value < 0) return '↓'
  return '·'
}

/** 优先级中文映射 */
export function priorityLabel(priority: string): string {
  const map: Record<string, string> = {
    high: '高',
    medium: '中',
    low: '低',
  }
  return map[priority] ?? priority
}

/** 优先级对应颜色类名 */
export function priorityClass(priority: string): string {
  switch (priority) {
    case 'high':
      return 'text-red-400 border-red-500/40 bg-red-500/10'
    case 'medium':
      return 'text-accent2 border-accent2/40 bg-accent2/10'
    case 'low':
      return 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10'
    default:
      return 'text-muted border-rule bg-bg'
  }
}

/** 难度中文映射 */
export function difficultyLabel(difficulty: string): string {
  const map: Record<string, string> = {
    hard: '困难',
    medium: '中等',
    easy: '简单',
  }
  return map[difficulty] ?? difficulty
}

/** 截断长文本 */
export function truncate(text: string, max = 40): string {
  if (text.length <= max) return text
  return `${text.slice(0, max)}…`
}
