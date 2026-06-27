import { RouterProvider } from 'react-router-dom'
import { router } from './router'

/**
 * 应用根组件。
 * 路由由 RouterProvider 注入，Layout 在路由配置中作为父级布局。
 */
export default function App() {
  return <RouterProvider router={router} />
}
