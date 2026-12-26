export function Logo({ className = 'h-8', ...props }: { className?: string; [key: string]: any }) {
  return (
    <svg
      width="auto"
      height="32"
      viewBox="0 0 200 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      <rect width="200" height="64" rx="12" fill="#2E1065" />
      <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" fill="#FFFFFF" fontFamily="Manrope, Inter, sans-serif" fontSize="26" fontWeight="800" letterSpacing="-0.5">
        TREDYBUY
      </text>
      <circle cx="118" cy="32" r="10" fill="#E01C48" />
      <path d="M113 28 L123 36 L127 26" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
