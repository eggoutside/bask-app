import type { ReactNode } from 'react'
import type { SpotCategory } from '../../types'

interface IconProps {
  size?: number
  className?: string
}

function IconSvg({
  size = 20,
  className,
  children,
}: IconProps & { children: ReactNode }) {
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
      {children}
    </svg>
  )
}

export function TreeIcon({ size = 20, className }: IconProps) {
  return (
    <IconSvg size={size} className={className}>
      <path
        fill="currentColor"
        d="M12 2 8 10h2.5L8 18h3l-1 4h4l-1-4h3l-2.5-8H16L12 2Z"
      />
    </IconSvg>
  )
}

export function MountainIcon({ size = 20, className }: IconProps) {
  return (
    <IconSvg size={size} className={className}>
      <path
        fill="currentColor"
        d="m3 18 5.5-8 3.5 5 4-7L21 18H3Z"
      />
    </IconSvg>
  )
}

export function LeafIcon({ size = 20, className }: IconProps) {
  return (
    <IconSvg size={size} className={className}>
      <path
        fill="currentColor"
        d="M12 3c-4 0-7 3-7 7 0 5 4 9 7 11 3-2 7-6 7-11 0-4-3-7-7-7Zm0 3c2.5 0 4 2 4 4 0 2.5-1.8 5-4 7-2.2-2-4-4.5-4-7 0-2 1.5-4 4-4Z"
      />
    </IconSvg>
  )
}

export function CupIcon({ size = 20, className }: IconProps) {
  return (
    <IconSvg size={size} className={className}>
      <path
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 8h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8Z"
      />
      <path
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3v2M12 3v2M16 3v2"
      />
    </IconSvg>
  )
}

export function BenchIcon({ size = 20, className }: IconProps) {
  return (
    <IconSvg size={size} className={className}>
      <path
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 10h16M6 10V7M18 10V7M4 14h16v3H4v-3Z"
      />
    </IconSvg>
  )
}

export function CategoryIcon({
  category,
  size = 20,
  className,
}: IconProps & { category: SpotCategory }) {
  switch (category) {
    case 'park':
      return <TreeIcon size={size} className={className} />
    case 'recreation':
      return <MountainIcon size={size} className={className} />
    case 'grass':
      return <LeafIcon size={size} className={className} />
    case 'outdoor_dining':
      return <CupIcon size={size} className={className} />
    case 'bench':
      return <BenchIcon size={size} className={className} />
  }
}

const SVG_PATHS: Record<SpotCategory, string> = {
  park: '<path fill="currentColor" d="M12 2 8 10h2.5L8 18h3l-1 4h4l-1-4h3l-2.5-8H16L12 2Z"/>',
  recreation: '<path fill="currentColor" d="m3 18 5.5-8 3.5 5 4-7L21 18H3Z"/>',
  grass:
    '<path fill="currentColor" d="M12 3c-4 0-7 3-7 7 0 5 4 9 7 11 3-2 7-6 7-11 0-4-3-7-7-7Zm0 3c2.5 0 4 2 4 4 0 2.5-1.8 5-4 7-2.2-2-4-4.5-4-7 0-2 1.5-4 4-4Z"/>',
  outdoor_dining:
    '<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M5 8h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8Z"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3v2M12 3v2M16 3v2"/>',
  bench:
    '<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M4 10h16M6 10V7M18 10V7M4 14h16v3H4v-3Z"/>',
}

const MAP_SVG_PATHS: Record<SpotCategory, string> = {
  park: '<path fill="currentColor" d="M12 2 8 10h2.5L8 18h3l-1 4h4l-1-4h3l-2.5-8H16L12 2Z"/>',
  recreation: '<path fill="currentColor" d="m3 18 5.5-8 3.5 5 4-7L21 18H3Z"/>',
  grass:
    '<path fill="currentColor" d="M12 3c-4 0-7 3-7 7 0 5 4 9 7 11 3-2 7-6 7-11 0-4-3-7-7-7Zm0 3c2.5 0 4 2 4 4 0 2.5-1.8 5-4 7-2.2-2-4-4.5-4-7 0-2 1.5-4 4-4Z"/>',
  outdoor_dining:
    '<path stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M5 8h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8Z"/><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3v2M12 3v2M16 3v2"/>',
  bench:
    '<path stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M4 10h16M6 10V7M18 10V7M4 14h16v3H4v-3Z"/>',
}

export function categoryIconMarkup(
  category: SpotCategory,
  size: number,
  color = '#e8b898',
): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" style="color:${color}">${SVG_PATHS[category]}</svg>`
}

export function mapSpotPinSize(selected = false) {
  const headRadius = selected ? 11 : 9
  const headCenterY = headRadius
  const width = headRadius * 2 + 4
  const height = headRadius * 2 + 8
  const iconSize = selected ? 18 : 16

  return {
    width,
    height,
    iconSize,
    iconX: (width - iconSize) / 2,
    iconY: headCenterY - iconSize / 2,
    tipY: height - 1,
    headCenterY,
    headRadius,
  }
}

function mapPinPath(width: number, tipY: number, headCenterY: number, headRadius: number) {
  const cx = width / 2
  const leftX = cx - headRadius
  const rightX = cx + headRadius
  const neckY = headCenterY + headRadius * 0.75

  return `M${cx} ${tipY}C${cx} ${tipY} ${leftX} ${neckY} ${leftX} ${headCenterY}A${headRadius} ${headRadius} 0 1 1 ${rightX} ${headCenterY}C${rightX} ${neckY} ${cx} ${tipY} ${cx} ${tipY}Z`
}

export function userLocationPinSize() {
  const headRadius = 10
  const headCenterY = headRadius
  const width = headRadius * 2 + 4
  const height = headRadius * 2 + 8

  return {
    width,
    height,
    tipY: height - 1,
    headCenterY,
    headRadius,
  }
}

export function userLocationPinMarkup(): string {
  const pin = userLocationPinSize()
  const { width, height, headCenterY } = pin
  const pinPath = mapPinPath(width, pin.tipY, pin.headCenterY, pin.headRadius)

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" style="display:block;filter:drop-shadow(0 2px 4px rgba(107,83,72,0.35))">
    <path d="${pinPath}" fill="#6b5348" stroke="#5a463c" stroke-width="1" stroke-linejoin="round"/>
    <circle cx="${width / 2}" cy="${headCenterY}" r="3.5" fill="#fff6f1"/>
  </svg>`
}

export function mapSpotIconMarkup(
  category: SpotCategory,
  { selected = false }: { selected?: boolean } = {},
): string {
  const pin = mapSpotPinSize(selected)
  const { width, height, iconSize, iconX, iconY } = pin
  const background = selected ? '#f9ebbb' : '#fff6f1'
  const borderColor = selected ? '#e8b898' : '#6b5348'
  const borderWidth = selected ? 1.25 : 1
  const iconColor = '#6b5348'
  const pinPath = mapPinPath(width, pin.tipY, pin.headCenterY, pin.headRadius)

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" style="display:block;cursor:pointer;filter:drop-shadow(0 2px 4px rgba(107,83,72,0.3))">
    <path d="${pinPath}" fill="${background}" stroke="${borderColor}" stroke-width="${borderWidth}" stroke-linejoin="round"/>
    <svg x="${iconX}" y="${iconY}" width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24" fill="none" style="color:${iconColor}">${MAP_SVG_PATHS[category]}</svg>
  </svg>`
}

export function routeEndpointPinSize() {
  return { width: 46, height: 52 }
}

function routeEndpointPinMarkup(label: 'start' | 'end'): string {
  const { width, height } = routeEndpointPinSize()
  const isStart = label === 'start'
  const fill = isStart ? '#5a9a68' : '#c47262'
  const cx = width / 2
  const headRadius = 15
  const headCenterY = 17

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" style="display:block;filter:drop-shadow(0 2px 4px rgba(107,83,72,0.35))">
    <path d="M${cx} ${height - 1} C${cx} ${height - 1} ${cx - headRadius} 30 ${cx - headRadius} ${headCenterY} A${headRadius} ${headRadius} 0 1 1 ${cx + headRadius} ${headCenterY} C${cx + headRadius} 30 ${cx} ${height - 1} ${cx} ${height - 1}Z" fill="${fill}"/>
    <text x="${cx}" y="22" text-anchor="middle" fill="#fff6f1" font-family="system-ui,sans-serif" font-size="9.5" font-weight="700" letter-spacing="0.02em">${label}</text>
  </svg>`
}

export function routeStartPinMarkup(): string {
  return routeEndpointPinMarkup('start')
}

export function routeDestinationPinMarkup(): string {
  return routeEndpointPinMarkup('end')
}
