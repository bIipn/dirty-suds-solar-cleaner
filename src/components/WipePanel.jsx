import { useCallback, useEffect, useRef, useState } from 'react'
import { drawCleanPanel, drawDirt, dirtAmount, panelBox } from '../lib/panelArt'

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Drag across the dusty panel to clean it — the dirt is a canvas layer we erase.
export default function WipePanel({ onBook }) {
  const wrap = useRef(), clean = useRef(), dirt = useRef(), squeegee = useRef()
  const st = useRef({ base: 1, last: null, down: false, w: 0, h: 0, lastMeasure: 0, finished: false })
  const [pct, setPct] = useState(0)
  const [done, setDone] = useState(false)
  const [seed, setSeed] = useState(7)

  const finish = useCallback(() => {
    st.current.finished = true
    setPct(1)
    setDone(true)
  }, [])

  const measure = useCallback(() => {
    if (st.current.finished) return
    const p = Math.min(1, Math.max(0, 1 - dirtAmount(dirt.current) / st.current.base))
    setPct(p)
    if (p > 0.95) finish()
  }, [finish])

  // paint both layers; repaint only when the width really changes
  useEffect(() => {
    const paint = () => {
      const w = wrap.current.clientWidth, h = Math.round(w * 0.6), dpr = Math.min(window.devicePixelRatio || 1, 2)
      Object.assign(st.current, { w, h, finished: false })
      for (const c of [clean.current, dirt.current]) {
        c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.height = `${h}px`
        c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0)
      }
      drawCleanPanel(clean.current.getContext('2d'), w, h)
      drawDirt(dirt.current.getContext('2d'), w, h, seed)
      st.current.base = dirtAmount(dirt.current) || 1
      setPct(0); setDone(false)
    }
    paint()
    let lastW = wrap.current.clientWidth
    const ro = new ResizeObserver(() => {
      const w = wrap.current.clientWidth
      if (Math.abs(w - lastW) > 2) { lastW = w; paint() }
    })
    ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [seed])

  const wipe = (x0, y0, x1, y1) => {
    const g = dirt.current.getContext('2d')
    g.save()
    g.globalCompositeOperation = 'destination-out'
    g.lineCap = 'round'; g.lineJoin = 'round'
    g.lineWidth = Math.max(28, st.current.w * 0.08)
    g.shadowColor = '#000'; g.shadowBlur = g.lineWidth * 0.3
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke()
    g.restore()
  }

  const local = (e) => {
    const r = dirt.current.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  const moveSqueegee = (p, show = true) => {
    const el = squeegee.current
    el.style.transform = `translate(${p.x}px, ${p.y}px)`
    el.style.opacity = show ? 1 : 0
  }

  const onDown = (e) => {
    if (st.current.finished) return
    dirt.current.setPointerCapture(e.pointerId)
    const p = local(e)
    st.current.down = true; st.current.last = p
    wipe(p.x, p.y, p.x + 0.1, p.y)
    moveSqueegee(p)
  }
  const onMove = (e) => {
    const p = local(e)
    moveSqueegee(p, e.pointerType === 'mouse' || st.current.down)
    if (!st.current.down) return
    wipe(st.current.last.x, st.current.last.y, p.x, p.y)
    st.current.last = p
    const now = performance.now()
    if (now - st.current.lastMeasure > 140) { st.current.lastMeasure = now; measure() }
  }
  const onUp = (e) => {
    st.current.down = false
    if (e.pointerType !== 'mouse') moveSqueegee(local(e), false)
    measure()
  }

  // Keyboard-friendly: sweeps the panel row by row
  const cleanForMe = () => {
    if (st.current.finished) return
    if (reduceMotion()) {
      dirt.current.getContext('2d').clearRect(0, 0, st.current.w, st.current.h)
      return finish()
    }
    const { w, h } = st.current, { glass } = panelBox(w, h), rows = 5, dur = 2200
    const pts = []
    for (let i = 0; i < rows; i++) {
      const y = glass.y + (glass.h * (i + 0.5)) / rows
      const xs = i % 2 ? [glass.x + glass.w, glass.x] : [glass.x, glass.x + glass.w]
      pts.push({ x: xs[0], y }, { x: xs[1], y })
    }
    const t0 = performance.now()
    let prev = pts[0]
    const tick = (now) => {
      // a frame's timestamp can be a hair earlier than the click (t0), so clamp to 0
      const u = Math.min(1, Math.max(0, (now - t0) / dur)), f = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), k = f - i
      const p = { x: pts[i].x + (pts[i + 1].x - pts[i].x) * k, y: pts[i].y + (pts[i + 1].y - pts[i].y) * k }
      wipe(prev.x, prev.y, p.x, p.y); prev = p
      moveSqueegee(p)
      if (u < 1) requestAnimationFrame(tick)
      else { moveSqueegee(p, false); measure(); if (!st.current.finished) finish() }
    }
    requestAnimationFrame(tick)
  }

  return (
    <div className="wipe">
      <div ref={wrap} className={`wipe-stage${done ? ' is-done' : ''}`}>
        <canvas ref={clean} className="wipe-clean" aria-hidden="true" />
        <canvas
          ref={dirt} className="wipe-dirt"
          role="img" aria-label="A dusty solar panel. Drag across it to clean it."
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
          onPointerLeave={(e) => { if (!st.current.down) moveSqueegee(local(e), false) }}
        />
        <svg ref={squeegee} className="squeegee" viewBox="0 0 64 64" aria-hidden="true">
          <g transform="rotate(-24 32 32)">
            <rect x="8" y="30" width="48" height="7" rx="2" fill="#16181d" />
            <rect x="6" y="25" width="52" height="7" rx="2" fill="#c8d2de" stroke="#8fa0b4" />
            <rect x="29" y="4" width="6" height="22" rx="3" fill="#0044a4" />
          </g>
        </svg>
      </div>
      <div className="wipe-bar">
        <div className="wipe-meter" aria-hidden="true"><span style={{ transform: `scaleX(${pct})` }} /></div>
        <p className="wipe-readout" aria-live="polite">
          {done ? 'Spotless. That’s the whole job.' : pct > 0.02 ? `${Math.round(pct * 100)}% clean` : 'Drag across the panel to clean it.'}
        </p>
        {done ? (
          <div className="wipe-actions">
            <button type="button" className="btn btn-primary" onClick={onBook}>Book the real thing</button>
            <button type="button" className="btn btn-quiet" onClick={() => setSeed((s) => s + 1)}>Make it dirty again</button>
          </div>
        ) : (
          <div className="wipe-actions">
            <button type="button" className="btn btn-quiet" onClick={cleanForMe}>Clean it for me</button>
          </div>
        )}
      </div>
    </div>
  )
}
