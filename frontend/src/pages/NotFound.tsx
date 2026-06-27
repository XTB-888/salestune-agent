import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'

/** 404 页面 */
export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/15 text-accent ring-1 ring-accent/30">
        <Compass size={30} />
      </div>
      <div className="mt-6 text-5xl font-bold text-ink">404</div>
      <p className="mt-2 text-muted">页面不存在或已被移除</p>
      <Link to="/" className="btn-primary mt-6">
        返回总览
      </Link>
    </div>
  )
}
