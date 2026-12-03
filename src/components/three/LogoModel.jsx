// The Dirty Suds logo, rebuilt as real 3D geometry (not a flat image on a card).
// Coordinates come from the original PNG: 150px in the logo = 1 unit here,
// with (735px, 545px) — the gap between the wordmark and the drop — as the origin.
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import { Font } from 'three/examples/jsm/loaders/FontLoader.js'
import latoBlack from '../../fonts/lato-black.typeface.json'
import latoBold from '../../fonts/lato-bold.typeface.json'

// Colors sampled straight from the logo PNG
export const BRAND = {
  ink: '#050507',
  panel: '#0044a4',
  panelLight: '#0a5ccc',
  dropTop: '#0b74e4',
  dropBottom: '#02c6fd',
  cyan: '#04bbfc',
  limeBright: '#b6ec1c',
  lime: '#9ae104',
  green: '#78bd00',
  grout: '#f4f8ff',
}

// Overall size of each arrangement (used to fit the logo to any screen)
export const LAYOUT_BOUNDS = {
  wide: { minX: -4.65, maxX: 4.7, minY: -2.5, maxY: 2.72 },
  stacked: { minX: -2.95, maxX: 2.95, minY: -4.62, maxY: 2.72 },
}
const EMBLEM_SHIFT_STACKED = -1.78 // slide the emblem over so it centers above the words
// Three's text "size" is 1/1.389 of an em, so convert from measured em sizes
const EM = 1 / 1.389
const LINE_WIDTH = 4.52 // both lines are 678px wide in the logo

// ---------- small math helpers ----------
const clamp01 = (x) => Math.min(1, Math.max(0, x))
const prog = (t, delay, dur) => clamp01((t - delay) / dur)
const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3)
const easeOutBack = (x) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2)
const easeOutBounce = (x) => {
  const n = 7.5625, d = 2.75
  if (x < 1 / d) return n * x * x
  if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75
  if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375
  return n * (x -= 2.625 / d) * x + 0.984375
}

// Track the mouse/finger across the whole window, not just over the canvas
const pointer = { x: 0, y: 0 }
if (typeof window !== 'undefined') {
  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1
  }, { passive: true })
}

// ---------- geometry builders ----------
function roundedRectShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y)
  return s
}

// Flat 0→1 UVs across the front face so a texture fits each solar cell exactly
function planarUVs(geo) {
  geo.computeBoundingBox()
  const { min, max } = geo.boundingBox, pos = geo.attributes.position, uv = geo.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) - min.x) / (max.x - min.x), (pos.getY(i) - min.y) / (max.y - min.y))
  }
  uv.needsUpdate = true
  return geo
}

function buildWordmark() {
  const depth = 0.14
  const make = (font, str, size) => {
    const g = new TextGeometry(str, {
      font, size, depth, curveSegments: 10,
      bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.006, bevelSegments: 3,
    })
    g.translate(0, 0, -depth / 2)
    g.computeBoundingBox()
    return g
  }
  const dirty = make(new Font(latoBlack), 'Dirty', 1.06 * EM) // 159px em in the logo
  const suds = make(new Font(latoBlack), 'Suds', 1.06 * EM)
  const solar = make(new Font(latoBold), 'Solar Cleaning', 0.747 * EM) // 112px em
  const w = (g) => g.boundingBox.max.x - g.boundingBox.min.x
  const gap = Math.max(0.06, LINE_WIDTH - w(dirty) - w(suds)) // logo's word space is tighter than the font's
  const line1 = w(dirty) + gap + w(suds)
  const line2Scale = line1 / w(solar) // both lines end flush, like the logo
  return { dirty, suds, solar, gap, line1, line2Scale, wDirty: w(dirty) }
}

function buildDroplet() {
  // Teardrop profile: pointed tip on top, round belly at the bottom
  const pts = []
  for (let i = 0; i <= 80; i++) {
    const t = (i / 80) * Math.PI
    const r = Math.sin(t) * Math.pow(Math.sin(t / 2), 1.15)
    pts.push(new THREE.Vector2(Math.max(r, 1e-4), Math.cos(t)))
  }
  const geo = new THREE.LatheGeometry(pts.reverse(), 72)
  // Blue → cyan gradient, top to bottom, like the logo drop
  const pos = geo.attributes.position, col = new Float32Array(pos.count * 3)
  const a = new THREE.Color(BRAND.dropTop), b = new THREE.Color(BRAND.dropBottom), c = new THREE.Color()
  for (let i = 0; i < pos.count; i++) {
    const u = THREE.MathUtils.smoothstep((1 - pos.getY(i)) / 2, 0.05, 0.95)
    c.copy(a).lerp(b, u).toArray(col, i * 3)
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))

  // The white shine streak down the drop's left side, as a tapered tube on the surface
  const phi = -0.95
  const curvePts = []
  for (let i = 0; i <= 12; i++) {
    const t = Math.PI * (0.3 + 0.46 * (i / 12))
    const r = Math.sin(t) * Math.pow(Math.sin(t / 2), 1.15) * 1.03
    curvePts.push(new THREE.Vector3(r * Math.sin(phi), Math.cos(t), r * Math.cos(phi)))
  }
  const curve = new THREE.CatmullRomCurve3(curvePts)
  const tubeSeg = 64, radSeg = 8
  const shine = new THREE.TubeGeometry(curve, tubeSeg, 0.04, radSeg, false)
  const sp = shine.attributes.position, p = new THREE.Vector3(), v = new THREE.Vector3()
  for (let i = 0; i < sp.count; i++) {
    const u = Math.floor(i / (radSeg + 1)) / tubeSeg
    curve.getPointAt(u, p)
    v.fromBufferAttribute(sp, i).sub(p).multiplyScalar(Math.pow(Math.sin(Math.PI * u), 0.8) + 0.05).add(p)
    sp.setXYZ(i, v.x, v.y, v.z)
  }
  return { geo, shine }
}

function buildSwoosh() {
  // A tapered crescent around the panel: hairline at both tips, fattest on the right
  const R = 2.9, maxW = 0.42, a0 = THREE.MathUtils.degToRad(198), span = THREE.MathUtils.degToRad(266)
  const outer = [], inner = []
  for (let i = 0; i <= 180; i++) {
    const u = i / 180, a = a0 + span * u
    const w = maxW * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 1.5) + 0.012
    outer.push(new THREE.Vector2(Math.cos(a) * (R + w / 2), Math.sin(a) * (R + w / 2)))
    inner.push(new THREE.Vector2(Math.cos(a) * (R - w / 2), Math.sin(a) * (R - w / 2)))
  }
  const depth = 0.07
  const geo = new THREE.ExtrudeGeometry(new THREE.Shape([...outer, ...inner.reverse()]), {
    depth, steps: 1, curveSegments: 1,
    bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.006, bevelSegments: 3,
  })
  geo.translate(0, 0, -depth / 2)
  const pos = geo.attributes.position, col = new Float32Array(pos.count * 3)
  const s0 = new THREE.Color(BRAND.limeBright), s1 = new THREE.Color(BRAND.green), s2 = new THREE.Color(BRAND.lime), c = new THREE.Color()
  for (let i = 0; i < pos.count; i++) {
    let d = Math.atan2(pos.getY(i), pos.getX(i)) - a0
    d = ((d % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
    const u = Math.min(d / span, 1)
    if (u < 0.55) c.copy(s0).lerp(s1, u / 0.55); else c.copy(s1).lerp(s2, (u - 0.55) / 0.45)
    c.toArray(col, i * 3)
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  return geo
}

function buildSparkle() {
  const s = new THREE.Shape(), k = 0.16
  s.moveTo(0, 1)
  s.quadraticCurveTo(k, k, 1, 0)
  s.quadraticCurveTo(k, -k, 0, -1)
  s.quadraticCurveTo(-k, -k, -1, 0)
  s.quadraticCurveTo(-k, k, 0, 1)
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.2, curveSegments: 16,
    bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.05, bevelSegments: 3,
  })
  g.center()
  return g
}

function makeCellTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 192
  const g = c.getContext('2d')
  const grad = g.createLinearGradient(0, c.height, c.width, 0)
  grad.addColorStop(0, '#003a8f'); grad.addColorStop(0.6, BRAND.panel); grad.addColorStop(1, BRAND.panelLight)
  g.fillStyle = grad; g.fillRect(0, 0, c.width, c.height)
  // the lighter diagonal facet every cell has in the logo
  g.fillStyle = 'rgba(90,160,255,0.2)'
  g.beginPath(); g.moveTo(c.width * 0.42, 0); g.lineTo(c.width, 0); g.lineTo(c.width, c.height * 0.58); g.closePath(); g.fill()
  // faint silicon-cell grid
  g.strokeStyle = 'rgba(255,255,255,0.07)'; g.lineWidth = 1
  for (let x = 32; x < c.width; x += 32) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, c.height); g.stroke() }
  for (let y = 32; y < c.height; y += 32) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(c.width, y + 0.5); g.stroke() }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

// Soap-bubble look: milky white core, cyan rim, a curved highlight, a hint of rainbow
const bubbleShader = {
  uniforms: {
    uRim: { value: new THREE.Color(BRAND.cyan) },
    uCore: { value: new THREE.Color('#f7fcff') },
    uTime: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec3 vN; varying vec3 vV;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vN = normalize(normalMatrix * normal);
      vV = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 uRim; uniform vec3 uCore; uniform float uTime;
    varying vec3 vN; varying vec3 vV;
    void main() {
      vec3 n = normalize(vN);
      float f = 1.0 - clamp(dot(n, normalize(vV)), 0.0, 1.0);
      float rim = smoothstep(0.30, 0.62, f);
      vec3 irid = 0.5 + 0.5 * cos(6.2831 * (f * 0.9 + vec3(0.0, 0.33, 0.67) + uTime * 0.05));
      vec3 col = mix(uCore, uRim, rim);
      col = mix(col, irid, 0.16 * smoothstep(0.15, 0.5, f) * (1.0 - rim));
      float h = dot(n, normalize(vec3(-0.55, 0.62, 0.56)));
      float arc = smoothstep(0.80, 0.88, h) * (1.0 - smoothstep(0.93, 0.985, h));
      col = mix(col, vec3(1.0), arc);
      gl_FragColor = vec4(col, mix(0.94, 1.0, rim));
      #include <colorspace_fragment>
    }`,
}

// Bubbles that pop in, bob, and float up as "suds"
const BUBBLES = [
  { p: [1.78, 1.73, 0.3], r: 0.36, delay: 1.0, phase: 0 },
  { p: [2.35, 2.43, 0.05], r: 0.21, delay: 1.12, phase: 2.1 },
  { p: [2.82, 2.05, 0.18], r: 0.235, delay: 1.22, phase: 4.2 },
]
const RISING = Array.from({ length: 6 }, (_, i) => ({
  x: 0.4 + ((i * 0.37) % 1) * 3.3,
  z: -0.7 + ((i * 0.61) % 1) * 1.6,
  r: 0.065 + ((i * 0.29) % 1) * 0.07,
  speed: 0.32 + ((i * 0.53) % 1) * 0.25,
  offset: (i * 0.77) % 1,
}))

export default function LogoModel({ layout = 'wide', reduced = false, quality = 'high' }) {
  const word = useMemo(buildWordmark, [])
  const drop = useMemo(buildDroplet, [])
  const swooshGeo = useMemo(buildSwoosh, [])
  const sparkleGeo = useMemo(buildSparkle, [])
  const cellTex = useMemo(makeCellTexture, [])
  const bubbleGeo = useMemo(() => new THREE.SphereGeometry(1, 48, 32), [])
  const bubbleMat = useMemo(() => new THREE.ShaderMaterial({ ...bubbleShader, uniforms: THREE.UniformsUtils.clone(bubbleShader.uniforms), transparent: true, depthWrite: false }), [])

  // Solar panel: 3 × 4 cells on a white backing, like the logo
  const panel = useMemo(() => {
    const cols = 3, rows = 4, cw = 0.95, ch = 0.68, gap = 0.085
    const W = cols * cw + (cols - 1) * gap, H = rows * ch + (rows - 1) * gap
    const cellGeo = planarUVs(new THREE.ExtrudeGeometry(roundedRectShape(cw, ch, 0.06), {
      depth: 0.05, curveSegments: 6, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2,
    }))
    const backGeo = new THREE.ExtrudeGeometry(roundedRectShape(W + 0.17, H + 0.17, 0.09), {
      depth: 0.07, curveSegments: 8, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3,
    })
    backGeo.translate(0, 0, -0.085)
    const cells = []
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const mat = new THREE.MeshPhysicalMaterial({
        map: cellTex, roughness: 0.2, metalness: 0.15, clearcoat: 0.6, clearcoatRoughness: 0.08, envMapIntensity: 0.55,
        emissive: new THREE.Color('#8fd3ff'), emissiveIntensity: 0,
      })
      cells.push({ x: -W / 2 + cw / 2 + c * (cw + gap), y: H / 2 - ch / 2 - r * (ch + gap), row: r, col: c, mat })
    }
    return { cells, cellGeo, backGeo }
  }, [cellTex])

  const refs = {
    root: useRef(), wordmark: useRef(), lines: [useRef(), useRef(), useRef()],
    emblem: useRef(), panel: useRef(), drop: useRef(), swooshIn: useRef(), swooshSpin: useRef(),
    sparkle: useRef(), bubbles: BUBBLES.map(() => useRef()), rising: RISING.map(() => useRef()),
  }
  const anim = useRef({ t0: null, spin: 0, spinTarget: 0, sw: 0, swTarget: 0, pop: -10 })

  useEffect(() => () => {
    document.body.style.cursor = ''
  }, [])

  useFrame((state, dt) => {
    const a = anim.current
    // Our own clock, capped per frame: the first frames stall while shaders compile,
    // and a raw clock would jump past the whole build-in before anyone sees it.
    a.t0 ??= 0
    const t = (a.t = (a.t ?? 0) + Math.min(dt, 1 / 30))
    const T = reduced ? 99 : t // reduced motion: skip the build-in, everything starts in place
    bubbleMat.uniforms.uTime.value = t

    // ---- build-in sequence (runs once on load) ----
    const pPanel = easeOutBack(prog(T, 0.05, 0.9))
    refs.panel.current.scale.setScalar(Math.max(pPanel, 0.001))
    refs.panel.current.rotation.x = -0.18 - (1 - easeOutCubic(prog(T, 0.05, 1.0))) * 1.3

    const pSw = easeOutCubic(prog(T, 0.35, 1.3))
    refs.swooshIn.current.scale.setScalar(Math.max(0.55 + 0.45 * pSw, 0.001) * (pSw > 0 ? 1 : 0.001))
    refs.swooshIn.current.rotation.z = (1 - pSw) * -2.6

    const pDrop = prog(T, 0.55, 1.0)
    refs.drop.current.position.y = 1.03 + (1 - easeOutBounce(pDrop)) * 3.4
    refs.drop.current.visible = pDrop > 0

    BUBBLES.forEach((b, i) => {
      const k = easeOutBack(prog(T, b.delay, 0.55))
      const sincePop = t - a.pop - i * 0.06
      const pop = sincePop >= 0 && sincePop < 0.9 ? (sincePop < 0.12 ? 1 - sincePop / 0.12 : easeOutBack(prog(sincePop, 0.25, 0.6))) : 1
      const breathe = reduced ? 1 : 1 + Math.sin(t * 2 + b.phase) * 0.03
      const m = refs.bubbles[i].current
      m.scale.setScalar(Math.max(b.r * k * pop * breathe, 0.0001))
      m.position.y = b.p[1] + (reduced ? 0 : Math.sin(t * 1.5 + b.phase) * 0.06)
    })

    const pSp = easeOutBack(prog(T, 1.35, 0.5))
    const twinkle = reduced ? 1 : 0.85 + 0.3 * Math.pow(Math.max(0, Math.sin(t * 2.3)), 6)
    refs.sparkle.current.scale.setScalar(Math.max(0.2 * pSp * twinkle, 0.0001))
    if (!reduced) refs.sparkle.current.rotation.z += dt * 0.6

    refs.lines.forEach((l, i) => {
      const k = easeOutCubic(prog(T, 0.15 + i * 0.12, 0.8))
      l.current.position.y = l.current.userData.y - (1 - k) * 0.5
      l.current.scale.z = Math.max(k, 0.001) // letters "extrude" out of the page
      l.current.visible = k > 0
    })

    // ---- always-on motion ----
    if (!reduced) {
      // the swoosh sways around its logo pose (a full orbit happens on tap)
      a.sw = THREE.MathUtils.damp(a.sw, a.swTarget, 2.2, dt)
      refs.swooshSpin.current.rotation.z = Math.sin(t * 0.55) * 0.3 + a.sw
      refs.drop.current.rotation.z = Math.sin(t * 1.3) * 0.035
      RISING.forEach((b, i) => {
        const u = (t * b.speed * 0.25 + b.offset) % 1
        const m = refs.rising[i].current
        m.position.set(b.x + Math.sin(t * 1.7 + i) * 0.08, -1.4 + u * 4.6, b.z)
        m.scale.setScalar(b.r * Math.sin(Math.PI * u) * clamp01((T - 1.6) / 0.8) + 0.0001)
      })
    }

    // tap → wobble jiggle on the drop
    const sinceTap = t - a.pop
    const jig = sinceTap >= 0 && sinceTap < 1.4 ? Math.sin(sinceTap * 18) * Math.exp(-sinceTap * 4) * 0.12 : 0
    refs.drop.current.scale.set(1.115 * (1 - jig * 0.6), 1.275 * (1 + jig), 0.92 * (1 - jig * 0.6))

    // the "just cleaned" glint that sweeps across the panel every few seconds
    const sweep = reduced ? -1 : ((t + 3.2) % 5.5) / 1.1
    panel.cells.forEach((c) => {
      const d = (c.col / 2) * 0.55 + (c.row / 3) * 0.45
      const x = sweep * 1.4 - 0.2 - d
      const k = Math.max(0, 1 - Math.abs(x) / 0.22)
      c.mat.emissiveIntensity = k * k * 0.9
    })

    // ---- follow the pointer, float, spin on tap, tilt away on scroll ----
    a.spin = THREE.MathUtils.damp(a.spin, a.spinTarget, 3, dt)
    const scroll = typeof window !== 'undefined' ? Math.min(window.scrollY / window.innerHeight, 1.2) : 0
    const idle = reduced ? 0 : Math.sin(t * 0.45) * 0.1
    const root = refs.root.current
    root.rotation.y = THREE.MathUtils.damp(root.rotation.y, pointer.x * (reduced ? 0.12 : 0.32) + idle + a.spin, 4, dt)
    root.rotation.x = THREE.MathUtils.damp(root.rotation.x, pointer.y * 0.12 + 0.03 + scroll * 0.35, 4, dt)
    root.position.y = reduced ? 0 : Math.sin(t * 1.1) * 0.07
  })

  const stacked = layout === 'stacked'
  // wide: words on the left, flush against the drop. stacked: emblem on top, words centered under it
  const x0 = stacked ? -word.line1 / 2 : -0.06 - word.line1
  const y1 = stacked ? -3.56 : -0.18
  const y2 = stacked ? -4.39 : -1.013
  const lineDefs = [
    { geo: word.dirty, x: x0 - word.dirty.boundingBox.min.x, y: y1, s: 1 },
    { geo: word.suds, x: x0 + word.wDirty + word.gap - word.suds.boundingBox.min.x, y: y1, s: 1 },
    { geo: word.solar, x: x0 - word.solar.boundingBox.min.x * word.line2Scale, y: y2, s: word.line2Scale },
  ]

  return (
    <group
      ref={refs.root}
      onPointerDown={(e) => {
        // tap/click: full spin, bubbles pop and re-inflate, the drop wobbles
        e.stopPropagation()
        anim.current.spinTarget += Math.PI * 2
        anim.current.swTarget -= Math.PI * 2
        anim.current.pop = anim.current.t ?? 0
      }}
      onPointerOver={() => { document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = '' }}
    >
      <group ref={refs.wordmark}>
        {lineDefs.map((l, i) => (
          <mesh key={i} ref={refs.lines[i]} geometry={l.geo} position={[l.x, l.y, 0]} scale={[l.s, l.s, 1]} userData={{ y: l.y }}>
            <meshStandardMaterial color={BRAND.ink} roughness={0.38} metalness={0} envMapIntensity={0.22} />
          </mesh>
        ))}
      </group>

      <group ref={refs.emblem} position={[stacked ? EMBLEM_SHIFT_STACKED : 0, 0, 0]}>
        <group ref={refs.panel} position={[2.02, -0.68, -0.1]} rotation={[-0.18, 0.32, -0.22]}>
          <mesh geometry={panel.backGeo}>
            <meshStandardMaterial color={BRAND.grout} roughness={0.35} metalness={0.1} />
          </mesh>
          {panel.cells.map((c, i) => (
            <mesh key={i} geometry={panel.cellGeo} material={c.mat} position={[c.x, c.y, -0.012]} />
          ))}
        </group>

        <group position={[1.78, -0.13, 0]} rotation={[0, 0, 0.3]}>
          <group rotation={[-0.95, 0, 0]}>
            <group ref={refs.swooshIn}>
              <mesh ref={refs.swooshSpin} geometry={swooshGeo}>
                <meshPhysicalMaterial vertexColors roughness={0.22} clearcoat={1} clearcoatRoughness={0.08} emissive="#4f9a00" emissiveIntensity={0.14} />
              </mesh>
            </group>
          </group>
        </group>

        <group ref={refs.drop} position={[0.84, 1.03, 0.6]}>
          <mesh geometry={drop.geo}>
            <meshPhysicalMaterial
              vertexColors roughness={0.07} clearcoat={1} clearcoatRoughness={0.03}
              envMapIntensity={1} emissive="#0596f2" emissiveIntensity={0.3}
            />
          </mesh>
          <mesh geometry={drop.shine}>
            <meshBasicMaterial color="#ffffff" transparent opacity={0.92} toneMapped={false} />
          </mesh>
        </group>

        {BUBBLES.map((b, i) => (
          <mesh key={i} ref={refs.bubbles[i]} geometry={bubbleGeo} material={bubbleMat} position={b.p} renderOrder={2} />
        ))}
        {RISING.map((b, i) => (
          <mesh key={`r${i}`} ref={refs.rising[i]} geometry={bubbleGeo} material={bubbleMat} scale={0.0001} renderOrder={2} />
        ))}

        <mesh ref={refs.sparkle} geometry={sparkleGeo} position={[2.43, 1.67, 0.4]}>
          <meshStandardMaterial color={BRAND.cyan} emissive={BRAND.cyan} emissiveIntensity={0.35} roughness={0.3} />
        </mesh>
      </group>
    </group>
  )
}
