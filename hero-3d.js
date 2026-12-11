import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

(() => {
  const host = document.querySelector(".hero-scene");
  if (!host || !("WebGLRenderingContext" in window)) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setSize(host.clientWidth, host.clientHeight);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = "hero-3d-canvas";
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, host.clientWidth / host.clientHeight, 0.1, 100);
  camera.position.set(0, 0, 8);

  scene.add(new THREE.AmbientLight(0x9da9ff, 1.15));
  const key = new THREE.PointLight(0x9c7bff, 34, 18);
  key.position.set(3, 3, 4);
  scene.add(key);
  const rim = new THREE.PointLight(0x4baeff, 24, 16);
  rim.position.set(-4, -2, 2);
  scene.add(rim);
  const warm = new THREE.PointLight(0xffffff, 8, 12);
  warm.position.set(0, -4, 3);
  scene.add(warm);

  const orb = new THREE.Group();
  scene.add(orb);

  const coreGeo = new THREE.IcosahedronGeometry(1.55, 5);
  const coreMat = new THREE.MeshPhysicalMaterial({
    color: 0x29304f, metalness: 0.62, roughness: 0.24,
    clearcoat: 1, clearcoatRoughness: 0.12,
    transmission: 0.12, thickness: 0.7, transparent: true, opacity: 0.96
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  orb.add(core);

  const wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.59, 2),
    new THREE.MeshBasicMaterial({ color: 0xa9a0ff, wireframe: true, transparent: true, opacity: 0.19 })
  );
  orb.add(wire);

  const haloMat = new THREE.MeshBasicMaterial({ color: 0x8c7aff, transparent: true, opacity: 0.42 });
  const halo = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.009, 8, 180), haloMat);
  halo.rotation.set(1.1, 0.2, -0.45);
  orb.add(halo);
  const halo2 = new THREE.Mesh(new THREE.TorusGeometry(2.24, 0.006, 8, 180), new THREE.MeshBasicMaterial({ color: 0x55baff, transparent: true, opacity: 0.26 }));
  halo2.rotation.set(0.25, 1.05, 0.7);
  orb.add(halo2);

  const count = 520;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const radius = 2.35 + Math.random() * 1.15;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi);
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(particleGeo, new THREE.PointsMaterial({ color: 0xb8b5ff, size: 0.018, transparent: true, opacity: 0.7 }));
  scene.add(particles);

  let targetX = 0, targetY = 0;
  const onMove = (event) => {
    if (reduceMotion || event.pointerType === "touch") return;
    const rect = host.getBoundingClientRect();
    targetY = ((event.clientX - rect.left) / rect.width - 0.5) * 0.42;
    targetX = ((event.clientY - rect.top) / rect.height - 0.5) * 0.32;
  };
  host.addEventListener("pointermove", onMove, { passive: true });
  host.addEventListener("pointerleave", () => { targetX = 0; targetY = 0; });

  let frame = 0;
  let active = true;
  const observer = new IntersectionObserver(([entry]) => { active = entry.isIntersecting; });
  observer.observe(host);

  const clock = new THREE.Clock();
  function animate() {
    frame = requestAnimationFrame(animate);
    if (!active) return;
    const t = clock.getElapsedTime();
    if (!reduceMotion) {
      orb.rotation.y += (targetY - orb.rotation.y) * 0.035;
      orb.rotation.x += (targetX - orb.rotation.x) * 0.035;
      core.rotation.y = t * 0.075;
      core.rotation.x = Math.sin(t * 0.22) * 0.08;
      wire.rotation.y = -t * 0.035;
      halo.rotation.z = -0.45 + t * 0.035;
      halo2.rotation.x = 0.25 + Math.sin(t * 0.16) * 0.08;
      particles.rotation.y = t * 0.018;
    }
    renderer.render(scene, camera);
  }
  animate();

  const resize = new ResizeObserver(() => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
  resize.observe(host);

  window.addEventListener("pagehide", () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    resize.disconnect();
    renderer.dispose();
    coreGeo.dispose(); coreMat.dispose(); wire.geometry.dispose(); wire.material.dispose();
    halo.geometry.dispose(); halo.material.dispose(); halo2.geometry.dispose(); halo2.material.dispose();
    particleGeo.dispose(); particles.material.dispose();
  }, { once: true });
})();
