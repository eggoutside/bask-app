import { compassDirection } from '../lib/sun'
import type { SunInfo } from '../types'

interface SunCompassProps {
  sun: SunInfo
  compact?: boolean
}

export function SunCompass({ sun, compact = false }: SunCompassProps) {
  if (!sun.isUp) return null

  if (compact) {
    return (
      <div className="flex items-center gap-3">
        <div className="relative h-16 w-16 shrink-0">
          <div className="absolute inset-0 rounded-full border border-bask-peach/50 bg-transparent" />
          {(['n', 'e', 's', 'w'] as const).map((label, i) => {
            const angle = i * 90
            return (
              <span
                key={label}
                className="absolute text-[8px] font-semibold text-bask-muted"
                style={{
                  left: '50%',
                  top: '50%',
                  transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-26px) rotate(-${angle}deg)`,
                }}
              >
                {label}
              </span>
            )
          })}
          <div
            className="absolute left-1/2 top-1/2 h-0.5 w-6 origin-left rounded-full bg-bask-apricot"
            style={{
              transform: `translateY(-50%) rotate(${sun.bearingFromNorth - 90}deg)`,
            }}
          />
          <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-bask-apricot" />
        </div>
        <div className="text-left text-xs">
          <p className="font-medium text-bask-muted">sun direction</p>
          <p className="text-bask-earth">
            facing{' '}
            <span className="font-semibold">
              {compassDirection(sun.bearingFromNorth)}
            </span>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-bask-earth/10 bg-transparent p-4">
      <p className="text-xs font-medium tracking-wider text-bask-muted">
        sun direction
      </p>
      <div className="relative h-28 w-28">
        <div className="absolute inset-0 rounded-full border-2 border-bask-peach/50 bg-transparent" />
        {(['n', 'e', 's', 'w'] as const).map((label, i) => {
          const angle = i * 90
          return (
            <span
              key={label}
              className="absolute text-[10px] font-semibold text-bask-muted"
              style={{
                left: '50%',
                top: '50%',
                transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-46px) rotate(-${angle}deg)`,
              }}
            >
              {label}
            </span>
          )
        })}
        <div
          className="absolute left-1/2 top-1/2 h-1 w-10 origin-left rounded-full bg-bask-apricot"
          style={{
            transform: `translateY(-50%) rotate(${sun.bearingFromNorth - 90}deg)`,
          }}
        />
        <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-bask-apricot" />
      </div>
      <p className="text-sm text-bask-earth">
        facing{' '}
        <span className="font-semibold">
          {compassDirection(sun.bearingFromNorth)}
        </span>
      </p>
    </div>
  )
}
