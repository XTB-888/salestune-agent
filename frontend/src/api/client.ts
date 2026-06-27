import axios, { AxiosInstance, AxiosRequestConfig } from 'axios'

/**
 * 后端 API 基础地址。
 * 优先从环境变量读取，默认指向本地 FastAPI 服务。
 */
export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

/** 是否启用 mock 兜底（请求失败时使用本地模拟数据） */
export const MOCK_FALLBACK = true

/** axios 实例 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截：可在此注入鉴权 token
apiClient.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error),
)

// 响应拦截：统一提取 data 与错误处理
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    // 统一打印错误，便于联调
    const status = error?.response?.status
    const detail = error?.response?.data?.detail || error?.message
    console.warn(`[API] 请求失败 ${status ?? 'unknown'}: ${detail}`)
    return Promise.reject(error)
  },
)

/**
 * 带兜底的安全请求封装。
 *
 * 后端为 mock 数据，前端在请求失败时使用本地 mock 数据展示，
 * 保证控制台始终可用。
 *
 * @param config    axios 请求配置
 * @param mockData  失败时返回的本地兜底数据（或返回数据的函数）
 * @returns 请求结果或兜底数据
 */
export async function requestWithFallback<T>(
  config: AxiosRequestConfig,
  mockData: T | (() => T | Promise<T>),
): Promise<T> {
  try {
    const data = await apiClient.request<T, T>(config)
    return data
  } catch {
    if (!MOCK_FALLBACK) throw new Error('请求失败且未启用 mock 兜底')
    console.info('[API] 启用本地 mock 兜底数据展示')
    return typeof mockData === 'function' ? await (mockData as () => T | Promise<T>)() : mockData
  }
}

export default apiClient
