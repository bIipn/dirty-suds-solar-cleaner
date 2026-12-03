// The 3D stage: lighting, soft shadow, and fitting the logo to any screen.
import { Component, useEffect, useRef, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import LogoModel, { LAYOUT_BOUNDS } from './LogoModel'
import logoFull from '../../assets/logo-full.png' // flat logo, shown if a device can't do WebGL

const lowPower = typeof window !== 'undefined' &&
  (window.innerWidth < 760 || (navigator.hardwareConcurrency || 8) <= 4)
const QUALITY = lowPower ? 'low' : 'high'

function useReducedMotion() {
  const q = '(prefers-reduced-motion: reduce)'
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const on = () => setReduced(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return reduced
}

function Stage({ reduced }) {
  const { size, viewport } = useThree()
  const layout = size.width / size.height < 1.15 ? 'stacked' : 'wide'
  const b = LAYOUT_BOUNDS[layout]
  const w = b.maxX - b.minX, h = b.maxY - b.minY
  const s = Math.min((viewport.width * 0.9) / w, (viewport.height * 0.8) / h)
  const cx = (b.minX + b.maxX) / 2, cy = (b.minY + b.maxY) / 2
  const floorY = (b.minY - cy) * s - 0.5 * s

  return (
    <>
      <group scale={s} position={[-cx * s, -cy * s + 0.1 * s, 0]}>
        <LogoModel layout={layout} reduced={reduced} quality={QUALITY} />
      </group>
      <ContactShadows
        position={[0, floorY, 0]} scale={w * s * 1.25} far={h * s * 0.9}
        blur={3} opacity={0.24} resolution={QUALITY === 'high' ? 512 : 256} color="#0b3274"
      />
    </>
  )
}

class WebGLBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

export default function LogoScene() {
  const wrap = useRef()
  const [visible, setVisible] = useState(true)
  const reduced = useReducedMotion()

  // stop rendering when the hero is scrolled out of view (saves battery)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 })
    io.observe(wrap.current)
    return () => io.disconnect()
  }, [])

  const fallback = <img className="logo-fallback" src={logoFull} alt="Dirty Suds Solar Cleaning" />

  return (
    <div ref={wrap} className="logo-stage" role="img" aria-label="Dirty Suds Solar Cleaning logo">
      <WebGLBoundary fallback={fallback}>
        <Canvas
          frameloop={visible ? 'always' : 'never'}
          dpr={[1, QUALITY === 'high' ? 2 : 1.5]}
          camera={{ position: [0, 0.9, 12], fov: 32 }}
          gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping, powerPreference: 'high-performance' }}
          onCreated={({ camera }) => camera.lookAt(0, -0.3, 0)}
        >
          <ambientLight intensity={0.45} />
          <directionalLight position={[4, 6, 6]} intensity={1.5} />
          <directionalLight position={[-6, 2, 3]} intensity={0.5} color="#bfe6ff" />
          <Environment resolution={256} frames={1}>
            <color attach="background" args={['#33557f']} />
            <Lightformer intensity={2.4} position={[0, 6, 3]} rotation-x={Math.PI / 2} scale={[12, 5, 1]} />
            <Lightformer intensity={1.6} position={[-7, 1.5, 3]} rotation-y={Math.PI / 2} scale={[3, 9, 1]} />
            <Lightformer intensity={1.1} position={[7, 2, 2]} rotation-y={-Math.PI / 2} scale={[3, 7, 1]} />
            <Lightformer form="ring" intensity={0.9} position={[0, 1, 9]} scale={3.5} />
            <Lightformer intensity={0.7} color="#9fdcff" position={[0, -5, 4]} rotation-x={-Math.PI / 2} scale={[12, 4, 1]} />
          </Environment>
          <Stage reduced={reduced} />
        </Canvas>
      </WebGLBoundary>
    </div>
  )
}
