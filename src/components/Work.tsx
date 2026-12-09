import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, m, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useLang } from '../lib/lang'
import { formatNumber } from '../i18n'
import { asset, concepts, demoHref, demoImage, demoUrl, demos, type Demo } from '../lib/projects'
import { prefersCalm } from '../lib/fx'
import { PhoneFrame } from './PhoneFrame'
import { SectionHead } from './Reveal'
import { External } from './Icons'
import { Marquee } from './Marquee'

const ConceptModal = lazy(() => import('./ConceptModal').then((mod) => ({ default: mod.ConceptModal })))

type FeaturedId = 'tiffany' | 'aisha' | 'pfdu' | 'texas' | 'damas' | 'volt' | 'rukn' | 'lion' | 'bot' | 'library'
type Featured = { id: FeaturedId; by: 'mohamed' | 'yousef'; real: boolean; concept?: boolean; url?: string; tags: string[]; tone: string }

/** Best first. Each card stacks over the previous one while scrolling. */
const FEATURED: Featured[] = [
  { id: 'tiffany', by: 'mohamed', real: true, url: 'https://khashab12.github.io/menus/tiffany-t4c8/', tags: ['Clinic', 'Multi-branch', 'AR / EN', 'WhatsApp booking'], tone: '#b89b67' },
  { id: 'aisha', by: 'mohamed', real: true, url: 'https://khashab12.github.io/aisha-ibrahim/', tags: ['Personal brand', 'GSAP', 'RTL', 'WhatsApp booking'], tone: '#f2861e' },
  { id: 'pfdu', by: 'mohamed', real: false, concept: true, url: 'https://khashab12.github.io/menus/pfdu-r7k3/', tags: ['Before / After', 'Mobile-first', 'GSAP', 'USA'], tone: '#0aa8d9' },
  { id: 'texas', by: 'mohamed', real: false, concept: true, url: 'https://khashab12.github.io/menus/texasquality-x9m2/', tags: ['Redesign', 'Mobile-first', 'GSAP', 'USA'], tone: '#1f5aa8' },
  { id: 'damas', by: 'mohamed', real: true, url: 'https://www.ksadamas.com/', tags: ['Next.js', 'TypeScript', 'react-pageflip', 'RTL'], tone: '#a60e16' },
  { id: 'lion', by: 'mohamed', real: true, tags: ['Shopify', 'Horizon theme', 'Liquid'], tone: '#1d4a46' },
  { id: 'volt', by: 'yousef', real: false, url: demoUrl('volt'), tags: ['E-commerce', 'Cart', 'Wishlist', 'Accounts'], tone: '#e8553a' },
  { id: 'rukn', by: 'yousef', real: false, url: demoUrl('rukn'), tags: ['Real estate', 'Installment calculator'], tone: '#c2702e' },
]

function useDesk() {
  const [desk, setDesk] = useState(false)
  useEffect(() => {
    const mq = matchMedia('(min-width: 768px)')
    const on = () => setDesk(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return desk
}

/** A live, scaled-down copy of a site inside a frame. Loads only near the viewport. */
function LiveScreen({ src, width }: { src: string; width: number }) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)
  const [load, setLoad] = useState(false)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setScale(el.clientWidth / width))
    ro.observe(el)
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setLoad(true), io.disconnect()), { rootMargin: '600px' })
    io.observe(el)
    return () => (ro.disconnect(), io.disconnect())
  }, [width])
  return (
    <div ref={box} className="absolute inset-0 overflow-hidden bg-white">
      {load && scale > 0 && (
        <iframe
          src={src}
          title=""
          tabIndex={-1}
          loading="lazy"
          className="pointer-events-none origin-top-left border-0 rtl:origin-top-right"
          style={{ width, height: `${100 / scale}%`, transform: `scale(${scale})`, position: 'absolute', top: 0, insetInlineStart: 0 }}
        />
      )}
    </div>
  )
}

/** A phone recording of the site being used. Loads and plays only while on screen. */
function VideoPhone({ name, className = '' }: { name: string; className?: string }) {
  const box = useRef<HTMLVideoElement>(null)
  const [src, setSrc] = useState<string>()
  useEffect(() => {
    const v = box.current
    if (!v) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (prefersCalm()) return
          setSrc(asset(`work/${name}-phone.mp4`))
          v.play().catch(() => {})
        } else v.pause()
      },
      { rootMargin: '300px' },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [name])
  return (
    <PhoneFrame className={className}>
      <video
        ref={box}
        src={src}
        poster={asset(`work/${name}-poster.webp`)}
        muted
        loop
        playsInline
        autoPlay
        preload="none"
        aria-hidden
        className="absolute inset-0 h-full w-full object-cover object-top"
      />
    </PhoneFrame>
  )
}

function Visual({ f }: { f: Featured }) {
  const { t } = useLang()
  if (f.id === 'tiffany')
    return (
      <div className="relative flex h-full items-center justify-center gap-6 bg-gradient-to-br from-[#efe6dd] via-[#f6f0ea] to-[#e6d8c8] p-6">
        <div className="hidden flex-col items-center gap-3 sm:flex">
          <span className="grid size-28 place-items-center rounded-full border border-[#b89b67]/60 bg-white shadow-[0_18px_40px_rgba(113,98,83,.18)]">
            <span className="flex flex-col items-center leading-tight">
              <span className="font-display text-base text-[#716253]">تيفاني كلينك</span>
              <span className="mt-1 text-[8px] tracking-[0.25em] text-[#9a8e82]" dir="ltr">TIFFANY CLINIC</span>
            </span>
          </span>
          {['الياسمين', 'الواحة', 'قرطبة'].map((b) => (
            <span key={b} className="rounded-full border border-[#b89b67]/50 bg-white/60 px-3 py-0.5 text-xs text-[#716253]">{b}</span>
          ))}
        </div>
        <div className="h-[92%] max-h-[520px]">
          <PhoneFrame className="h-full">
            <LiveScreen src={f.url!} width={390} />
          </PhoneFrame>
        </div>
      </div>
    )
  if (f.id === 'aisha')
    return (
      <div className="relative flex h-full items-center justify-center overflow-hidden bg-[radial-gradient(120%_90%_at_70%_20%,#3a2210_0%,#150d08_55%,#0b0806_100%)] p-6">
        <span aria-hidden className="absolute -end-10 -top-16 size-72 rounded-full bg-[#f2861e] opacity-25 blur-3xl" />
        <VideoPhone name="aisha" className="relative h-[92%] max-h-[540px]" />
      </div>
    )
  if (f.id === 'texas')
    return (
      <div className="relative flex h-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#0b1d36] via-[#132b4f] to-[#1f5aa8] p-6">
        <span aria-hidden className="absolute -bottom-20 -start-10 size-72 rounded-full bg-[#d6485f] opacity-25 blur-3xl" />
        <VideoPhone name="texas" className="relative h-[92%] max-h-[540px]" />
      </div>
    )
  if (f.id === 'pfdu')
    return (
      <div className="relative flex h-full items-center justify-center gap-4 overflow-hidden bg-gradient-to-br from-[#0aa8d9] to-[#077aa3] p-4 sm:gap-6 sm:p-6">
        <figure className="relative w-[52%] max-w-[340px] -rotate-3">
          <figcaption className="mb-2 font-display text-xs font-bold uppercase tracking-widest text-white/85">{t.work.before}</figcaption>
          <div className="overflow-hidden rounded-lg border border-white/30 shadow-2xl grayscale-[35%]">
            <div className="flex items-center gap-1 bg-[#e8e8ea] px-2 py-1.5" dir="ltr">
              <span className="size-2 rounded-full bg-[#ff5f57]" />
              <span className="size-2 rounded-full bg-[#febc2e]" />
              <span className="size-2 rounded-full bg-[#28c840]" />
            </div>
            <img src={asset('work/pfdu-before.webp')} alt="" loading="lazy" className="block w-full" />
          </div>
        </figure>
        <figure className="flex h-[92%] max-h-[520px] flex-col items-center">
          <figcaption className="mb-2 font-display text-xs font-bold uppercase tracking-widest text-[#d8f2b0]">{t.work.after}</figcaption>
          <VideoPhone name="pfdu" className="h-full min-h-0" />
        </figure>
      </div>
    )
  if (f.id === 'damas')
    return (
      <div className="flex h-full items-center justify-center bg-[#7a1416] [perspective:1200px]">
        <div className="group/book relative flex h-[72%] w-[46%] max-w-[300px]">
          <span className="absolute inset-0 rounded-e-xl rounded-s-sm bg-[#5e0f11] shadow-[14px_18px_0_rgba(0,0,0,.25)]" />
          <span className="relative flex w-full origin-[right_center] flex-col items-center justify-center rounded-e-xl rounded-s-sm border-4 border-[#c9a24a] bg-[#8e1b1e] font-display text-5xl font-bold text-[#e7c873] transition-transform duration-700 [transform:rotateY(0deg)] group-hover:[transform:rotateY(-28deg)]">
            دمس
            <small className="mt-3 font-body text-sm font-normal text-[#e7c873]/80">{t.work.featured.damas.book}</small>
          </span>
        </div>
      </div>
    )
  if (f.id === 'lion')
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 bg-gradient-to-br from-[#0f2a2b] to-[#1d4a46]">
        <span className="font-display text-5xl font-bold tracking-wide text-white" dir="ltr">EGYPT LION</span>
        <span className="flex flex-wrap justify-center gap-2 px-4 text-sm text-white/85" dir="ltr">
          {['Peugeot 301', '308', '3008', '5008', 'Shopify'].map((x) => (
            <span key={x} className="rounded-lg border border-white/25 px-2.5 py-1">{x}</span>
          ))}
        </span>
      </div>
    )
  // Yousef's demos: live browser view of our hosted copy
  return (
    <div className="flex h-full items-center justify-center p-5 sm:p-8">
      <div className="w-full overflow-hidden rounded-xl border border-white/10 shadow-2xl">
        <div className="flex items-center gap-1.5 bg-surface-2 px-3 py-2" dir="ltr">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="relative aspect-[16/10]">
          <img src={demoImage(demos.find((d) => d.id === f.id)!)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" />
          <LiveScreen src={f.url!} width={1280} />
        </div>
      </div>
    </div>
  )
}

function StackCard({ f, i, total, progress }: { f: Featured; i: number; total: number; progress: MotionValue<number> }) {
  const { t } = useLang()
  const copy = t.work.featured[f.id]
  const desk = useDesk()
  const start = i / total
  const scale = useTransform(progress, [start, 1], [1, 1 - (total - i) * 0.035])
  const dim = useTransform(progress, [start, Math.min(1, start + 1 / total)], [0, 0.45])
  const body = (
    <m.article
      style={desk ? { scale } : undefined}
      className="glass solid relative grid h-full origin-top overflow-hidden rounded-[2rem] md:grid-cols-[0.9fr_1.1fr]"
    >
      <div aria-hidden className="pointer-events-none absolute -start-24 -top-24 size-80 rounded-full opacity-35 blur-3xl" style={{ background: f.tone }} />
      <div className="relative z-10 flex flex-col justify-between gap-6 p-6 sm:p-9">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-sm text-muted tabular-nums" dir="ltr">
              {String(i + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
            {i === 0 && <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-bold text-paper">★ {t.work.tagBest}</span>}
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${f.real ? 'bg-accent/20 text-accent-strong' : 'bg-white/10 text-ink-2'}`}>
              {f.real ? t.work.tagReal : f.concept ? t.work.tagConcept : t.work.tagDemo}
            </span>
          </div>
          <h3 className="mt-5 text-[clamp(1.6rem,4vw,2.6rem)] font-bold leading-[1.15]">{copy.title}</h3>
          <p className="mt-4 max-w-md text-ink-2">{copy.body}</p>
        </div>
        <div>
          <ul className="flex flex-wrap gap-1.5" dir="ltr">
            {f.tags.map((tag) => (
              <li key={tag} className="glass-soft rounded-full px-3 py-1 text-xs text-ink-2">{tag}</li>
            ))}
          </ul>
          {f.url && (
            <span className="mt-6 inline-flex items-center gap-2 font-display font-medium text-accent-strong">
              {f.real ? t.work.visit : t.work.tryIt}
              <External width={18} height={18} />
            </span>
          )}
        </div>
      </div>
      <div className="relative order-first m-2 h-[300px] overflow-hidden rounded-[1.6rem] md:order-none md:m-3 md:h-auto">
        <Visual f={f} />
      </div>
      <m.div aria-hidden style={desk ? { opacity: dim } : { opacity: 0 }} className="pointer-events-none absolute inset-0 rounded-[2rem] bg-paper" />
    </m.article>
  )
  return (
    <li className="md:sticky md:h-[min(82svh,640px)]" style={desk ? { top: `calc(5.5rem + ${i * 14}px)` } : undefined}>
      {f.url ? (
        <a href={f.url} target="_blank" rel="noopener" data-cursor={f.real ? t.work.cursorOpen : t.work.cursorTry} className="block h-full rounded-[2rem]">
          {body}
        </a>
      ) : (
        body
      )}
    </li>
  )
}

function DemoCard({ d }: { d: Demo }) {
  const { t, lang } = useLang()
  return (
    <a
      href={demoHref(d)}
      target="_blank"
      rel="noopener"
      data-cursor={t.work.cursorTry}
      className="glass group flex h-full w-[min(82vw,420px)] shrink-0 flex-col overflow-hidden rounded-[1.75rem] p-2 transition-transform duration-500 hover:-translate-y-1.5"
    >
      <span className="relative block aspect-[1365/918] overflow-hidden rounded-[1.25rem]">
        <img src={demoImage(d)} alt="" width={1365} height={918} loading="lazy" decoding="async" className="h-full w-full object-cover object-top transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]" />
        <span className="glass-nav absolute start-3 top-3 rounded-full px-2.5 py-0.5 text-xs text-ink">{t.work.filters[d.cat]}</span>
      </span>
      <span className="flex flex-1 flex-col px-3 pb-3 pt-4">
        <span className="text-sm font-medium text-accent-strong">{d.hook[lang]}</span>
        <span className="mt-1.5 font-display text-xl font-bold">{d.name[lang]}</span>
        <span className="mt-1.5 text-sm text-ink-2">{d.body[lang]}</span>
        <span className="mt-auto flex items-center justify-between gap-2 pt-5">
          <span className="inline-flex items-center gap-1 text-sm font-medium text-accent-strong">
            {t.work.tryIt}
            <External width={16} height={16} />
          </span>
        </span>
      </span>
    </a>
  )
}

const FILTERS = ['all', 'store', 'food', 'service', 'bot'] as const

/** Pinned horizontal gallery on desktop; a native swipe rail on touch and reduced motion. */
function DemoRail() {
  const { t, lang } = useLang()
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all')
  const list = demos.filter((d) => !d.featured && (filter === 'all' || d.cat === filter))
  const pin = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [pinned, setPinned] = useState(false)

  const railBox = useRef<HTMLDivElement>(null)
  useEffect(() => {
    setPinned(!prefersCalm() && matchMedia('(min-width: 900px) and (pointer: fine)').matches)
  }, [])

  // Touch / narrow screens: a native swipe rail that glides to the next card every few seconds,
  // pauses while the visitor touches it, and only runs while it is on screen.
  useEffect(() => {
    const box = railBox.current
    if (pinned || !box || prefersCalm()) return
    let visible = false
    let pausedUntil = 0
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.4 })
    io.observe(box)
    const hold = () => (pausedUntil = performance.now() + 6000)
    box.addEventListener('pointerdown', hold, { passive: true })
    box.addEventListener('touchstart', hold, { passive: true })
    box.addEventListener('wheel', hold, { passive: true })
    const tick = setInterval(() => {
      if (!visible || performance.now() < pausedUntil || document.hidden) return
      const items = Array.from(box.querySelectorAll<HTMLElement>('.rail-item'))
      if (items.length < 2) return
      const mid = box.getBoundingClientRect().left + box.clientWidth / 2
      let cur = 0
      let best = Infinity
      items.forEach((el, i) => {
        const r = el.getBoundingClientRect()
        const d = Math.abs(r.left + r.width / 2 - mid)
        if (d < best) ((best = d), (cur = i))
      })
      const wrap = cur + 1 >= items.length
      const r = items[wrap ? 0 : cur + 1].getBoundingClientRect()
      box.scrollBy({ left: r.left + r.width / 2 - mid, behavior: wrap ? 'auto' : 'smooth' })
    }, 3200)
    return () => {
      io.disconnect()
      clearInterval(tick)
      box.removeEventListener('pointerdown', hold)
      box.removeEventListener('touchstart', hold)
      box.removeEventListener('wheel', hold)
    }
  }, [pinned, filter])

  useEffect(() => {
    if (!pinned || !pin.current || !track.current) return
    let ctx: { revert: () => void } | undefined
    let cancelled = false
    ;(async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)
      ctx = gsap.context(() => {
        const dist = () => Math.max(0, track.current!.scrollWidth - pin.current!.clientWidth)
        const dir = document.documentElement.dir === 'rtl' ? 1 : -1
        gsap.to(track.current, {
          x: () => dir * dist(),
          ease: 'none',
          scrollTrigger: { trigger: pin.current, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 },
        })
      })
    })()
    return () => {
      cancelled = true
      ctx?.revert()
    }
  }, [pinned, filter, lang])

  return (
    <div ref={pin} className={pinned ? 'flex min-h-svh flex-col justify-center overflow-hidden py-10' : 'py-10'}>
      <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6">
        <SectionHead title={<>{t.work.demosTitle} <span className="text-muted tabular-nums">{formatNumber(demos.filter((d) => !d.featured).length, lang)}</span></>} sub={t.work.demosNote} />
        <div role="group" aria-label={t.work.demosTitle} className="glass-soft rail mx-auto mt-8 flex w-fit max-w-full gap-1 overflow-x-auto rounded-full p-1">
          {FILTERS.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={filter === k}
              onClick={() => setFilter(k)}
              className={`min-h-10 shrink-0 whitespace-nowrap rounded-full px-4 font-display text-sm transition-colors ${filter === k ? 'bg-ink font-medium text-paper' : 'text-ink-2 hover:text-ink'}`}
            >
              {t.work.filters[k]}
            </button>
          ))}
        </div>
      </div>
      <div ref={railBox} className={pinned ? 'mt-12' : 'rail mt-10 overflow-x-auto pb-4'}>
        <div ref={track} className="flex w-max gap-4 sm:gap-5 px-4 sm:px-6 lg:px-[max(1.5rem,calc((100vw-1240px)/2+1.5rem))]">
          <AnimatePresence mode="popLayout">
            {list.map((d) => (
              <m.div key={d.id} className="rail-item" layout initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
                <DemoCard d={d} />
              </m.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
      <p className="mx-auto mt-6 w-full max-w-[1240px] px-4 text-center text-xs text-muted sm:px-6">{t.work.demoNote}</p>
    </div>
  )
}

export function Work() {
  const { t, lang } = useLang()
  const [open, setOpen] = useState<number | null>(null)
  const stack = useRef<HTMLUListElement>(null)
  const { scrollYProgress } = useScroll({ target: stack, offset: ['start start', 'end end'] })
  const half = Math.ceil(concepts.length / 2)
  const rows = [concepts.slice(0, half), concepts.slice(half)]

  return (
    <section id="work" aria-labelledby="work-title" className="relative">
      <div className="mx-auto max-w-[1180px] px-4 pt-24 sm:px-6 md:pt-36">
        <SectionHead id="work-title" label={t.work.kicker} title={t.work.headline} sub={t.work.featuredNote} />

        <ul ref={stack} className="mt-14 flex flex-col gap-6 pb-[6vh] md:gap-[12vh]">
          {FEATURED.map((f, i) => (
            <StackCard key={f.id} f={f} i={i} total={FEATURED.length} progress={scrollYProgress} />
          ))}
        </ul>

      </div>

      <div className="mt-16">
        <DemoRail />
      </div>

      {concepts.length > 0 && (
        <div className="py-20">
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
            <SectionHead title={<>{t.work.conceptsTitle} <span className="text-muted tabular-nums">{formatNumber(concepts.length, lang)}</span></>} sub={t.work.conceptsNote} />
          </div>
          <div className="mt-10 flex flex-col gap-5">
            {rows.map((row, r) => (
              <Marquee key={r} repeat={2} duration={110} className={`marquee-slow ${r === 1 ? 'reverse' : ''}`}>
                {row.map((c) => {
                  const idx = concepts.indexOf(c)
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setOpen(idx)}
                      aria-label={`${t.work.open}: ${t.work.concept(c.concept)}`}
                      data-cursor={t.work.cursorTry}
                      className="glass group w-[170px] shrink-0 overflow-hidden rounded-[1.5rem] p-1.5 text-start transition-transform duration-500 hover:-translate-y-2 sm:w-[210px]"
                    >
                      <span className="block aspect-[4/5] overflow-hidden rounded-[1.1rem]">
                        <img src={asset(`concepts/${c.concept}/cover-320.webp`)} alt="" width={320} height={575} loading="lazy" decoding="async" className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105" />
                      </span>
                      <span className="flex items-center justify-between gap-2 px-3 py-2.5">
                        <span className="font-display text-sm font-bold" dir="ltr">{t.work.concept(c.concept)}</span>
                        <span className="flex" aria-hidden>
                          {c.colors?.map((col, k) => (
                            <span key={k} className="-ms-1.5 size-3.5 rounded-full ring-2 ring-surface first:ms-0" style={{ background: col }} />
                          ))}
                        </span>
                      </span>
                    </button>
                  )
                })}
              </Marquee>
            ))}
          </div>
        </div>
      )}

      <Suspense>
        <AnimatePresence>
          {open !== null && <ConceptModal key="modal" list={concepts} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
        </AnimatePresence>
      </Suspense>
    </section>
  )
}
