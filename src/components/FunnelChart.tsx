import { useId, useRef, useState, useEffect, useCallback, type CSSProperties } from 'react'
import './funnel-chart.css'

export interface FunnelGradientStop {
  offset: string
  color: string
}

export interface FunnelStage {
  label: string
  value: number
  gradient?: FunnelGradientStop[]
}

type FunnelChartProps = {
  data: FunnelStage[]
  layers?: number
  className?: string
  style?: CSSProperties
}

function segmentPath(normStart: number, normEnd: number, x: number, segW: number, height: number, layerScale: number) {
  const mid = height / 2
  const h0 = normStart * height * 0.44 * layerScale
  const h1 = normEnd * height * 0.44 * layerScale
  const cx = segW * 0.55
  const top = `M ${x} ${mid - h0} C ${x + cx} ${mid - h0}, ${x + segW - cx} ${mid - h1}, ${x + segW} ${mid - h1}`
  const bot = `L ${x + segW} ${mid + h1} C ${x + segW - cx} ${mid + h1}, ${x + cx} ${mid + h0}, ${x} ${mid + h0}`
  return `${top} ${bot} Z`
}

const VIEW_W = 1000
const VIEW_H = 220

export function FunnelChart({ data, layers = 3, className, style }: FunnelChartProps) {
  const uid = useId().replace(/:/g, '')
  const ref = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  const [ready, setReady] = useState(false)

  const measure = useCallback(() => {
    if (ref.current && ref.current.offsetWidth > 0) setReady(true)
  }, [])

  useEffect(() => {
    measure()
    const box = ref.current
    if (!box) return
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    return () => observer.disconnect()
  }, [measure])

  if (!data.length || !data[0]) return null

  const max = data[0].value
  const segW = VIEW_W / data.length

  return (
    <div
      ref={ref}
      className={className ? `fnl ${className}` : 'fnl'}
      style={style}
      role="img"
      aria-label={data.map((stage) => stage.label).join(', then ')}
      onMouseLeave={() => setHover(null)}
    >
      {ready && (
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            {data.map((stage, index) =>
              stage.gradient ? (
                <linearGradient key={stage.label} id={`${uid}-grad-${index}`} x1="0" x2="1" y1="0" y2="0">
                  {stage.gradient.map((stop) => (
                    <stop key={`${stop.offset}-${stop.color}`} offset={stop.offset} stopColor={stop.color} />
                  ))}
                </linearGradient>
              ) : null,
            )}
          </defs>
          {data.map((stage, index) => {
            const normStart = stage.value / max
            const next = data[Math.min(index + 1, data.length - 1)]
            const normEnd = (next?.value ?? stage.value) / max
            const x = segW * index
            const dim = hover !== null && hover !== index
            return (
              <g
                key={stage.label}
                className={dim ? 'is-dim' : undefined}
                style={{ animationDelay: `${index * 120}ms` }}
                onMouseEnter={() => setHover(index)}
              >
                {Array.from({ length: layers }, (_, layer) => {
                  const scale = 1 - (layer / layers) * 0.35
                  const opacity = 0.18 + (layer / (layers - 1 || 1)) * 0.65
                  const innermost = layer === layers - 1
                  return (
                    <path
                      key={layer}
                      d={segmentPath(normStart, normEnd, x, segW, VIEW_H, scale)}
                      fill={
                        innermost && stage.gradient
                          ? `url(#${uid}-grad-${index})`
                          : (stage.gradient?.[0]?.color ?? 'currentColor')
                      }
                      opacity={opacity}
                    />
                  )
                })}
              </g>
            )
          })}
        </svg>
      )}
    </div>
  )
}
