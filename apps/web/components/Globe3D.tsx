'use client'

import { useRef, useEffect, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Sphere } from '@react-three/drei'
import * as THREE from 'three'

function Earth() {
  const meshRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.1
    }
  })

  return (
    <Sphere
      ref={meshRef}
      args={[2, 64, 64]}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      scale={hovered ? 1.05 : 1}
    >
      <meshStandardMaterial
        color="#1e40af"
        roughness={0.7}
        metalness={0.2}
      />
    </Sphere>
  )
}

function DataPoints() {
  const pointsRef = useRef<THREE.Points>(null)
  
  useEffect(() => {
    if (!pointsRef.current) return

    const geometry = pointsRef.current.geometry
    const positions = geometry.attributes.position.array as Float32Array
    const colors = new Float32Array(positions.length)

    for (let i = 0; i < positions.length; i += 3) {
      // Random colors for data points
      const hue = Math.random()
      const color = new THREE.Color().setHSL(hue, 0.8, 0.6)
      colors[i] = color.r
      colors[i + 1] = color.g
      colors[i + 2] = color.b
    }

    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  }, [])

  // Generate random points on sphere surface
  const points = new Float32Array(300)
  for (let i = 0; i < 100; i++) {
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    const radius = 2.05

    points[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
    points[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
    points[i * 3 + 2] = radius * Math.cos(phi)
  }

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={points.length / 3}
          array={points}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        vertexColors
        transparent
        opacity={0.8}
      />
    </points>
  )
}

export default function Globe3D() {
  return (
    <div className="w-full h-full">
      <Canvas camera={{ position: [0, 0, 6], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        
        <Earth />
        <DataPoints />
        
        <OrbitControls
          enableZoom={true}
          enablePan={false}
          minDistance={4}
          maxDistance={10}
          autoRotate
          autoRotateSpeed={0.5}
        />
        
        <color attach="background" args={['#0a0a0a']} />
      </Canvas>
    </div>
  )
}
