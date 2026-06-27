import { createBrowserRouter, Navigate } from 'react-router-dom'
import { Layout } from '@/components/Layout'
import Dashboard from '@/pages/Dashboard'
import Diagnostic from '@/pages/Diagnostic'
import Training from '@/pages/Training'
import SOP from '@/pages/SOP'
import Flywheel from '@/pages/Flywheel'
import NotFound from '@/pages/NotFound'

/**
 * 应用路由配置。
 *
 * Layout 作为父级布局，子路由通过 <Outlet /> 渲染在内容区。
 */
export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'diagnostic', element: <Diagnostic /> },
      { path: 'training', element: <Training /> },
      { path: 'sop', element: <SOP /> },
      { path: 'flywheel', element: <Flywheel /> },
      // 兼容旧路径
      { path: 'dashboard', element: <Navigate to="/" replace /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

export default router
