import { categoryLabel } from '../lib/scoring'
import { formatDistance, formatDuration } from '../lib/geo'
import { CategoryIcon } from './icons/CategoryIcon'
import { SunIcon } from './icons/SunIcon'
import type { SunnySpot } from '../types'

interface SpotListProps {
  spots: SunnySpot[]
  selectedId: string | null
  onSelect: (spot: SunnySpot | null) => void
  onFindRoute: (spot: SunnySpot) => void
  routeLoading: boolean
  sunIsUp: boolean
}

function listSpots(spots: SunnySpot[], selectedId: string | null) {
  const ranked = spots.map((spot, index) => ({ spot, rank: index + 1 }))
  if (!selectedId) return ranked

  const selected = ranked.find((item) => item.spot.id === selectedId)
  if (!selected) return ranked

  return [selected, ...ranked.filter((item) => item.spot.id !== selectedId)]
}

export function SpotList({
  spots,
  selectedId,
  onSelect,
  onFindRoute,
  routeLoading,
  sunIsUp,
}: SpotListProps) {
  if (spots.length === 0) {
    return (
      <div className="rounded-2xl border border-bask-earth/10 bg-transparent p-6 text-center">
        <SunIcon size={40} className="mx-auto text-bask-peach opacity-50" />
        <p className="mt-2 font-medium text-bask-earth">nothing sunny</p>
        <p className="mt-1 text-sm text-bask-muted">
          spots may be in building shade, or the sun may be too low.
        </p>
      </div>
    )
  }

  return (
    <ol className="flex flex-col gap-2">
      {listSpots(spots, selectedId).map(({ spot, rank }) => {
        const selected = spot.id === selectedId
        return (
          <li key={spot.id}>
            {selected ? (
              <div className="rounded-2xl border border-bask-apricot bg-transparent ring-2 ring-bask-peach/40">
                <button
                  type="button"
                  onClick={() => onSelect(null)}
                  className="w-full p-4 text-left transition"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-bask-blush/60 bg-transparent text-sm font-bold text-bask-apricot">
                      {rank}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <CategoryIcon
                          category={spot.category}
                          size={16}
                          className="shrink-0 text-bask-earth"
                        />
                        <h3 className="truncate font-semibold text-bask-earth">
                          {spot.name}
                        </h3>
                      </div>
                      <p className="mt-0.5 text-xs text-bask-muted">
                        {categoryLabel(spot.category)} ·{' '}
                        {formatDistance(spot.distanceM)} away
                      </p>
                      {spot.sunUntilMinutes != null && (
                        <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-bask-apricot">
                          <SunIcon size={12} />
                          in sun for {formatDuration(spot.sunUntilMinutes)} more
                        </p>
                      )}
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="text-lg font-bold text-bask-apricot">
                        {spot.totalScore}
                      </span>
                      <span className="block text-[10px] text-bask-muted">
                        score
                      </span>
                    </div>
                  </div>
                </button>
                <div className="px-4 pb-4">
                  {sunIsUp ? (
                    <button
                      type="button"
                      onClick={() => onFindRoute(spot)}
                      disabled={routeLoading}
                      className="w-full rounded-xl border border-bask-blush bg-transparent px-4 py-3 text-sm font-semibold text-bask-earth transition hover:border-bask-apricot disabled:opacity-60"
                    >
                      {routeLoading
                        ? 'finding the sunniest path...'
                        : 'find the sunniest route'}
                    </button>
                  ) : (
                    <p className="text-sm text-bask-muted">
                      the sun&apos;s down — routes aren&apos;t available right now.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onSelect(spot)}
                className="w-full rounded-2xl border border-bask-earth/10 bg-transparent p-4 text-left transition hover:border-bask-peach/60"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-bask-blush/60 bg-transparent text-sm font-bold text-bask-apricot">
                    {rank}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <CategoryIcon
                        category={spot.category}
                        size={16}
                        className="shrink-0 text-bask-earth"
                      />
                      <h3 className="truncate font-semibold text-bask-earth">
                        {spot.name}
                      </h3>
                    </div>
                    <p className="mt-0.5 text-xs text-bask-muted">
                      {categoryLabel(spot.category)} ·{' '}
                      {formatDistance(spot.distanceM)} away
                    </p>
                    {spot.sunUntilMinutes != null && (
                      <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-bask-apricot">
                        <SunIcon size={12} />
                        in sun for {formatDuration(spot.sunUntilMinutes)} more
                      </p>
                    )}
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="text-lg font-bold text-bask-apricot">
                      {spot.totalScore}
                    </span>
                    <span className="block text-[10px] text-bask-muted">
                      score
                    </span>
                  </div>
                </div>
              </button>
            )}
          </li>
        )
      })}
    </ol>
  )
}
