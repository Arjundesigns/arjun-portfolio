import { useEffect, useLayoutEffect, useRef, useState, useCallback, useId } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  profile, stats, experience, skills, videos, designs, designCats,
  creator, mentoring, services, clients, reviews,
} from './data'

gsap.registerPlugin(ScrollTrigger)

const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
let lenis = null

/* ---------- small helpers ---------- */

function Split({ text, as: Tag = 'span', className = '' }) {
  return (
    <Tag className={`split ${className}`} aria-label={text}>
      {text.split(' ').map((w, i, arr) => (
        <span key={i}>
          <span className="w" aria-hidden="true"><span className="wi">{w}</span></span>
          {i < arr.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  )
}

// The real number is in the page from the start, so anything that reads the page
// (search engines, link scrapers, screen readers) gets it. The count-up from 0
// only plays when the number scrolls into view.
function Count({ to, suffix = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (reduced) return
    const o = { v: 0 }
    const st = ScrollTrigger.create({
      trigger: el, start: 'top 90%', once: true,
      onEnter: () => gsap.to(o, {
        v: to, duration: 2, ease: 'power3.out',
        onStart: () => { el.textContent = 0 + suffix },
        onUpdate: () => { el.textContent = Math.round(o.v) + suffix },
      }),
    })
    return () => st.kill()
  }, [to, suffix])
  return <span ref={ref}>{to}{suffix}</span>
}

/* Circular text that is stretched to exactly fill the ring, so it never overlaps */
function RingText({ text, className = '', r = 80 }) {
  const id = useId()
  const circ = 2 * Math.PI * r
  return (
    <svg className={`ring-text ${className}`} viewBox="0 0 200 200" aria-hidden="true">
      <defs><path id={id} d={`M100,100 m-${r},0 a${r},${r} 0 1,1 ${r * 2},0 a${r},${r} 0 1,1 -${r * 2},0`} /></defs>
      <text><textPath href={`#${id}`} textLength={circ - 4} lengthAdjust="spacing">{text}</textPath></text>
    </svg>
  )
}

function Label({ n, children }) {
  return (
    <div className="label" data-reveal>
      <span className="label-n">({String(n).padStart(2, '0')})</span>
      <span className="label-line" />
      <span>{children}</span>
    </div>
  )
}

function useIsMobile() {
  const q = '(max-width: 640px)'
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const f = () => setM(mq.matches)
    mq.addEventListener('change', f)
    return () => mq.removeEventListener('change', f)
  }, [])
  return m
}

function useClock() {
  const fmt = () => new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: profile.timezone,
  }).format(new Date())
  const [t, setT] = useState(fmt)
  useEffect(() => { const id = setInterval(() => setT(fmt()), 1000); return () => clearInterval(id) }, [])
  return t
}

const scrollTo = (e, id) => {
  e.preventDefault()
  const el = document.querySelector(id)
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.4 })
  else el?.scrollIntoView({ behavior: 'smooth' })
}

/* ---------- loader ---------- */

function Loader({ onDone }) {
  const ref = useRef(null)
  const num = useRef(null)
  const [gone, setGone] = useState(false)
  useLayoutEffect(() => {
    const o = { v: 0 }
    const tl = gsap.timeline({ onComplete: () => setGone(true) })
    tl.to(o, {
      v: 100, duration: reduced ? 0.2 : 1.8, ease: 'power2.inOut',
      onUpdate: () => { if (num.current) num.current.textContent = String(Math.round(o.v)).padStart(3, '0') },
    })
      .to('.loader-bar i', { scaleX: 1, duration: reduced ? 0.2 : 1.8, ease: 'power2.inOut' }, 0)
      .call(onDone, null, '+=0.15')
      .to(ref.current, { yPercent: -100, duration: 1, ease: 'expo.inOut' }, '<')
    return () => tl.kill()
  }, [onDone])
  if (gone) return null
  return (
    <div className="loader" ref={ref}>
      <div className="loader-top mono"><span>ARJUN K · Portfolio</span><span>Reel 2026</span></div>
      <div className="loader-num serif" ref={num}>000</div>
      <div className="loader-bottom mono">
        <span>Loading frames</span>
        <div className="loader-bar"><i /></div>
        <span>Kerala · IST</span>
      </div>
    </div>
  )
}

/* ---------- cursor: Figma-style multiplayer pointer with a trailing name tag ---------- */

function Cursor() {
  const arrow = useRef(null)
  const tag = useRef(null)
  const [label, setLabel] = useState('You')
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return
    document.documentElement.classList.add('has-cursor')
    const a = arrow.current, t = tag.current
    const ax = gsap.quickTo(a, 'x', { duration: 0.08, ease: 'power2.out' })
    const ay = gsap.quickTo(a, 'y', { duration: 0.08, ease: 'power2.out' })
    const tx = gsap.quickTo(t, 'x', { duration: 0.45, ease: 'power3.out' })
    const ty = gsap.quickTo(t, 'y', { duration: 0.45, ease: 'power3.out' })
    const move = (e) => {
      ax(e.clientX); ay(e.clientY); tx(e.clientX + 16); ty(e.clientY + 22)
      a.classList.add('on'); t.classList.add('on')
    }
    const over = (e) => {
      const el = e.target.closest('[data-cursor], a, button')
      const l = el ? (el.getAttribute('data-cursor') || 'Click') : 'You'
      setLabel(l)
      t.classList.toggle('is-action', !!el)
      a.classList.toggle('is-action', !!el)
    }
    const down = () => a.classList.add('is-down')
    const up = () => a.classList.remove('is-down')
    const out = () => { a.classList.remove('on'); t.classList.remove('on') }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerover', over)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    document.addEventListener('pointerleave', out)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      document.removeEventListener('pointerleave', out)
      document.documentElement.classList.remove('has-cursor')
    }
  }, [])
  return (
    <>
      <div className="fc-arrow" ref={arrow} aria-hidden="true">
        <svg viewBox="0 0 24 24" width="24" height="24">
          <path d="M3.2 2.4 20.4 9.6c.8.3.7 1.4-.1 1.6l-6.9 1.9-2.6 6.6c-.3.8-1.4.8-1.7 0L2.1 3.6c-.3-.8.4-1.5 1.1-1.2Z" />
        </svg>
      </div>
      <div className="fc-tag" ref={tag} aria-hidden="true">{label}</div>
    </>
  )
}

/* ---------- nav ---------- */

function Nav() {
  const [open, setOpen] = useState(false)
  const links = [['About', '#about'], ['Work', '#work'], ['Design', '#design'], ['Services', '#services'], ['Contact', '#contact']]
  return (
    <header className={`nav ${open ? 'is-open' : ''}`}>
      <a href="#top" className="nav-logo serif" onClick={(e) => { setOpen(false); scrollTo(e, '#top') }}>ARJUN K<em>.</em></a>
      <nav className="nav-links mono">
        {links.map(([l, h]) => (
          <a key={h} href={h} onClick={(e) => { setOpen(false); scrollTo(e, h) }}>{l}</a>
        ))}
        <a className="nav-cv" href={profile.cv} download>CV ↓</a>
      </nav>
      <button className="nav-burger mono" onClick={() => setOpen(!open)} aria-expanded={open}>
        {open ? 'Close' : 'Menu'}
      </button>
    </header>
  )
}

/* ---------- sections ---------- */

function Hero() {
  const time = useClock()
  const frame = useRef(null)

  // mouse parallax: photo + cutout move together, the name drifts the other way
  useEffect(() => {
    const el = frame.current
    if (reduced || window.matchMedia('(pointer: coarse)').matches) return
    const sx = gsap.quickTo('.hero-stage', 'x', { duration: 1.2, ease: 'power3' })
    const sy = gsap.quickTo('.hero-stage', 'y', { duration: 1.2, ease: 'power3' })
    const tx = gsap.quickTo('.hero-big', 'x', { duration: 1.4, ease: 'power3' })
    const ty = gsap.quickTo('.hero-big', 'y', { duration: 1.4, ease: 'power3' })
    const move = (e) => {
      const b = el.getBoundingClientRect()
      const nx = (e.clientX - b.left) / b.width - 0.5
      const ny = (e.clientY - b.top) / b.height - 0.5
      sx(nx * -18); sy(ny * -12); tx(nx * 36); ty(ny * 18)
    }
    const leave = () => { sx(0); sy(0); tx(0); ty(0) }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) }
  }, [])

  const letters = profile.name.split('')
  return (
    <section className="hero" id="top">
      <div className="hero-frame" ref={frame}>
        {/* layer 1: photo */}
        <div className="hero-stage hero-stage-bg" aria-hidden="true">
          <img src={profile.hero} alt="" className="hero-img" />
        </div>

        {/* layer 2: name + designation, sits behind the cutout; letters roll to amber on hover */}
        <div className="hero-big">
          <p className="hero-role">
            {profile.roles.map((r, i) => <span key={r} className="hr">{i > 0 && <b>✦</b>}{r}</span>)}
          </p>
          <h1 className="hero-name" aria-label={profile.name}>
            {letters.map((c, i) => (
              c === ' '
                ? <span key={i} className="hn sp">{' '}</span>
                : (
                  <span key={i} className="hn" style={{ '--i': i }}>
                    <span className="hn-roll"><span>{c}</span><span className="hn-alt" aria-hidden="true">{c}</span></span>
                  </span>
                )
            ))}
          </h1>
        </div>

        {/* layer 3: cutout of the subject, aligned to the photo */}
        <div className="hero-stage hero-stage-fg" aria-hidden="true">
          <img src={profile.heroCut} alt="" className="hero-cut" />
        </div>

        <div className="hero-fade" />
        <div className="hero-top mono">
          <span>Portfolio ® 2026</span>
          <span className="hero-rec"><i /> {profile.location} · {time} IST</span>
        </div>
        <div className="hero-copy">
          <h2 className="hero-tag"><Split text={profile.tagline} /></h2>
        </div>
        <div className="hero-bottom mono">
          <span>Ads · Packaging · AI Commercials · Workshops</span>
          <span className="hero-scroll">Scroll <span>↓</span></span>
        </div>
        <span className="sr-only">Arjun K seated in a studio office</span>
      </div>
    </section>
  )
}

/* One header pattern for every section: number + label on the left, title on a 12-col grid */
function SectionHead({ n, label, title, aside }) {
  return (
    <header className="sh">
      <div className="sh-meta" data-reveal>
        <span className="sh-n">{String(n).padStart(2, '0')}</span>
        <span className="sh-l">{label}</span>
      </div>
      <div className="sh-main">
        <Split as="h2" className="sh-title" text={title} />
        {aside && <div className="sh-aside" data-reveal>{aside}</div>}
      </div>
    </header>
  )
}

function About() {
  const kpis = [
    { to: 4, suffix: '+', label: 'Years of experience', hl: true },
    { to: 500, suffix: '+', label: 'Projects delivered' },
    { to: 50, suffix: '+', label: 'Workshops taught' },
    { to: 27, suffix: 'K+', label: 'Instagram community' },
  ]
  return (
    <section className="section about4" id="about">
      <SectionHead n={1} label="About" title={profile.bio} />
      <div className="grid12 about4-body">
        <div className="about4-main">
          <p className="about4-lead" data-reveal>
            I’m Arjun, a Creative Head, designer and video editor from Kerala. I help founders, schools and product companies get watched through
            <span className="hl"> identity, campaigns, ad films and AI-driven content</span>, and I teach the next generation of creators to do the same.
          </p>
          <div className="about4-actions" data-reveal>
            <a href="#contact" className="btn btn-light mono" onClick={(e) => scrollTo(e, '#contact')}>Start a project →</a>
            <a href={profile.cv} download className="btn mono">Download CV ↓</a>
          </div>
        </div>
      </div>
      <div className="kpis">
        {kpis.map((k) => (
          <div className={`kpi ${k.hl ? 'kpi-hl' : ''}`} key={k.label} data-reveal>
            <span className="kpi-n"><Count to={k.to} suffix={k.suffix} /></span>
            <span className="kpi-l mono">{k.label}</span>
          </div>
        ))}
      </div>
      <div className="about-brands">
        <p className="ab-label mono" data-reveal><b>✦</b> Brands I’ve worked with</p>
        <div className="logo-marquee">
          <div className="logo-track">
            {[...clients, ...clients].map((c, i) => (
              <div className={c.keep ? 'logo logo-keep' : 'logo'} key={i}><img src={c.src} alt={i < clients.length ? c.name : ''} loading="lazy" /></div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Experience() {
  return (
    <section className="section exp" id="experience">
      <SectionHead n={5} label="Experience" title="Where the work happened." />
      <ol className="exp-list">
        {experience.map((e) => (
          <li className="exp-row" key={e.company + e.role} data-reveal>
            <span className="exp-years mono">{e.years}</span>
            <div className="exp-main">
              <h3>{e.role}</h3>
              <p className="exp-co mono">{e.company} · {e.place}</p>
            </div>
            <p className="exp-text">{e.text}</p>
          </li>
        ))}
      </ol>
      <div className="toolkit" data-reveal>
        <span className="mono muted">Toolkit</span>
        <ul className="tags mono">{skills.map((s) => <li key={s}>{s}</li>)}</ul>
      </div>
    </section>
  )
}

/* Fullscreen player: grows out of the tapped card, swipe / arrows / buttons move between videos */
function VideoModal({ active, list, onClose, onNav }) {
  const box = useRef(null)
  const bg = useRef(null)
  const vid = useRef(null)
  const ui = useRef(null)
  const closing = useRef(false)
  const touch = useRef(null)
  const isOpen = !!active
  const video = active ? list[active.index] : null

  const target = () => {
    const vw = window.innerWidth, vh = window.innerHeight
    let h = vh, w = h * 9 / 16
    if (w > vw) { w = vw; h = w * 16 / 9 }
    return { left: (vw - w) / 2, top: (vh - h) / 2, width: w, height: h }
  }
  const cardFor = (i) => document.querySelector(`[data-vidx="${i}"] .vcard-media`)

  // open animation (only when the player first opens)
  useLayoutEffect(() => {
    if (!isOpen) return
    closing.current = false
    lenis?.stop()
    const from = active.card.getBoundingClientRect()
    gsap.set(box.current, { left: from.left, top: from.top, width: from.width, height: from.height, borderRadius: 18 })
    const tl = gsap.timeline()
    tl.to(bg.current, { opacity: 1, duration: 0.6, ease: 'power2.out' }, 0)
      .to(box.current, { ...target(), borderRadius: 0, duration: 0.85, ease: 'expo.inOut' }, 0)
      .fromTo(ui.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 }, 0.55)
    const r = () => !closing.current && gsap.set(box.current, target())
    window.addEventListener('resize', r)
    return () => { window.removeEventListener('resize', r); tl.kill() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  // (re)start playback whenever the video changes
  useEffect(() => {
    if (!active) return
    const v = vid.current
    v.currentTime = active.time || 0
    v.muted = false
    v.play().catch(() => { v.muted = true; v.play().catch(() => {}) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.index])

  // keyboard
  useEffect(() => {
    if (!isOpen) return
    const k = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') onNav(1)
      if (e.key === 'ArrowLeft') onNav(-1)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  const close = () => {
    if (closing.current || !active) return
    closing.current = true
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    const card = cardFor(active.index)
    const rect = card && card.getBoundingClientRect()
    const visible = rect && rect.bottom > 0 && rect.top < window.innerHeight && rect.width > 0
    const tl = gsap.timeline({ onComplete: () => { lenis?.start(); onClose() } })
    tl.to(ui.current, { opacity: 0, duration: 0.2 }, 0)
    if (visible) {
      tl.to(box.current, { left: rect.left, top: rect.top, width: rect.width, height: rect.height, borderRadius: 18, duration: 0.75, ease: 'expo.inOut' }, 0)
    } else {
      tl.to(box.current, { scale: 0.92, opacity: 0, duration: 0.45, ease: 'power2.in' }, 0)
    }
    tl.to(bg.current, { opacity: 0, duration: 0.55, ease: 'power2.in' }, 0.15)
  }

  const native = () => {
    const v = vid.current
    if (v.requestFullscreen) v.requestFullscreen().catch(() => {})
    else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen()
  }
  const onTouchStart = (e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY } }
  const onTouchEnd = (e) => {
    if (!touch.current) return
    const dx = e.changedTouches[0].clientX - touch.current.x
    const dy = e.changedTouches[0].clientY - touch.current.y
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) onNav(dx < 0 ? 1 : -1)
    else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) close()
    touch.current = null
  }

  if (!active) return null
  return (
    <div className="player" role="dialog" aria-modal="true" aria-label={video.kind}>
      <div className="player-bg" ref={bg} onClick={close}>
        <img src={video.poster} alt="" className="player-blur" />
      </div>
      <div className="player-box" ref={box} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <video ref={vid} key={video.slug} src={video.src} poster={video.poster} playsInline controls loop className="player-video" />
      </div>
      <div className="player-ui" ref={ui}>
        <span className="mono player-meta">{String(active.index + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')} · {video.kind}</span>
        <div className="player-btns">
          <button className="mono player-fs" onClick={native}>Fullscreen ⛶</button>
          <button className="mono" onClick={close}>Close ✕</button>
        </div>
      </div>
      <button className="player-nav player-prev mono" onClick={() => onNav(-1)} aria-label="Previous video">‹</button>
      <button className="player-nav player-next mono" onClick={() => onNav(1)} aria-label="Next video">›</button>
      <p className="player-hint mono">Swipe for next · Swipe down to close</p>
    </div>
  )
}

function VideoCard({ v, i, onOpen, hover }) {
  return (
    <button
      className="vcard" data-vidx={i} data-cursor="Play" aria-label={`Play ${v.kind}`}
      onClick={(e) => onOpen(e, i)}
      onMouseEnter={hover ? (e) => { e.currentTarget.querySelector('video')?.play().catch(() => {}) } : undefined}
      onMouseLeave={hover ? (e) => { const vid = e.currentTarget.querySelector('video'); if (vid) { vid.pause(); vid.currentTime = 0 } } : undefined}
    >
      <div className="vcard-media">
        <img src={v.poster} alt="" loading="lazy" draggable="false" />
        {hover && <video src={v.src} muted loop playsInline preload="none" />}
        <span className="vcard-num mono">{String(i + 1).padStart(2, '0')}</span>
        <span className="vcard-play mono">▶ Play</span>
      </div>
      <div className="vcard-meta">
        <span className="mono">{v.kind}</span>
        <span className="mono muted small">{v.tags}</span>
      </div>
    </button>
  )
}

function Work() {
  const strip = useRef(null)
  const isMobile = useIsMobile()
  const [active, setActive] = useState(null)
  const [showAll, setShowAll] = useState(false)
  const drag = useRef({ down: false, x: 0, left: 0, moved: false })

  const onDown = (e) => {
    if (e.pointerType !== 'mouse') return
    drag.current = { down: true, x: e.clientX, left: strip.current.scrollLeft, moved: false }
  }
  const onMove = (e) => {
    const d = drag.current
    if (!d.down) return
    const dx = e.clientX - d.x
    if (Math.abs(dx) > 6) { d.moved = true; strip.current.classList.add('is-drag') }
    strip.current.scrollLeft = d.left - dx
  }
  const onUp = () => { drag.current.down = false; strip.current?.classList.remove('is-drag') }
  const nudge = (dir) => strip.current?.scrollBy({ left: dir * strip.current.clientWidth * 0.7, behavior: 'smooth' })

  const [idx, setIdx] = useState(1)
  const onScroll = () => {
    const s = strip.current
    const card = s.querySelector('.vcard')
    if (!card) return
    setIdx(Math.min(videos.length, Math.round(s.scrollLeft / (card.offsetWidth + 16)) + 1))
  }

  const open = (e, i) => {
    if (drag.current.moved) { drag.current.moved = false; return }
    const media = e.currentTarget.querySelector('.vcard-media')
    const hv = media.querySelector('video')
    const time = hv && !hv.paused ? hv.currentTime : 0
    if (hv) hv.pause()
    setActive({ index: i, card: media, time })
  }
  const nav = useCallback((dir) => setActive((a) => a && ({ ...a, index: (a.index + dir + videos.length) % videos.length, time: 0 })), [])
  const shown = isMobile && !showAll ? videos.slice(0, 4) : videos

  return (
    <section className="section work" id="work">
      <SectionHead
        n={2}
        label="Selected work"
        title="Edits that earn the next second."
        aside={!isMobile && (
          <div className="work-ctrl mono">
            <span>Reel / {String(idx).padStart(2, '0')} / {String(videos.length).padStart(2, '0')}</span>
            <button onClick={() => nudge(-1)} aria-label="Previous">←</button>
            <button onClick={() => nudge(1)} aria-label="Next">→</button>
          </div>
        )}
      />
      {isMobile ? (
        <>
          <div className="vgrid">
            {shown.map((v, i) => <VideoCard key={v.slug} v={v} i={i} onOpen={open} />)}
          </div>
          {videos.length > 4 && (
            <button className="more-btn mono" onClick={() => setShowAll(!showAll)}>
              {showAll ? 'Show less ↑' : `Show all ${videos.length} videos ↓`}
            </button>
          )}
        </>
      ) : (
        <>
          <div
            className="strip" ref={strip} onScroll={onScroll}
            onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp}
          >
            {videos.map((v, i) => <VideoCard key={v.slug} v={v} i={i} onOpen={open} hover />)}
          </div>
          <p className="work-hint mono muted">Hover to preview · Click to watch fullscreen · Drag to scroll →</p>
        </>
      )}
      <VideoModal active={active} list={videos} onNav={nav} onClose={useCallback(() => setActive(null), [])} />
    </section>
  )
}

function Design() {
  const [cat, setCat] = useState('all')
  const [open, setOpen] = useState(-1)
  const [showAll, setShowAll] = useState(false)
  const touch = useRef(null)
  const list = cat === 'all' ? designs : designs.filter((d) => d.cat === cat)

  // true masonry: place each item into the currently shortest column (no column-break splitting)
  const [cols, setCols] = useState(4)
  useEffect(() => {
    const fit = () => setCols(window.innerWidth < 640 ? 1 : window.innerWidth < 1100 ? 3 : 4)
    fit(); window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])
  const columns = Array.from({ length: Math.max(cols, 1) }, () => [])
  const heights = Array(Math.max(cols, 1)).fill(0)
  list.forEach((d, i) => {
    const c = heights.indexOf(Math.min(...heights))
    columns[c].push({ d, i })
    heights[c] += d.h / d.w
  })

  useEffect(() => { ScrollTrigger.refresh() }, [cat])
  useEffect(() => {
    if (open < 0) return
    lenis?.stop()
    const k = (e) => {
      if (e.key === 'Escape') setOpen(-1)
      if (e.key === 'ArrowRight') setOpen((o) => (o + 1) % list.length)
      if (e.key === 'ArrowLeft') setOpen((o) => (o - 1 + list.length) % list.length)
    }
    window.addEventListener('keydown', k)
    return () => { window.removeEventListener('keydown', k); lenis?.start() }
  }, [open, list.length])

  const tabs = (
    <div className="tabs mono" role="tablist">
      {designCats.map((c) => (
        <button key={c.id} role="tab" aria-selected={cat === c.id} className={cat === c.id ? 'on' : ''} onClick={() => { setCat(c.id); setShowAll(false) }}>
          {c.label}<sup>{c.id === 'all' ? designs.length : designs.filter((d) => d.cat === c.id).length}</sup>
        </button>
      ))}
    </div>
  )

  return (
    <section className="section design" id="design">
      <SectionHead n={3} label="Design" title="Posters, packaging & visual systems." aside={tabs} />
      {cols === 1 ? (
        <>
          <div className="dgrid" key={cat}>
            {(showAll ? list : list.slice(0, 6)).map((d, i) => (
              <button className="dtile" key={d.src} onClick={() => setOpen(i)} aria-label={`Open ${d.cat} design`}>
                <img src={d.src} alt={`${d.cat} design`} loading="lazy" />
              </button>
            ))}
          </div>
          {list.length > 6 && (
            <button className="more-btn mono" onClick={() => setShowAll(!showAll)}>
              {showAll ? 'Show less ↑' : `Show all ${list.length} designs ↓`}
            </button>
          )}
        </>
      ) : (
      <div className="masonry" key={cat}>
        {columns.map((col, ci) => (
          <div className="masonry-col" key={ci}>
            {col.map(({ d, i }) => (
              <button className="dcard" key={d.src} data-cursor="View" onClick={() => setOpen(i)} style={{ '--i': i }}>
                <img src={d.src} alt={`${d.cat} design`} loading="lazy" width={d.w * 100} height={d.h * 100} />
              </button>
            ))}
          </div>
        ))}
      </div>
      )}
      {open >= 0 && (
        <div
          className="modal lightbox" onClick={() => setOpen(-1)} role="dialog" aria-modal="true"
          onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY } }}
          onTouchEnd={(e) => {
            if (!touch.current) return
            const dx = e.changedTouches[0].clientX - touch.current.x
            const dy = e.changedTouches[0].clientY - touch.current.y
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) setOpen((o) => (o + (dx < 0 ? 1 : -1) + list.length) % list.length)
            else if (dy > 90) setOpen(-1)
            touch.current = null
          }}
        >
          <img src={list[open].src} alt="" onClick={(e) => e.stopPropagation()} />
          <button className="lb-nav lb-prev mono" onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + list.length) % list.length) }}>←</button>
          <button className="lb-nav lb-next mono" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % list.length) }}>→</button>
          <span className="lb-count mono">{String(open + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}</span>
          <p className="player-hint mono">Swipe for next · Swipe down to close</p>
          <button className="modal-close mono" onClick={() => setOpen(-1)}>Close ✕</button>
        </div>
      )}
    </section>
  )
}

function Services() {
  return (
    <section className="section services" id="services">
      <SectionHead n={4} label="Services" title="What I can do for your brand." />
      <div className="svc-list">
        {services.map((s, i) => (
          <div className="svc" key={s.title} data-reveal>
            <span className="svc-n mono">{String(i + 1).padStart(2, '0')}</span>
            <h3>{s.title}</h3>
            <p className="svc-text">{s.text}</p>
            <ul className="tags mono">{s.items.map((it) => <li key={it}>{it}</li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  )
}

function Community() {
  const kpis = [
    { to: 27, suffix: 'K+', label: 'Instagram · @ktwo.dzins', url: creator[0].url },
    { to: 20, suffix: 'K+', label: 'YouTube · K2 Designs', url: creator[1].url },
    ...mentoring.stats.map((s) => ({ ...s })),
  ]
  return (
    <section className="section community" id="mentoring">
      <SectionHead
        n={6}
        label="Community"
        title="Teaching design to a crowd that keeps growing."
        aside={<p className="sh-note">Instagram Recognized Creator. Workshops on design, AI and content for colleges, institutes and teams.</p>}
      />
      <div className="kpis">
        {kpis.map((k) => {
          const inner = (
            <>
              <span className="kpi-n"><Count to={k.to} suffix={k.suffix} /></span>
              <span className="kpi-l mono">{k.label}{k.url && ' ↗'}</span>
            </>
          )
          return k.url
            ? <a className="kpi kpi-link" key={k.label} href={k.url} target="_blank" rel="noreferrer" data-reveal>{inner}</a>
            : <div className="kpi" key={k.label} data-reveal>{inner}</div>
        })}
      </div>
      <div className="gallery">
        {mentoring.photos.map((p, i) => (
          <figure key={p.src} className={`g g${i + 1}`}>
            <div className="parallax-wrap"><img src={p.src} alt="Arjun K at a workshop or event" loading="lazy" data-parallax /></div>
          </figure>
        ))}
      </div>
    </section>
  )
}

function Clients() {
  return (
    <section className="section clients" id="clients">
      <SectionHead
        n={7}
        label="Testimonials"
        title="What clients say after the final cut."
        aside={<a href={profile.reviewsUrl} target="_blank" rel="noreferrer" className="ul mono">All reviews on Google ↗</a>}
      />
      <div className="reviews">
        {reviews.map((r) => (
          <a key={r.name} href={profile.reviewsUrl} target="_blank" rel="noreferrer" className="review" data-reveal data-cursor="Google">
            <div className="stars" aria-label="5 stars">★★★★★</div>
            <blockquote>“{r.quote}”</blockquote>
            <div className="review-who">
              <span className="mono">{r.name}</span>
              <span className="mono muted small">{r.role}</span>
            </div>
          </a>
        ))}
      </div>
      {/* phones: two auto-scrolling rows of compact cards */}
      <div className="rv-marquee" aria-label="Client reviews">
        {[reviews.slice(0, 4), reviews.slice(3)].map((row, ri) => (
          <div className={`rv-row ${ri ? 'rv-row-b' : ''}`} key={ri}>
            <div className="rv-track">
              {[...row, ...row].map((r, i) => (
                <a key={i} href={profile.reviewsUrl} target="_blank" rel="noreferrer" className="rv-card" aria-hidden={i >= row.length}>
                  <span className="rv-stars">★★★★★</span>
                  <span className="rv-q">“{r.quote}”</span>
                  <span className="rv-who mono">{r.name} · <em>{r.role}</em></span>
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

/* Magnetic wrapper: child drifts toward the cursor when it's near */
function Magnetic({ children, strength = 0.35 }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (window.matchMedia('(pointer: coarse)').matches) return
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' })
    const move = (e) => {
      const b = el.getBoundingClientRect()
      xTo((e.clientX - (b.left + b.width / 2)) * strength)
      yTo((e.clientY - (b.top + b.height / 2)) * strength)
    }
    const leave = () => { xTo(0); yTo(0) }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) }
  }, [strength])
  return <div ref={ref} className="magnetic">{children}</div>
}

/* Kinetic marquee: speeds up and flips direction with scroll */
function KineticMarquee({ text }) {
  const track = useRef(null)
  useEffect(() => {
    let x = 0, dir = -1, raf
    const tick = () => {
      const v = lenis ? lenis.velocity : 0
      if (v) dir = v > 0 ? -1 : 1
      x += dir * (0.6 + Math.min(Math.abs(v) * 0.35, 14))
      const w = track.current.scrollWidth / 2
      if (x <= -w) x += w
      if (x > 0) x -= w
      track.current.style.transform = `translate3d(${x}px,0,0)`
      raf = requestAnimationFrame(tick)
    }
    if (!reduced) raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  const items = Array.from({ length: 6 }, () => text)
  return (
    <div className="kinetic" aria-hidden="true">
      <div className="kinetic-track" ref={track}>
        {[...items, ...items].map((t, i) => (
          <span key={i} className={i % 2 ? 'ko' : ''}>{t}<b>✦</b></span>
        ))}
      </div>
    </div>
  )
}

/* Giant wordmark: letters rise and glow as the cursor passes */
function Wordmark({ text }) {
  const wrap = useRef(null)
  const spot = useRef(null)
  useEffect(() => {
    const el = wrap.current
    const letters = [...el.querySelectorAll('.wm-l')]
    let raf = 0, mx = -9999, my = -9999
    const paint = () => {
      raf = 0
      letters.forEach((l) => {
        const b = l.getBoundingClientRect()
        const d = Math.hypot(mx - (b.left + b.width / 2), my - (b.top + b.height / 2))
        const p = Math.max(0, 1 - d / 420)
        l.style.setProperty('--p', p.toFixed(3))
      })
      const r = el.getBoundingClientRect()
      spot.current.style.transform = `translate3d(${mx - r.left}px, ${my - r.top}px, 0)`
    }
    const move = (e) => { mx = e.clientX; my = e.clientY; if (!raf) raf = requestAnimationFrame(paint) }
    const leave = () => { mx = my = -9999; if (!raf) raf = requestAnimationFrame(paint) }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); cancelAnimationFrame(raf) }
  }, [])
  return (
    <div className="wordmark" ref={wrap} aria-label={text}>
      <div className="wm-spot" ref={spot} />
      {text.split('').map((c, i) => (
        <span key={i} className={c === ' ' ? 'wm-l sp' : 'wm-l'} aria-hidden="true">{c === ' ' ? ' ' : c}</span>
      ))}
    </div>
  )
}

function BackToTop() {
  const ring = useRef(null)
  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: (s) => { if (ring.current) ring.current.style.strokeDashoffset = String(151 * (1 - s.progress)) },
    })
    return () => st.kill()
  }, [])
  return (
    <a href="#top" className="totop" onClick={(e) => scrollTo(e, '#top')} aria-label="Back to top" data-cursor="Top">
      <svg viewBox="0 0 52 52" aria-hidden="true">
        <circle cx="26" cy="26" r="24" className="totop-bg" />
        <circle cx="26" cy="26" r="24" className="totop-ring" ref={ring} />
      </svg>
      <span>↑</span>
    </a>
  )
}

function Contact() {
  const time = useClock()
  const [toast, setToast] = useState('')
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email) } catch { /* clipboard blocked */ }
    setToast('Email copied. Talk soon ✦'); setTimeout(() => setToast(''), 2200)
  }
  const links = [
    { k: 'Email', v: profile.email, onClick: copy, hint: 'Click to copy' },
    { k: 'WhatsApp', v: 'Start a chat', href: profile.whatsapp, hint: 'Opens WhatsApp' },
    ...profile.socials.map((s) => ({ k: s.label, v: s.handle, href: s.url, hint: 'Opens in new tab' })),
  ]
  return (
    <footer className="contact" id="contact">
      <KineticMarquee text="Let’s make something watchable" />

      <div className="contact-body">
        <div className="contact-left">
          <Label n={8}>Contact</Label>
          <h2 className="contact-title">
            <Split text="Got a brand that" />{' '}
            <Split className="amber" text="needs watching?" />
          </h2>
          <p className="contact-sub" data-reveal>Ad films, packaging, posters, AI commercials or a workshop for your team. Tell me what you’re making.</p>
        </div>
        <div className="contact-cta">
          <Magnetic>
            <button className="cta-orb" onClick={copy} data-cursor="Copy">
              <span className="cta-orb-text">Let’s<br />talk</span>
              <RingText text="OPEN FOR PROJECTS ✦ OPEN FOR PROJECTS ✦ " className="cta-orb-ring" />
            </button>
          </Magnetic>
        </div>
      </div>

      <ul className="contact-links">
        {links.map((l, i) => {
          const inner = (
            <>
              <span className="cl-i mono">{String(i + 1).padStart(2, '0')}</span>
              <span className="cl-k">{l.k}</span>
              <span className="cl-v">{l.v}</span>
              <span className="cl-h mono">{l.hint}</span>
              <span className="cl-arrow">↗</span>
            </>
          )
          return (
            <li key={l.k} data-reveal>
              {l.href
                ? <a className="cl" href={l.href} target="_blank" rel="noreferrer">{inner}</a>
                : <button className="cl" onClick={l.onClick}>{inner}</button>}
            </li>
          )
        })}
      </ul>

      <div className="contact-meta mono">
        <div><span className="muted">Local time</span><span className="amber">{time} IST</span></div>
        <div><span className="muted">Based in</span><span>{profile.location}</span></div>
        <div><span className="muted">Status</span><span><i className="dot" /> Open for projects</span></div>
        <div><span className="muted">Résumé</span><a href={profile.cv} download className="ul">Download CV ↓</a></div>
      </div>

      <Wordmark text="ARJUN K" />

      <div className="footer mono">
        <span>© 2026 Arjun K</span>
        <span>Designed, cut & graded by hand in Kerala</span>
        <BackToTop />
      </div>

      <div className={`toast mono ${toast ? 'on' : ''}`} role="status">{toast}</div>
    </footer>
  )
}

/* ---------- app ---------- */

export default function App() {
  const [loaded, setLoaded] = useState(false)
  const done = useCallback(() => setLoaded(true), [])

  useEffect(() => {
    if (reduced) return
    lenis = new Lenis({ duration: 1.15, smoothWheel: true })
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    lenis.stop()
    return () => { gsap.ticker.remove(raf); lenis.destroy(); lenis = null }
  }, [])

  useEffect(() => {
    if (!loaded) return
    lenis?.start()
    if (reduced) {
      gsap.set('.wi, [data-reveal], .hn, .hr, .hero-top, .hero-bottom', { clearProps: 'all', opacity: 1 })
      return
    }
    const cleanups = []
    const ctx = gsap.context(() => {
      // ---- hero intro: frame opens, photo settles, name rises behind you, tagline types up
      const tl = gsap.timeline()
      tl.from('.hero-frame', { clipPath: 'inset(14% 20% 14% 20% round 28px)', duration: 1.6, ease: 'expo.inOut' })
        .from('.hero-stage', { scale: 1.28, duration: 2.2, ease: 'expo.out' }, 0)
        .from('.hn', { yPercent: 115, duration: 1.3, ease: 'expo.out', stagger: 0.06 }, 0.55)
        .from('.hr', { opacity: 0, y: 18, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, 0.8)
        .from('.hero-tag .wi', { yPercent: 115, duration: 1, ease: 'expo.out', stagger: 0.05 }, 1.05)
        .from('.hero-top, .hero-bottom', { opacity: 0, y: 20, duration: 0.9, stagger: 0.1 }, 1.2)


      // ---- hero scroll depth: name slides up behind you faster than the photo
      const heroST = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      gsap.to('.hero-stage', { yPercent: 9, ease: 'none', scrollTrigger: heroST })
      gsap.to('.hero-big', { yPercent: -70, ease: 'none', scrollTrigger: { ...heroST } })
      gsap.to('.hero-copy, .hero-bottom', { yPercent: -60, opacity: 0, ease: 'none', scrollTrigger: { ...heroST, end: '60% top' } })

      // ---- split headings
      gsap.utils.toArray('.split').forEach((el) => {
        if (el.closest('.hero')) return
        gsap.from(el.querySelectorAll('.wi'), {
          yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.035,
          scrollTrigger: { trigger: el, start: 'top 88%' },
        })
      })

      // ---- generic reveals
      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.from(el, { y: 28, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' } })
      })

      // ---- image wipe reveals
      gsap.utils.toArray('.g').forEach((el) => {
        gsap.fromTo(el,
          { clipPath: 'inset(100% 0% 0% 0% round 18px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 85%' } })
      })

      // ---- parallax images
      gsap.utils.toArray('[data-parallax]').forEach((img) => {
        gsap.fromTo(img, { yPercent: -8, scale: 1.12 }, {
          yPercent: 8, scale: 1, ease: 'none',
          scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
        })
      })

      // ---- video cards rise in
      gsap.from('.vcard', { y: 40, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '.strip', start: 'top 85%' } })

      // ---- scroll progress bar
      gsap.to('.progress i', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } })

      // ---- divider lines draw in
      gsap.utils.toArray('.exp-row, .svc, .cl, .kpi').forEach((el) => {
        ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => el.classList.add('drawn') })
      })

    })

    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    return () => { ctx.revert(); cleanups.forEach((f) => f()); window.removeEventListener('load', refresh) }
  }, [loaded])

  return (
    <>
      <Loader onDone={done} />
      <Cursor />
      <div className="grain" aria-hidden="true" />
      <div className="progress" aria-hidden="true"><i /></div>
      <Nav />
      <main>
        <Hero />
        <About />
        <Work />
        <Design />
        <Services />
        <Experience />
        <Community />
        <Clients />
        <Contact />
      </main>
    </>
  )
}
