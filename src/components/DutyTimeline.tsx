import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(useGSAP, ScrollTrigger)

export type DutyBeat = {
  id: string
  title: string
  body: string
  kicker?: string
}

type DutyTimelineProps = {
  lead: string
  note: string
  items: DutyBeat[]
}

export function DutyTimeline({ lead, note, items }: DutyTimelineProps) {
  const pinRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const pin = pinRef.current
      const stage = stageRef.current
      const track = trackRef.current
      if (!pin || !stage || !track) return

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const narrow = window.matchMedia('(max-width: 900px)').matches
      if (reduce || narrow) return

      const viewport = track.parentElement
      if (!viewport) return

      const gap = 28
      const line = track.querySelector<HTMLElement>('.duty-axis-line')
      const beats = [...track.querySelectorAll<HTMLElement>('.duty-item')]

      const fitCards = () => {
        const width = viewport.clientWidth
        const fit = Math.max(1, Math.min(beats.length, Math.floor((width + gap) / (240 + gap))))
        const card = (width - gap * Math.max(0, fit - 1)) / fit
        viewport.style.setProperty('--duty-card', `${card}px`)
      }

      fitCards()

      const travel = () => Math.max(0, track.scrollWidth - viewport.clientWidth)

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: pin,
          start: 'top 88px',
          end: () => `+=${Math.max(travel(), 1)}`,
          scrub: 0.7,
          pin: stage,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })

      tl.to(track, { x: () => -travel(), duration: 1 }, 0)
      if (line) {
        gsap.set(line, { width: viewport.clientWidth })
        tl.to(line, { width: () => track.scrollWidth, duration: 1 }, 0)
      }

      beats.forEach((beat) => {
        const copy = beat.querySelector('.duty-copy')
        if (!copy) return
        const onScreen = beat.offsetLeft + 8 < viewport.clientWidth
        if (onScreen) return
        const enter = gsap.utils.clamp(
          0.04,
          0.86,
          (beat.offsetLeft - viewport.clientWidth * 0.72) / Math.max(track.scrollWidth, 1),
        )
        tl.fromTo(
          copy,
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.16, ease: 'power2.out' },
          enter,
        )
      })

      const onResize = () => {
        fitCards()
        ScrollTrigger.refresh()
      }
      window.addEventListener('resize', onResize)
      return () => window.removeEventListener('resize', onResize)
    },
    { scope: pinRef },
  )

  return (
    <div className="duty-pin" ref={pinRef}>
      <div className="duty-stage" ref={stageRef}>
        <div className="duty-intro">
          <p className="duty-lead">{lead}</p>
          <p className="duty-note">{note}</p>
        </div>
        <div className="duty-viewport">
          <div className="duty-track" ref={trackRef}>
            <div className="duty-axis" aria-hidden="true">
              <span className="duty-axis-line" />
            </div>
            {items.map((item, index) => (
              <article
                key={item.id}
                className={
                  index === 0
                    ? 'duty-item is-above is-first'
                    : index % 2 === 0
                      ? 'duty-item is-above'
                      : 'duty-item is-below'
                }
              >
                <span className="duty-stem" aria-hidden="true" />
                <span className="duty-dot" aria-hidden="true" />
                <div className="duty-copy">
                  {item.kicker ? <em>{item.kicker}</em> : null}
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
