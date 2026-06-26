interface RouteIconProps {
  size?: number
  className?: string
}

export function RouteIcon({ size = 24, className }: RouteIconProps) {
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
        d="M5 18c2.5-4 4.5-6 7-6s4.5 2 7 6"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="5" cy="18" r="2.25" fill="currentColor" />
      <circle cx="19" cy="18" r="2.25" fill="currentColor" />
      <path
        d="M12 4.5v2M10.2 5.4l1.1 1.7M13.8 5.4l-1.1 1.7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="12" cy="8.5" r="2.25" fill="currentColor" />
    </svg>
  )
}
