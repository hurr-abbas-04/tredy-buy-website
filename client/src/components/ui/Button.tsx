import { Link, useNavigate } from 'react-router-dom'

interface ButtonProps {
  variant?: 'primary' | 'accent' | 'secondary' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  asChild?: boolean
  disabled?: boolean
  onClick?: () => void
  className?: string
  children: React.ReactNode
  href?: string
  type?: 'button' | 'submit' | 'reset'
}

export function Button({
  variant = 'primary',
  size = 'md',
  asChild = false,
  disabled = false,
  onClick,
  className = '',
  children,
  href,
  type = 'button',
}: ButtonProps) {
  const navigate = useNavigate()
  const base = 'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none'

  const variants = {
    primary: 'bg-primary text-white hover:bg-primary shadow-soft',
    accent: 'bg-accent text-white hover:bg-accent shadow-accent',
    secondary: 'bg-white text-primary border border-primary hover:bg-neutral-50',
    outline: 'bg-transparent text-primary border border-primary hover:bg-primary hover:text-white',
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  }

  const Component = asChild || href ? Link : 'button'

  return (
    <Component
      to={asChild ? href : undefined}
      href={href && !asChild ? href : undefined}
      onClick={onClick}
      disabled={disabled}
      type={asChild || href ? undefined : type}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </Component>
  )
}
