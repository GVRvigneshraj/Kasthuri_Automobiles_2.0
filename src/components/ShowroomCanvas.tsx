import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  buildShowroomScene,
  detectSoftwareWebGL,
  type ShowroomRig,
  type ShowroomTheme,
} from '../three/buildShowroomScene';
import {
  computeShowroomCameraState,
  type ShowroomViewPreset,
} from '../utils/catalogLogic';

interface ShowroomCanvasProps {
  activePreset: ShowroomViewPreset;
  theme: ShowroomTheme;
  scrollProgressRef: React.MutableRefObject<number>;
  className?: string;
}

const _desiredPos = new THREE.Vector3();
const _desiredLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0, 1.05, 0);

export function ShowroomCanvas({
  activePreset,
  theme,
  scrollProgressRef,
  className = '',
}: ShowroomCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const presetRef = useRef<ShowroomViewPreset>(activePreset);
  const themeRef = useRef<ShowroomTheme>(theme);
  const rigRef = useRef<ShowroomRig | null>(null);
  const requestRenderFnRef = useRef<(() => void) | null>(null);
  const [contextLost, setContextLost] = useState(false);

  // Sync preset prop without rebuilding WebGL context
  useEffect(() => {
    presetRef.current = activePreset;
    requestRenderFnRef.current?.();
  }, [activePreset]);

  // Sync Light/Dark studio theme seamlessly inside existing 3D scene
  useEffect(() => {
    themeRef.current = theme;
    rigRef.current?.applyTheme(theme);
    requestRenderFnRef.current?.();
  }, [theme]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setContextLost(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D automotive showroom');

    container.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 60);
    const initialTarget = computeShowroomCameraState(
      scrollProgressRef.current,
      presetRef.current,
    );
    camera.position.set(...initialTarget.position);
    _currentLook.set(...initialTarget.lookAt);
    camera.lookAt(_currentLook);

    const rig = buildShowroomScene(renderer, isSoftwareGl, themeRef.current);
    rigRef.current = rig;

    if (!isSoftwareGl) {
      renderer.compile(rig.scene, camera);
    }

    let currentExplode = initialTarget.explodeFactor;
    let currentYaw = initialTarget.turntableYaw;
    let dragYawOffset = 0;
    let dragPitchOffset = 0;
    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let autoIdleAngle = 0;
    let lastTimeMs = performance.now();
    let frameId = 0;
    let disposed = false;

    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    let renderBusy = false;
    let renderDirty = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const stepSimulation = (dt: number) => {
      const target = computeShowroomCameraState(
        scrollProgressRef.current,
        presetRef.current,
      );

      if (!isSoftwareGl && !prefersReducedMotion && !isDragging) {
        autoIdleAngle += dt * 0.12;
      }

      const dampFactor = isSoftwareGl ? 10.5 : 5.2;
      _desiredPos.set(
        target.position[0] + Math.sin(dragYawOffset) * 2.1,
        THREE.MathUtils.clamp(target.position[1] + dragPitchOffset * 1.4, 0.72, 4.4),
        target.position[2],
      );
      _desiredLook.set(...target.lookAt);

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredPos.x, dampFactor, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredPos.y, dampFactor, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredPos.z, dampFactor, dt);

      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _desiredLook.x, dampFactor, dt);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _desiredLook.y, dampFactor, dt);
      _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _desiredLook.z, dampFactor, dt);
      camera.lookAt(_currentLook);

      const targetYaw = target.turntableYaw + dragYawOffset + autoIdleAngle;
      currentYaw = THREE.MathUtils.damp(currentYaw, targetYaw, dampFactor, dt);
      rig.turntable.rotation.y = currentYaw;

      currentExplode = THREE.MathUtils.damp(currentExplode, target.explodeFactor, 5.2, dt);
      rig.applyExplodeFactor(currentExplode);

      // Smooth wheel rotation coupled to scroll dive progress
      rig.tyreGroup.rotation.z = -scrollProgressRef.current * Math.PI * 0.72;

      const settled =
        camera.position.distanceTo(_desiredPos) < 0.015 &&
        Math.abs(currentYaw - targetYaw) < 0.01 &&
        Math.abs(currentExplode - target.explodeFactor) < 0.01;

      return settled;
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTimeMs) / 1000));
        lastTimeMs = now;
        renderDirty = false;

        const settled = stepSimulation(dt);
        renderer.render(rig.scene, camera);

        const done = () => {
          renderBusy = false;
          if (disposed) return;
          if (renderDirty || !settled || (!isSoftwareGl && !prefersReducedMotion)) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    };

    requestRenderFnRef.current = requestRender;

    rig.applyExplodeFactor(currentExplode);
    renderer.render(rig.scene, camera);
    requestRender();

    const handleScroll = () => requestRender();
    window.addEventListener('scroll', handleScroll, { passive: true });

    const dom = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      dom.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      dragYawOffset += dx * 0.0085;
      dragPitchOffset = THREE.MathUtils.clamp(dragPitchOffset + dy * 0.0045, -0.55, 0.75);
      requestRender();
    };
    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      dom.releasePointerCapture?.(e.pointerId);
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      for (const entry of entries) {
        const w = Math.max(1, entry.contentRect.width);
        const h = Math.max(1, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      }
    });
    resizeObserver.observe(container);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      requestRender();
    };
    dom.addEventListener('webglcontextlost', onContextLost);
    dom.addEventListener('webglcontextrestored', onContextRestored);

    return () => {
      disposed = true;
      rigRef.current = null;
      requestRenderFnRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', handleScroll);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('webglcontextlost', onContextLost);
      dom.removeEventListener('webglcontextrestored', onContextRestored);
      rig.dispose();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, [scrollProgressRef]);

  return (
    <div
      className={`relative w-full h-full select-none ${className}`}
      data-testid="showroom-canvas-container"
      data-theme={theme}
    >
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        data-testid="showroom-webgl-mount"
      />
      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#EEF2F7] text-slate-700 dark:bg-[#07090d] dark:text-slate-300 text-sm px-6 text-center">
          3D viewport paused — scroll below to explore our full studio automotive catalog.
        </div>
      )}
    </div>
  );
}
