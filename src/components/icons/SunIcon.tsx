interface SunIconProps {
  size?: number
  className?: string
}

export function SunIcon({ size = 24, className }: SunIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={className}
    >
      <circle cx="12" cy="12" r="4.5" fill="currentColor" />
      <path
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        d="M12 2.5v2.75M12 18.75v2.75M4.22 4.22l1.94 1.94M17.84 17.84l1.94 1.94M2.5 12h2.75M18.75 12h2.75M4.22 19.78l1.94-1.94M17.84 6.16l1.94-1.94"
      />
    </svg>
  )
}

export function MoonIcon({ size = 24, className }: SunIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={className}
    >
      <path
        fill="currentColor"
        d="M14.5 2.5a7.5 7.5 0 1 0 9 11.8A6.5 6.5 0 1 1 14.5 2.5Z"
      />
    </svg>
  )
}
