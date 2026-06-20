import { useEffect, useRef } from "react"
import * as THREE from "three"
import "./Hyperspeed.css"

const DEFAULT_EFFECT_OPTIONS = {
  length: 420,
  roadWidth: 10,
  lanesPerRoad: 3,
  fov: 88,
  speedUp: 2.2,
  colors: {
    roadColor: 0x080808,
    background: 0x000000,
    leftCars: [0xd856bf, 0x6750a2, 0xc247ac],
    rightCars: [0x03b3c3, 0x0e5ea5, 0x324555],
    sticks: 0x03b3c3,
  },
}

const randomFrom = (value) => (Array.isArray(value) ? value[Math.floor(Math.random() * value.length)] : value)

function createRoad(options) {
  const group = new THREE.Group()
  const roadMaterial = new THREE.MeshBasicMaterial({
    color: options.colors.roadColor,
    transparent: true,
    opacity: 0.92,
  })

  const roadGeometry = new THREE.PlaneGeometry(options.roadWidth * 2.35, options.length, 1, 1)
  const road = new THREE.Mesh(roadGeometry, roadMaterial)
  road.rotation.x = -Math.PI / 2
  road.position.z = -options.length / 2
  group.add(road)

  const lineMaterial = new THREE.LineBasicMaterial({
    color: 0x131318,
    transparent: true,
    opacity: 0.9,
  })

  for (let lane = -options.lanesPerRoad; lane <= options.lanesPerRoad; lane += 1) {
    const x = lane * (options.roadWidth / options.lanesPerRoad)
    const points = [
      new THREE.Vector3(x, 0.025, 0),
      new THREE.Vector3(x, 0.025, -options.length),
    ]
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), lineMaterial))
  }

  return group
}

function createLightStreaks(options, side) {
  const group = new THREE.Group()
  const colorSet = side < 0 ? options.colors.leftCars : options.colors.rightCars

  for (let i = 0; i < 46; i += 1) {
    const color = new THREE.Color(randomFrom(colorSet))
    const material = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
    })
    const length = 8 + Math.random() * 54
    const xBase = side * (1.2 + Math.random() * options.roadWidth)
    const y = 0.24 + Math.random() * 0.32
    const z = -Math.random() * options.length
    const points = [new THREE.Vector3(xBase, y, z), new THREE.Vector3(xBase, y, z - length)]
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), material)
    line.userData = {
      speed: (side < 0 ? 58 : 132) + Math.random() * 42,
      length,
      side,
      xBase,
      y,
    }
    group.add(line)
  }

  return group
}

function createSideSticks(options) {
  const group = new THREE.Group()
  const material = new THREE.LineBasicMaterial({
    color: options.colors.sticks,
    transparent: true,
    opacity: 0.86,
    blending: THREE.AdditiveBlending,
  })

  for (let i = 0; i < 58; i += 1) {
    const side = i % 2 === 0 ? -1 : 1
    const x = side * (options.roadWidth + 2.4 + Math.random() * 1.4)
    const z = -Math.random() * options.length
    const height = 1.2 + Math.random() * 1.8
    const points = [new THREE.Vector3(x, 0, z), new THREE.Vector3(x, height, z)]
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), material)
    line.userData = { speed: 78 + Math.random() * 36 }
    group.add(line)
  }

  return group
}

export default function Hyperspeed({ effectOptions = DEFAULT_EFFECT_OPTIONS }) {
  const containerRef = useRef(null)
  const appRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined

    const options = {
      ...DEFAULT_EFFECT_OPTIONS,
      ...effectOptions,
      colors: { ...DEFAULT_EFFECT_OPTIONS.colors, ...effectOptions.colors },
    }

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(options.colors.background, 0)
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.fog = new THREE.Fog(options.colors.background, 18, options.length * 0.95)

    const camera = new THREE.PerspectiveCamera(options.fov, 1, 0.1, 1000)
    camera.position.set(0, 7.8, 8)
    camera.lookAt(0, 0.15, -72)

    const road = createRoad(options)
    const leftLights = createLightStreaks(options, -1)
    const rightLights = createLightStreaks(options, 1)
    const sticks = createSideSticks(options)
    scene.add(road, leftLights, rightLights, sticks)

    let frameId = 0
    let targetBoost = 0
    let boost = 0
    const clock = new THREE.Clock()

    const resize = () => {
      const width = Math.max(1, container.clientWidth)
      const height = Math.max(1, container.clientHeight)
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    }

    const moveLine = (line, delta, speed) => {
      const position = line.geometry.attributes.position
      for (let index = 0; index < position.count; index += 1) {
        const z = position.getZ(index) + delta * speed * (1 + boost)
        position.setZ(index, z > 18 ? z - options.length : z)
      }
      position.needsUpdate = true
    }

    const animate = () => {
      const delta = Math.min(clock.getDelta(), 0.04)
      boost += (targetBoost - boost) * 0.065
      frameId = requestAnimationFrame(animate)

      leftLights.children.forEach((line) => moveLine(line, delta, line.userData.speed))
      rightLights.children.forEach((line) => moveLine(line, delta, line.userData.speed))
      sticks.children.forEach((line) => moveLine(line, delta, line.userData.speed))

      camera.fov += (options.fov + boost * 18 - camera.fov) * 0.04
      camera.position.x = Math.sin(clock.elapsedTime * 0.5) * 0.28
      camera.lookAt(camera.position.x * 0.25, 0.15 + Math.sin(clock.elapsedTime * 0.8) * 0.16, -72)
      camera.updateProjectionMatrix()
      renderer.render(scene, camera)
    }

    const speedUp = () => { targetBoost = options.speedUp }
    const slowDown = () => { targetBoost = 0 }

    container.addEventListener("pointerdown", speedUp)
    container.addEventListener("pointerup", slowDown)
    container.addEventListener("pointerleave", slowDown)
    window.addEventListener("resize", resize)
    resize()
    animate()

    appRef.current = { renderer, scene }

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener("resize", resize)
      container.removeEventListener("pointerdown", speedUp)
      container.removeEventListener("pointerup", slowDown)
      container.removeEventListener("pointerleave", slowDown)
      scene.traverse((object) => {
        object.geometry?.dispose?.()
        object.material?.dispose?.()
      })
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [effectOptions])

  return <div id="lights" ref={containerRef} />
}
