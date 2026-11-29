import { useEffect, useRef, useState } from 'react'

const nodes = [
  { name: 'React', category: 0, position: [-2.7, 1.05, 0] },
  { name: 'JavaScript', category: 0, position: [-1.45, 1.55, .1] },
  { name: 'TypeScript', category: 0, position: [-.2, 1.15, -.1] },
  { name: 'Tailwind', category: 0, position: [-2.25, -.05, .2] },
  { name: 'Python', category: 1, position: [-1.05, -.65, -.1] },
  { name: 'FastAPI', category: 1, position: [.2, -.55, .1] },
  { name: 'REST APIs', category: 1, position: [1.45, .2, -.1] },
  { name: 'MongoDB', category: 2, position: [2.65, .95, .15] },
  { name: 'AI / ML', category: 3, position: [2.25, -1.05, 0] },
  { name: 'OAuth 2.0', category: 4, position: [.55, 1.65, .2] },
  { name: 'Git', category: 5, position: [-2, -1.2, -.15] },
]

const connections = [
  [0, 1], [1, 2], [2, 9], [0, 3], [3, 4], [4, 5],
  [5, 6], [6, 7], [5, 8], [4, 8], [9, 5], [10, 0], [10, 5],
]

export default function TechUniverse({ active, onSelect }) {
  const hostRef = useRef(null)
  const sceneApiRef = useRef(null)
  const onSelectRef = useRef(onSelect)
  const activeRef = useRef(active)
  const [error, setError] = useState('')

  useEffect(() => {
    onSelectRef.current = onSelect
  }, [onSelect])

  useEffect(() => {
    let disposed = false
    let renderer
    let resizeObserver
    let visibilityObserver
    let animationFrame = 0
    let sceneStarted = false
    let isVisible = false
    let isScrolling = false
    let scrollTimeout = 0
    let scheduleSceneLoad = () => {}
    let startAnimation = () => {}
    let handlePointerMove
    let handleClick
    const geometries = []
    const materials = []
    const textures = []

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hardwareConcurrency = navigator.hardwareConcurrency
    const deviceMemory = navigator.deviceMemory
    if (reducedMotion || hardwareConcurrency < 4 || (deviceMemory && deviceMemory < 4)) {
      const statusFrame = requestAnimationFrame(() => {
        setError('The 3D scene is disabled on this device or with reduced motion. Use the technology controls instead.')
      })
      return () => {
        disposed = true
        cancelAnimationFrame(statusFrame)
      }
    }

    const canUseWebGL = () => {
      try {
        const canvas = document.createElement('canvas')
        const context = canvas.getContext('webgl2') || canvas.getContext('webgl')
        if (!context) return false
        context.getExtension('WEBGL_lose_context')?.loseContext()
        return true
      } catch {
        return false
      }
    }

    const handleError = error => {
      if (disposed) return
      console.error('Unable to initialize the technology visualization.', error)
      setError('The 3D scene is unavailable. Use the technology controls below instead.')
    }

    const stopAnimation = () => {
      cancelAnimationFrame(animationFrame)
      animationFrame = 0
    }
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        stopAnimation()
        return
      }
      if (isVisible && !isScrolling) {
        scheduleSceneLoad()
        startAnimation()
      }
    }
    const handleScroll = () => {
      isScrolling = true
      stopAnimation()
      window.clearTimeout(scrollTimeout)
      scrollTimeout = window.setTimeout(() => {
        isScrolling = false
        scheduleSceneLoad()
        startAnimation()
      }, 160)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    document.addEventListener('visibilitychange', handleVisibilityChange)

    const loadScene = () => import('three').then(({
      Scene,
      PerspectiveCamera,
      WebGLRenderer,
      SRGBColorSpace,
      AmbientLight,
      PointLight,
      Group,
      IcosahedronGeometry,
      MeshBasicMaterial,
      Mesh,
      MeshStandardMaterial,
      TorusGeometry,
      SphereGeometry,
      CanvasTexture,
      SpriteMaterial,
      Sprite,
      LineBasicMaterial,
      BufferGeometry,
      Vector3,
      Line,
      Raycaster,
      Vector2,
    }) => {
      if (disposed || !hostRef.current) return
      if (isScrolling || !isVisible || document.visibilityState === 'hidden') {
        sceneStarted = false
        return
      }

      const host = hostRef.current
      const scene = new Scene()
      const camera = new PerspectiveCamera(34, 1, .1, 50)
      camera.position.set(0, 0, 9)

      renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
      renderer.outputColorSpace = SRGBColorSpace
      host.appendChild(renderer.domElement)

      scene.add(new AmbientLight('#dceaff', 2.1))
      const keyLight = new PointLight('#f5f7fc', 32)
      keyLight.position.set(-3, 4, 6)
      scene.add(keyLight)

      const system = new Group()
      scene.add(system)
      const coreGeometry = new IcosahedronGeometry(.48, 1)
      const coreMaterial = new MeshBasicMaterial({ color: '#4d8dff', wireframe: true, transparent: true, opacity: .8 })
      const core = new Mesh(coreGeometry, coreMaterial)
      system.add(core)
      geometries.push(coreGeometry)
      materials.push(coreMaterial)

      const innerGeometry = new IcosahedronGeometry(.16, 1)
      const innerMaterial = new MeshStandardMaterial({ color: '#38d9ff', roughness: .35, metalness: .1 })
      const innerCore = new Mesh(innerGeometry, innerMaterial)
      system.add(innerCore)
      geometries.push(innerGeometry)
      materials.push(innerMaterial)

      const ringGeometry = new TorusGeometry(1.03, .007, 6, 120)
      const ringMaterial = new MeshBasicMaterial({ color: '#a78bfa', transparent: true, opacity: .34 })
      const ring = new Mesh(ringGeometry, ringMaterial)
      ring.rotation.x = .55
      ring.rotation.y = -.25
      system.add(ring)
      geometries.push(ringGeometry)
      materials.push(ringMaterial)

      const points = []
      const labelSprites = []
      nodes.forEach((node, index) => {
        const geometry = new SphereGeometry(.105, 18, 18)
        const material = new MeshStandardMaterial({
          color: '#9aa8bd',
          emissive: '#4d8dff',
          emissiveIntensity: .12,
          roughness: .36,
          metalness: .12,
        })
        const point = new Mesh(geometry, material)
        point.position.set(node.position[0] * .58, node.position[1], node.position[2])
        point.userData.category = node.category
        point.userData.nodeIndex = index
        system.add(point)
        points.push(point)
        geometries.push(geometry)
        materials.push(material)

        const labelCanvas = document.createElement('canvas')
        labelCanvas.width = 384
        labelCanvas.height = 96
        const context = labelCanvas.getContext('2d')
        context.font = '500 34px system-ui, sans-serif'
        context.fillStyle = '#ffffff'
        context.fillText(node.name, 4, 64)
        const texture = new CanvasTexture(labelCanvas)
        texture.colorSpace = SRGBColorSpace
        const labelMaterial = new SpriteMaterial({ map: texture, transparent: true, depthWrite: false })
        const label = new Sprite(labelMaterial)
        label.position.set(node.position[0] * .58, node.position[1] - .28, node.position[2])
        label.scale.set(Math.max(.82, node.name.length * .09), .24, 1)
        label.userData.category = node.category
        system.add(label)
        labelSprites.push(label)
        materials.push(labelMaterial)
        textures.push(texture)
      })

      const lineMaterial = new LineBasicMaterial({ color: '#4d8dff', transparent: true, opacity: .26 })
      connections.forEach(([from, to]) => {
        const geometry = new BufferGeometry().setFromPoints([
          new Vector3(nodes[from].position[0] * .58, nodes[from].position[1], nodes[from].position[2]),
          new Vector3(nodes[to].position[0] * .58, nodes[to].position[1], nodes[to].position[2]),
        ])
        system.add(new Line(geometry, lineMaterial))
        geometries.push(geometry)
      })
      materials.push(lineMaterial)

      const raycaster = new Raycaster()
      const pointer = new Vector2()
      const targets = [...points, ...labelSprites]
      const targetRotation = { x: 0, y: 0 }
      const resize = () => {
        const width = host.clientWidth
        const height = host.clientHeight
        if (!width || !height) return
        camera.aspect = width / height
        camera.position.z = width < 600 ? 8.6 : 9
        camera.updateProjectionMatrix()
        system.scale.x = Math.min(1, camera.aspect / .85)
        renderer.setSize(width, height, false)
        renderer.render(scene, camera)
      }

      handlePointerMove = event => {
        const bounds = renderer.domElement.getBoundingClientRect()
        pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1
        pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1
        if (!reducedMotion) {
          targetRotation.x = pointer.y * .13
          targetRotation.y = pointer.x * .2
        }
        raycaster.setFromCamera(pointer, camera)
        renderer.domElement.style.cursor = raycaster.intersectObjects(targets, false).length ? 'pointer' : 'grab'
      }

      handleClick = () => {
        raycaster.setFromCamera(pointer, camera)
        const [hit] = raycaster.intersectObjects(targets, false)
        if (hit && Number.isInteger(hit.object.userData.category)) onSelectRef.current(hit.object.userData.category)
      }

      renderer.domElement.addEventListener('pointermove', handlePointerMove)
      renderer.domElement.addEventListener('click', handleClick)
      resizeObserver = new ResizeObserver(resize)
      resizeObserver.observe(host)
      resize()

      const render = () => renderer.render(scene, camera)
      sceneApiRef.current = { points, labelSprites, render }
      sceneApiRef.current.points.forEach((point, index) => {
        const selected = nodes[index].category === activeRef.current
        point.material.color.set(selected ? '#4d8dff' : '#9aa8bd')
        point.material.emissiveIntensity = selected ? .4 : .12
        point.scale.setScalar(selected ? 1.22 : 1)
        sceneApiRef.current.labelSprites[index].material.color.set(selected ? '#38d9ff' : '#9aa8bd')
      })
      render()
      if (!reducedMotion) {
        const animate = () => {
            if (disposed || document.visibilityState === 'hidden' || isScrolling || !isVisible) {
              animationFrame = 0
              return
            }
          system.rotation.x += (targetRotation.x - system.rotation.x) * .035
          system.rotation.y += (targetRotation.y - system.rotation.y) * .035
          core.rotation.x += .0018
          core.rotation.y += .0024
          ring.rotation.z += .0008
          renderer.render(scene, camera)
          animationFrame = requestAnimationFrame(animate)
        }
        startAnimation = () => {
          if (disposed || isScrolling || !isVisible || animationFrame) return
          animationFrame = requestAnimationFrame(animate)
        }
        if (isVisible) startAnimation()
      }
    }).catch(handleError)

    scheduleSceneLoad = () => {
      if (disposed || isScrolling || !isVisible || document.visibilityState === 'hidden' || sceneStarted) return
      if (!canUseWebGL()) {
        sceneStarted = true
        setError('WebGL is unavailable. Use the technology controls instead.')
        return
      }
      sceneStarted = true
      loadScene()
    }

    if (hostRef.current && 'IntersectionObserver' in window) {
      visibilityObserver = new IntersectionObserver(entries => {
        isVisible = entries.some(entry => entry.isIntersecting)
        if (isVisible) {
          if (!sceneStarted) {
            scheduleSceneLoad()
          } else {
            startAnimation()
          }
        } else {
          stopAnimation()
        }
      })
      visibilityObserver.observe(hostRef.current)
    } else {
      isVisible = true
      scheduleSceneLoad()
    }

    return () => {
      disposed = true
      stopAnimation()
      window.clearTimeout(scrollTimeout)
      window.removeEventListener('scroll', handleScroll)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      visibilityObserver?.disconnect()
      resizeObserver?.disconnect()
      if (renderer) {
        renderer.domElement.removeEventListener('pointermove', handlePointerMove)
        renderer.domElement.removeEventListener('click', handleClick)
        renderer.dispose()
        renderer.domElement.remove()
      }
      geometries.forEach(geometry => geometry.dispose())
      materials.forEach(material => material.dispose())
      textures.forEach(texture => texture.dispose())
      sceneApiRef.current = null
    }
  }, [])

  useEffect(() => {
    activeRef.current = active
    const scene = sceneApiRef.current
    if (!scene) return
    scene.points.forEach((point, index) => {
      const selected = nodes[index].category === active
      point.material.color.set(selected ? '#4d8dff' : '#9aa8bd')
      point.material.emissiveIntensity = selected ? .4 : .12
      point.scale.setScalar(selected ? 1.22 : 1)
      scene.labelSprites[index].material.color.set(selected ? '#38d9ff' : '#9aa8bd')
    })
    scene.render()
  }, [active])

  return (
    <div className="tech-universe">
      <div className="tech-canvas" ref={hostRef} aria-hidden="true" />
      {error && <p className="tech-canvas-error" role="status">{error}</p>}
      <p className="tech-canvas-caption"><span>FIG. 01</span> SELECT A NODE TO TRACE ITS SYSTEM</p>
    </div>
  )
}
