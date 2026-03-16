import { ReactNode } from 'react'
import './PageHeader.css'

interface Props {
  title: string
  subtitle?: string
  action?: ReactNode
  gradient?: string
}

export default function PageHeader({ title, subtitle, action, gradient }: Props) {
  return (
    <header className="page-header">
      <div className="page-header-left">
        <h1 className="page-header-title" style={gradient ? {
          background: gradient,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        } : undefined}>
          {title}
        </h1>
        {subtitle && <p className="page-header-sub">{subtitle}</p>}
      </div>
      {action && <div className="page-header-action">{action}</div>}
    </header>
  )
}
