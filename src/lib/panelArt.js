// Draws the clean solar panel and the layer of grime on top of it for the "wipe it clean" demo.
// Everything is drawn with code (no stock photos), from a fixed seed so it looks the same each time.

export function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function panelBox(w, h) {
  const frame = Math.max(7, w * 0.02)
  return { frame, radius: Math.max(8, w * 0.018), glass: { x: frame, y: frame, w: w - frame * 2, h: h - frame * 2 } }
}

export function drawCleanPanel(g, w, h) {
  const { radius, glass } = panelBox(w, h)
  g.clearRect(0, 0, w, h)

  // anodized aluminum frame
  const fr = g.createLinearGradient(0, 0, 0, h)
  fr.addColorStop(0, '#eef2f7'); fr.addColorStop(0.5, '#c7d1dd'); fr.addColorStop(1, '#a9b7c8')
  g.fillStyle = fr; g.beginPath(); g.roundRect(0, 0, w, h, radius); g.fill()
  g.fillStyle = '#e8eff8'; g.fillRect(glass.x, glass.y, glass.w, glass.h)

  // 10 × 6 cells
  const cols = 10, rows = 6, gap = Math.max(1.5, w * 0.0045)
  const cw = (glass.w - gap * (cols + 1)) / cols, ch = (glass.h - gap * (rows + 1)) / rows
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = glass.x + gap + c * (cw + gap), y = glass.y + gap + r * (ch + gap)
      const cg = g.createLinearGradient(x, y + ch, x + cw, y)
      cg.addColorStop(0, '#05286a'); cg.addColorStop(0.6, '#0a3b93'); cg.addColorStop(1, '#124fb6')
      g.fillStyle = cg; g.beginPath(); g.roundRect(x, y, cw, ch, Math.min(cw, ch) * 0.07); g.fill()
      g.strokeStyle = 'rgba(205,220,240,0.32)'; g.lineWidth = Math.max(0.6, w * 0.0011)
      for (let k = 1; k <= 3; k++) {
        const yy = y + (ch * k) / 4
        g.beginPath(); g.moveTo(x + 1, yy); g.lineTo(x + cw - 1, yy); g.stroke()
      }
      g.strokeStyle = 'rgba(255,255,255,0.05)'; g.lineWidth = 0.5
      for (let k = 1; k < 10; k++) {
        const xx = x + (cw * k) / 10
        g.beginPath(); g.moveTo(xx, y + 1); g.lineTo(xx, y + ch - 1); g.stroke()
      }
    }
  }

  // glass: a sky reflection band and the sun glint
  const band = g.createLinearGradient(glass.x, glass.y, glass.x + glass.w, glass.y + glass.h)
  band.addColorStop(0, 'rgba(255,255,255,0.24)'); band.addColorStop(0.3, 'rgba(255,255,255,0.04)')
  band.addColorStop(0.52, 'rgba(255,255,255,0)'); band.addColorStop(0.6, 'rgba(255,255,255,0.12)')
  band.addColorStop(0.68, 'rgba(255,255,255,0)')
  g.fillStyle = band; g.fillRect(glass.x, glass.y, glass.w, glass.h)
  const sx = glass.x + glass.w * 0.84, sy = glass.y + glass.h * 0.16
  const sun = g.createRadialGradient(sx, sy, 0, sx, sy, glass.w * 0.22)
  sun.addColorStop(0, 'rgba(255,255,255,0.6)'); sun.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = sun; g.fillRect(glass.x, glass.y, glass.w, glass.h)
}

function blob(g, x, y, rad, color) {
  const rg = g.createRadialGradient(x, y, 0, x, y, rad)
  rg.addColorStop(0, color); rg.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'))
  g.fillStyle = rg; g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
}

function birdDropping(g, r, x, y, s) {
  g.fillStyle = 'rgba(244,242,234,0.96)'
  for (let i = 0; i < 7; i++) {
    g.beginPath(); g.ellipse(x + (r() - 0.5) * s, y + (r() - 0.5) * s * 0.8, s * (0.25 + r() * 0.3), s * (0.2 + r() * 0.25), r() * 3, 0, Math.PI * 2); g.fill()
  }
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI * 2, d = s * (0.7 + r() * 0.8)
    g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, s * (0.04 + r() * 0.08), 0, Math.PI * 2); g.fill()
  }
  g.fillStyle = 'rgba(92,84,70,0.85)'
  g.beginPath(); g.ellipse(x + s * 0.05, y, s * 0.16, s * 0.11, r() * 3, 0, Math.PI * 2); g.fill()
}

function oakLeaf(g, r, x, y, s) {
  g.save(); g.translate(x, y); g.rotate(r() * Math.PI * 2)
  g.beginPath()
  for (let i = 0; i <= 64; i++) {
    const t = (i / 64) * Math.PI * 2
    const lobes = 1 + 0.16 * Math.sin(t * 7)
    const px = Math.cos(t) * s * 1.25 * lobes, py = Math.sin(t) * s * 0.55 * lobes
    i ? g.lineTo(px, py) : g.moveTo(px, py)
  }
  const lg = g.createLinearGradient(-s, 0, s, 0)
  lg.addColorStop(0, '#7a4a1f'); lg.addColorStop(1, '#b2803e')
  g.fillStyle = lg; g.fill()
  g.strokeStyle = 'rgba(70,40,15,0.6)'; g.lineWidth = Math.max(1, s * 0.05)
  g.beginPath(); g.moveTo(-s * 1.5, 0); g.lineTo(s * 1.15, 0); g.stroke()
  g.restore()
}

export function drawDirt(g, w, h, seed = 7) {
  const r = rng(seed), { glass } = panelBox(w, h)
  g.clearRect(0, 0, w, h)
  g.save()
  g.beginPath(); g.rect(glass.x, glass.y, glass.w, glass.h); g.clip()

  // dust film, heaviest along the bottom edge where runoff dries
  const film = g.createLinearGradient(0, glass.y, 0, glass.y + glass.h)
  film.addColorStop(0, 'rgba(152,130,98,0.55)'); film.addColorStop(0.7, 'rgba(134,112,82,0.68)'); film.addColorStop(1, 'rgba(108,88,62,0.86)')
  g.fillStyle = film; g.fillRect(glass.x, glass.y, glass.w, glass.h)

  // patchy buildup
  for (let i = 0; i < 240; i++) {
    const tone = r() < 0.55 ? '118,96,68' : '176,158,124'
    blob(g, glass.x + r() * glass.w, glass.y + r() * glass.h, (0.02 + r() * 0.09) * w, `rgba(${tone},${(0.05 + r() * 0.13).toFixed(3)})`)
  }
  // grit and pollen
  const grit = Math.round((w * h) / 70)
  for (let i = 0; i < grit; i++) {
    const pollen = r() < 0.08
    g.fillStyle = pollen ? `rgba(214,190,80,${0.45 + r() * 0.4})` : `rgba(${80 + r() * 60 | 0},${66 + r() * 50 | 0},${48 + r() * 40 | 0},${0.15 + r() * 0.4})`
    const s = pollen ? 0.8 + r() * 1.4 : 0.5 + r() * 1.3
    g.fillRect(glass.x + r() * glass.w, glass.y + r() * glass.h, s, s)
  }
  // dried water spots
  for (let i = 0; i < 46; i++) {
    const x = glass.x + r() * glass.w, y = glass.y + r() * glass.h, rad = (0.006 + r() * 0.02) * w
    g.strokeStyle = `rgba(96,78,54,${0.18 + r() * 0.25})`; g.lineWidth = 0.8 + r() * 1.2
    g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.stroke()
  }
  // runoff streaks
  for (let i = 0; i < 22; i++) {
    const x = glass.x + r() * glass.w, y0 = glass.y + r() * glass.h * 0.5, len = glass.h * (0.2 + r() * 0.5)
    const sg = g.createLinearGradient(0, y0, 0, y0 + len)
    sg.addColorStop(0, 'rgba(95,76,50,0)'); sg.addColorStop(1, `rgba(95,76,50,${0.12 + r() * 0.15})`)
    g.fillStyle = sg; g.fillRect(x, y0, 1.5 + r() * 3, len)
  }
  // the classics: bird droppings and a few dry oak leaves
  const bd = [[0.22, 0.3], [0.64, 0.22], [0.47, 0.68], [0.83, 0.62]]
  bd.forEach(([fx, fy]) => birdDropping(g, r, glass.x + fx * glass.w, glass.y + fy * glass.h, w * (0.018 + r() * 0.012)))
  const leaves = [[0.12, 0.78], [0.74, 0.86], [0.36, 0.12]]
  leaves.forEach(([fx, fy]) => oakLeaf(g, r, glass.x + fx * glass.w, glass.y + fy * glass.h, w * (0.028 + r() * 0.012)))
  g.restore()
}

// How much grime is left: total alpha of a tiny copy of the dirt layer
let probe
export function dirtAmount(canvas) {
  probe ??= Object.assign(document.createElement('canvas'), { width: 96, height: 58 })
  const g = probe.getContext('2d', { willReadFrequently: true })
  g.clearRect(0, 0, 96, 58)
  g.drawImage(canvas, 0, 0, 96, 58)
  const d = g.getImageData(0, 0, 96, 58).data
  let sum = 0
  for (let i = 3; i < d.length; i += 4) sum += d[i]
  return sum
}
