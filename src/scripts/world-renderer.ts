import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { worldAsset, worldZones, type WorldPose, type WorldZone } from '../data/world';

type Projection = { id: WorldZone; x: number; y: number; visible: boolean };
type Options = {
  pose: WorldPose;
  onProjection: (points: Projection[]) => void;
  onSelect: (zone: WorldZone) => void;
  canSelect: (zone: WorldZone) => boolean;
  onFailure: () => void;
};

export async function createWorldRenderer(canvas: HTMLCanvasElement, options: Options) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .95;
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(options.pose.fov, 1, .1, 80);
  const position = new THREE.Vector3(...options.pose.position);
  const target = new THREE.Vector3(...options.pose.target);
  const destination = position.clone();
  const lookDestination = target.clone();
  let desiredFov = options.pose.fov;
  let portraitDistance = options.pose.portraitDistance ?? 1;
  let desiredPortraitDistance = portraitDistance;
  let width = 1, height = 1, portrait = false, frame = 0, previousTime = 0;
  let active = false, disposed = false;
  let pointerX = 0, pointerY = 0, offsetX = 0, offsetY = 0;
  const pointer = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  const projected = new THREE.Vector3();

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, .04);
  scene.environment = environment.texture;
  room.dispose(); pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xfff3df, 0x52655d, .5));
  const key = new THREE.DirectionalLight(0xffe5c4, 1.8);
  key.position.set(1, 8, 5); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 22 });
  key.shadow.bias = -.0002; key.shadow.normalBias = .025;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xb6d8e9, 1.15);
  rim.position.set(-5, 4, -3); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffdfbc, .3);
  fill.position.set(5, 3, 3); scene.add(fill);

  let model: THREE.Group;
  const surfaces: Array<{ material: THREE.MeshStandardMaterial; base: THREE.Color; zone: string }> = [];
  let highlighted: WorldZone | null = null;
  try {
    const asset = await new GLTFLoader().loadAsync(worldAsset);
    model = asset.scene;
    model.traverse(object => {
      if (!(object instanceof THREE.Mesh)) return;
      object.castShadow = true; object.receiveShadow = true;
      object.material = Array.isArray(object.material) ? object.material.map(material => material.clone()) : object.material.clone();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) if (material instanceof THREE.MeshStandardMaterial) {
        material.envMapIntensity = .65;
        surfaces.push({material,base:material.color.clone(),zone:object.userData.zone});
      }
    });
    scene.add(model);
  } catch (error) {
    environment.dispose(); renderer.dispose();
    throw error;
  }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), new THREE.ShadowMaterial({ opacity: .22 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -.06;
  ground.receiveShadow = true; scene.add(ground);
  renderer.shadowMap.needsUpdate = true;

  function draw(time: number) {
    frame = 0;
    if (disposed || !active) return;
    const dt = Math.min((time - previousTime) / 1000 || .016, .05);
    previousTime = time;
    const easing = 1 - Math.exp(-dt * 8.5);
    position.lerp(destination, easing); target.lerp(lookDestination, easing);
    camera.fov += (desiredFov - camera.fov) * easing;
    portraitDistance += (desiredPortraitDistance - portraitDistance) * easing;
    offsetX += (pointerX - offsetX) * easing;
    offsetY += (pointerY - offsetY) * easing;
    const lift = portrait ? portraitDistance : Math.max(1, .78 / camera.aspect);
    camera.position.copy(target).add(position.clone().sub(target).multiplyScalar(lift));
    camera.position.x += offsetX; camera.position.y += offsetY;
    camera.lookAt(target); camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    options.onProjection(worldZones.map(zone => {
      projected.set(...zone.point).project(camera);
      return { id: zone.id, x: (projected.x + 1) * width / 2, y: (-projected.y + 1) * height / 2,
        visible: projected.z < 1 && Math.abs(projected.x) < .94 && Math.abs(projected.y) < .90 };
    }));
    const moving = position.distanceToSquared(destination) > .000005
      || target.distanceToSquared(lookDestination) > .000005
      || Math.abs(camera.fov - desiredFov) > .005
      || Math.abs(portraitDistance - desiredPortraitDistance) > .0005
      || Math.abs(pointerX - offsetX) + Math.abs(pointerY - offsetY) > .0005;
    if (moving) frame = requestAnimationFrame(draw);
  }
  function requestDraw() {
    if (!frame && active && !disposed) frame = requestAnimationFrame(draw);
  }
  function setHighlight(zone: WorldZone | null) {
    if (highlighted === zone) return;
    highlighted = zone;
    const warm = new THREE.Color(0xf4c589);
    for (const surface of surfaces) {
      surface.material.color.copy(surface.base);
      if (surface.zone === zone) surface.material.color.lerp(warm,.09);
    }
    requestDraw();
  }
  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width); height = Math.max(1, rect.height);
    portrait = window.innerWidth <= 760;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, portrait ? 1.25 : 1.5));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.clearViewOffset();
    camera.updateProjectionMatrix(); requestDraw();
  }
  function zoneAt(event: PointerEvent | MouseEvent): WorldZone | null {
    const rect = canvas.getBoundingClientRect();
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObject(model, true)[0];
    if (!hit) return null;
    const zone = hit.object.userData.zone as WorldZone;
    return worldZones.some(item => item.id === zone) && options.canSelect(zone) ? zone : null;
  }
  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || !active) return;
    const rect = canvas.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / rect.width - .5) * .13;
    pointerY = ((event.clientY - rect.top) / rect.height - .5) * -.07;
    const zone = zoneAt(event);
    canvas.style.cursor = zone ? 'pointer' : '';
    setHighlight(zone);
    requestDraw();
  };
  const onLeave = () => { pointerX = 0; pointerY = 0; canvas.style.cursor = ''; setHighlight(null); requestDraw(); };
  let pointerStart: { x: number; y: number } | null = null;
  const onDown = (event: PointerEvent) => { pointerStart = { x: event.clientX, y: event.clientY }; };
  const onClick = (event: MouseEvent) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!pointerStart || Math.hypot(event.clientX-pointerStart.x, event.clientY-pointerStart.y) > 8) return;
    const zone = zoneAt(event); if (zone) options.onSelect(zone);
    pointerStart = null;
  };
  const onCancel = () => { pointerStart = null; };
  const onLost = (event: Event) => { event.preventDefault(); dispose(); options.onFailure(); };
  canvas.addEventListener('pointermove', onMove, { passive: true });
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('pointerdown', onDown, { passive: true });
  canvas.addEventListener('pointercancel', onCancel);
  canvas.addEventListener('click', onClick);
  canvas.addEventListener('webglcontextlost', onLost);
  const observer = new ResizeObserver(resize); observer.observe(canvas);
  resize();
  try { await renderer.compileAsync(scene, camera); }
  catch (error) { dispose(); throw error; }
  function dispose() {
    if (disposed) return;
    disposed = true; cancelAnimationFrame(frame); observer.disconnect();
    canvas.removeEventListener('pointermove', onMove); canvas.removeEventListener('pointerleave', onLeave);
    canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('click', onClick);
    canvas.removeEventListener('pointercancel', onCancel);
    canvas.removeEventListener('webglcontextlost', onLost);
    const materials = new Set<THREE.Material>();
    const textures = new Set<THREE.Texture>();
    scene.traverse(object => { if (object instanceof THREE.Mesh) {
      object.geometry.dispose(); (Array.isArray(object.material) ? object.material : [object.material]).forEach(m => materials.add(m));
    }});
    materials.forEach(material => {
      if (material instanceof THREE.MeshStandardMaterial && material.aoMap) textures.add(material.aoMap);
      material.dispose();
    });
    textures.forEach(texture => texture.dispose());
    environment.dispose(); renderer.dispose();
  }
  function setPose(pose: WorldPose, instant = false) {
    destination.set(...pose.position); lookDestination.set(...pose.target); desiredFov = pose.fov;
    desiredPortraitDistance = pose.portraitDistance ?? 1;
    if (instant) { position.copy(destination); target.copy(lookDestination); camera.fov = desiredFov; portraitDistance = desiredPortraitDistance; }
    requestDraw();
  }
  return {
    setHighlight,
    setPose,
    paintFirstFrame(pose: WorldPose) {
      active = false;
      cancelAnimationFrame(frame);
      frame = 0;
      pointerX = pointerY = offsetX = offsetY = 0;
      setPose(pose, true);
      active = true;
      draw(performance.now());
    },
    setActive(value: boolean) { active = value; if (!value) { cancelAnimationFrame(frame); frame = 0; } else { previousTime = performance.now(); requestDraw(); } },
    dispose
  };
}
