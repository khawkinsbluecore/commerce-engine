<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from '#imports'
import { defineEmits, defineExpose, defineProps } from 'vue'
import type { ModelShape } from '~/features/personalization/domain/personalization'
import { resolveFileUrl } from '~/features/personalization/composables/localFiles'
const props = defineProps<{ shape: ModelShape; modelUrl?: string; printMesh?: string; rotationY?: number; baseColor: string; texture: HTMLCanvasElement | null; version: number }>()
const emit = defineEmits<{ unsupported: []; modelError: []; meshes: [names: string[]] }>()
const host = ref<HTMLDivElement | null>(null)
const loading = ref(true)
type Three = typeof import('three')
let T: Three | undefined, renderer: import('three').WebGLRenderer | undefined, scene: import('three').Scene | undefined, camera: import('three').PerspectiveCamera | undefined
let controls: { update: () => void; dispose: () => void; target: import('three').Vector3 } | undefined
let tex: import('three').CanvasTexture | undefined
const tinted: import('three').MeshStandardMaterial[] = []
let raf = 0, ro: ResizeObserver | undefined

function lathe(three: Three, pts: [number, number][], map?: import('three').Texture) {
  const g = new three.LatheGeometry(pts.map(([r, y]) => new three.Vector2(r, y)), 96)
  const mat = map ? new three.MeshStandardMaterial({ map, roughness: 0.45, metalness: props.shape === 'tumbler' ? 0.35 : 0.05 }) : solid(three, props.baseColor, 0.5)
  mat.side = three.DoubleSide
  const m = new three.Mesh(g, mat)
  m.rotation.y = Math.PI
  return m
}
function solid(three: Three, color: string, rough = 0.6) { const m = new three.MeshStandardMaterial({ color, roughness: rough }); tinted.push(m); return m }

function buildParametric(three: Three, map: import('three').CanvasTexture) {
  const g = new three.Group()
  if (props.shape === 'mug') {
    g.add(lathe(three, [[0.86, 0.05], [0.9, 1.9]], map), lathe(three, [[0.001, 0], [0.82, 0], [0.86, 0.05]]), lathe(three, [[0.9, 1.9], [0.86, 1.95], [0.8, 1.9], [0.78, 0.12], [0.001, 0.12]]))
    const handle = new three.Mesh(new three.TorusGeometry(0.5, 0.11, 20, 48, Math.PI * 1.15), solid(three, props.baseColor, 0.4))
    handle.position.set(-0.92, 1.0, 0); handle.rotation.z = Math.PI / 2 + 0.25
    g.add(handle)
  } else if (props.shape === 'tumbler') {
    g.add(lathe(three, [[0.66, 0.06], [0.82, 2.8]], map), lathe(three, [[0.001, 0], [0.62, 0], [0.66, 0.06]]))
    const lid = new three.Mesh(new three.CylinderGeometry(0.86, 0.84, 0.32, 64), new three.MeshStandardMaterial({ color: '#1c1c1c', roughness: 0.35 }))
    lid.position.y = 2.98; g.add(lid)
  } else {
    const side = solid(three, props.baseColor, 0.9)
    const front = new three.MeshStandardMaterial({ map, roughness: 0.85 })
    const bag = new three.Mesh(new three.BoxGeometry(2, 2.8, 0.8), [side, side, side, side, front, side])
    bag.position.y = 1.4; g.add(bag)
    const fold = new three.Mesh(new three.BoxGeometry(2.04, 0.35, 0.3), solid(three, props.baseColor, 0.9))
    fold.position.y = 2.95; g.add(fold)
  }
  return g
}

async function loadGlb(three: Three, url: string, map: import('three').CanvasTexture) {
  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js')
  const resolved = await resolveFileUrl(url)
  if (!resolved) throw new Error('model file missing')
  const gltf = await new GLTFLoader().loadAsync(resolved)
  if (resolved !== url) URL.revokeObjectURL(resolved)
  const meshes: import('three').Mesh[] = []
  gltf.scene.traverse(o => { if ((o as import('three').Mesh).isMesh) meshes.push(o as import('three').Mesh) })
  emit('meshes', meshes.map(m => m.name || '(sin nombre)'))
  const target = (props.printMesh && meshes.find(m => m.name === props.printMesh)) || meshes.find(m => /print|zona|label|etiqueta/i.test(m.name)) || meshes[0]
  map.flipY = false
  if (target) target.material = new three.MeshStandardMaterial({ map, roughness: 0.5 })
  gltf.scene.rotation.y = ((props.rotationY ?? 0) * Math.PI) / 180
  const box = new three.Box3().setFromObject(gltf.scene), size = box.getSize(new three.Vector3())
  gltf.scene.scale.setScalar(3 / Math.max(size.x, size.y, size.z))
  const box2 = new three.Box3().setFromObject(gltf.scene)
  gltf.scene.position.y -= box2.min.y
  return gltf.scene
}

onMounted(async () => {
  const probe = document.createElement('canvas')
  if (!host.value || !(probe.getContext('webgl2') || probe.getContext('webgl'))) { emit('unsupported'); loading.value = false; return }
  T = await import('three')
  const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js')
  const three = T
  renderer = new three.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  renderer.setPixelRatio(Math.min(2, globalThis.devicePixelRatio || 1))
  renderer.outputColorSpace = three.SRGBColorSpace
  host.value.appendChild(renderer.domElement)
  scene = new three.Scene()
  camera = new three.PerspectiveCamera(32, 1, 0.1, 100)
  camera.position.set(0, 2.2, 7.5)
  scene.add(new three.HemisphereLight('#ffffff', '#b9b3aa', 1.6))
  const key = new three.DirectionalLight('#ffffff', 2.2); key.position.set(3, 5, 6); scene.add(key)
  const rim = new three.DirectionalLight('#ffffff', 0.8); rim.position.set(-4, 3, -5); scene.add(rim)
  const ground = new three.Mesh(new three.CircleGeometry(2.4, 64), new three.MeshStandardMaterial({ color: '#000', transparent: true, opacity: 0.08 }))
  ground.rotation.x = -Math.PI / 2; scene.add(ground)
  tex = new three.CanvasTexture(props.texture ?? document.createElement('canvas'))
  tex.colorSpace = three.SRGBColorSpace; tex.anisotropy = 8; tex.wrapS = three.RepeatWrapping
  let model: import('three').Object3D
  if (props.modelUrl) { try { model = await loadGlb(three, props.modelUrl, tex) } catch { emit('modelError'); model = buildParametric(three, tex) } } else model = buildParametric(three, tex)
  scene.add(model)
  const c = new OrbitControls(camera, renderer.domElement)
  c.enableDamping = true; c.enablePan = false; c.minDistance = 4; c.maxDistance = 11; c.target.set(0, 1.45, 0); c.minPolarAngle = 0.3; c.maxPolarAngle = Math.PI / 1.8
  controls = c
  const resize = () => { if (!host.value || !renderer || !camera) return; const { clientWidth: w, clientHeight: h } = host.value; renderer.setSize(w, h); camera.aspect = w / Math.max(h, 1); camera.updateProjectionMatrix() }
  ro = new ResizeObserver(resize); ro.observe(host.value); resize()
  const loop = () => { raf = requestAnimationFrame(loop); controls?.update(); renderer?.render(scene!, camera!) }
  loop(); loading.value = false
})

watch(() => props.version, () => { if (tex && props.texture) { tex.image = props.texture; tex.needsUpdate = true } })
watch(() => props.baseColor, (c) => tinted.forEach(m => m.color.set(c)))

function setView(view: 'front' | 'back' | 'side') {
  if (!camera || !controls) return
  const d = 7.5, y = 2.2
  camera.position.set(view === 'side' ? d : 0, y, view === 'front' ? d : view === 'back' ? -d : 0.01)
  controls.update()
}
function snapshot(): string | undefined {
  if (!renderer) return props.texture?.toDataURL('image/jpeg', 0.7)
  const src = renderer.domElement, out = document.createElement('canvas'), s = 360 / Math.max(src.width, src.height)
  out.width = Math.round(src.width * s); out.height = Math.round(src.height * s)
  const c = out.getContext('2d')!; c.fillStyle = '#F4F2EF'; c.fillRect(0, 0, out.width, out.height); c.drawImage(src, 0, 0, out.width, out.height)
  return out.toDataURL('image/jpeg', 0.75)
}
defineExpose({ setView, snapshot })
onBeforeUnmount(() => { cancelAnimationFrame(raf); ro?.disconnect(); controls?.dispose(); renderer?.dispose(); tex?.dispose() })
</script>

<template>
  <div class="relative h-full w-full">
    <div ref="host" class="h-full w-full touch-none [&>canvas]:block [&>canvas]:cursor-grab [&>canvas]:active:cursor-grabbing" role="img" aria-label="Vista 3D del producto personalizado. Arrastra para girar y usa la rueda o dos dedos para acercar." data-testid="viewer-3d" />
    <div v-if="loading" class="absolute inset-0 grid place-items-center text-sm text-muted" data-testid="viewer-loading">Cargando vista 3D…</div>
  </div>
</template>
