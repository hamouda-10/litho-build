import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {
  GrainShader,
  PARTICLE_FRAGMENT_SHADER,
  PARTICLE_VERTEX_SHADER,
} from './shaders';

const VERTEX_PALETTE = [
  '#d9b892',
  '#c47a52',
  '#e8cfae',
  '#a86848',
  '#f4ece2',
  '#c99a6e',
].map((hex) => new THREE.Color(hex));

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function getGrainSize(width: number): number {
  if (width < 540) return 40;
  if (width < 768) return 80;
  if (width < 1020) return 120;
  if (width < 1400) return 200;
  return 300;
}

function createGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.45)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface LithoSharedUniforms {
  uOpacity: { value: number };
  uProgress: { value: number };
  uIntro: { value: number };
  uTime: { value: number };
  uCursor: { value: THREE.Vector2 };
  uColorA: { value: THREE.Color };
  uColorD: { value: THREE.Color };
  uShockOrigin: { value: THREE.Vector2 };
  uShockRadius: { value: number };
  uShockStrength: { value: number };
  uVelocity: { value: number };
}

export class LithoScene {
  public readonly renderer: THREE.WebGLRenderer;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly composer: EffectComposer;
  public readonly grainPass: ShaderPass;
  public readonly sharedUniforms: LithoSharedUniforms;
  public cloud: THREE.Points | null = null;
  public dust: THREE.Points;

  private readonly isSoftwareGl: boolean;
  private readonly isMobile: boolean;
  private readonly raycaster = new THREE.Raycaster();
  private readonly rayPlane: THREE.Mesh;
  private readonly glowSprite: THREE.Sprite | null = null;
  private readonly mouseNdc = new THREE.Vector2(-0.85, -0.45);
  private readonly cursorTarget = new THREE.Vector2(0, 0);
  private readonly clock = new THREE.Clock();

  private cursorEl: HTMLElement | null = null;
  private cursorTargetWidth = 16;
  private cursorCurrentWidth = 16;
  private glowTargetScale = 1;
  private glowCurrentScale = 1;
  private shockActive = false;
  private shockAge = 0;
  private velocityTarget = 0;

  private frameId = 0;
  private disposed = false;
  private contextLost = false;
  private reducedMotion = false;

  // Pre-allocated math helpers for zero-GC render loop
  private readonly _rayIntersects: THREE.Intersection[] = [];
  private readonly _camTarget = new THREE.Vector3();

  constructor(mountEl: HTMLElement, reducedMotion: boolean) {
    this.reducedMotion = reducedMotion;
    this.isSoftwareGl = detectSoftwareGl();
    this.isMobile = window.innerWidth <= 768;

    const dpr = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl && (window.devicePixelRatio || 1) < 2,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor(0x000000, 1);

    mountEl.innerHTML = '';
    mountEl.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      1000,
    );
    this.camera.position.set(0, 0, reducedMotion ? 12 : 60);

    // Shared uniforms driven by scene, intro, and scroll
    this.sharedUniforms = {
      uOpacity: { value: this.isMobile ? 0.5 : 1.0 },
      uProgress: { value: 0 },
      uIntro: { value: reducedMotion ? 1 : 0 },
      uTime: { value: 0 },
      uCursor: { value: new THREE.Vector2(-50, -50) },
      uColorA: { value: new THREE.Color('#d9b892') },
      uColorD: { value: new THREE.Color('#c47a52') },
      uShockOrigin: { value: new THREE.Vector2(0, 0) },
      uShockRadius: { value: 0 },
      uShockStrength: { value: 0 },
      uVelocity: { value: 0 },
    };

    // Invisible raycast plane at z = 1
    this.rayPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    this.rayPlane.position.z = 1;
    this.scene.add(this.rayPlane);

    // Desktop cursor glow sprite
    if (!this.isMobile) {
      const spriteMat = new THREE.SpriteMaterial({
        map: createGlowTexture(),
        transparent: true,
        opacity: 0.15,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      this.glowSprite = new THREE.Sprite(spriteMat);
      this.glowSprite.position.set(-50, -50, 1);
      this.glowSprite.scale.set(1, 1, 1);
      this.scene.add(this.glowSprite);
    }

    // 700 background dust specks in a 20-unit cube
    this.dust = this.createBackgroundDust();
    this.scene.add(this.dust);

    // Post-processing: RenderPass + Grain ShaderPass
    this.composer = new EffectComposer(this.renderer);
    this.composer.setPixelRatio(dpr);
    this.composer.setSize(window.innerWidth, window.innerHeight);

    const renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(renderPass);

    this.grainPass = new ShaderPass(GrainShader);
    this.grainPass.uniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
    this.grainPass.uniforms.uSize.value = getGrainSize(window.innerWidth);
    this.grainPass.uniforms.dpr.value = dpr;
    this.grainPass.uniforms.uIntro.value = reducedMotion ? 1 : 0;
    this.grainPass.uniforms.uBg.value.set('#120f0b');
    this.composer.addPass(this.grainPass);

    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost, false);
    this.renderer.domElement.addEventListener(
      'webglcontextrestored',
      this.handleContextRestored,
      false,
    );

    this.tick();
  }

  public setCursorElement(el: HTMLElement | null): void {
    this.cursorEl = el;
  }

  public setCursorHover(width: number, glowScale: number): void {
    this.cursorTargetWidth = width;
    this.glowTargetScale = glowScale;
  }

  public setMouseNdc(x: number, y: number): void {
    this.mouseNdc.set(x, y);
  }

  public setScrollVelocity(v: number): void {
    this.velocityTarget = v;
  }

  public triggerShockwave(ndcX?: number, ndcY?: number): void {
    if (this.reducedMotion) return;
    if (typeof ndcX === 'number' && typeof ndcY === 'number') {
      this.mouseNdc.set(ndcX, ndcY);
      this.raycaster.setFromCamera(this.mouseNdc, this.camera);
      this._rayIntersects.length = 0;
      this.raycaster.intersectObject(this.rayPlane, false, this._rayIntersects);
      if (this._rayIntersects.length > 0) {
        const hit = this._rayIntersects[0].point;
        this.sharedUniforms.uShockOrigin.value.set(hit.x, hit.y);
      }
    } else {
      this.sharedUniforms.uShockOrigin.value.copy(this.sharedUniforms.uCursor.value);
    }
    this.shockActive = true;
    this.shockAge = 0;
    this.sharedUniforms.uShockRadius.value = 0.05;
    this.sharedUniforms.uShockStrength.value = 1.0;
  }

  public buildParticleCloud(
    pos1: Float32Array,
    pos2: Float32Array,
    pos3: Float32Array,
    count: number,
  ): THREE.Points {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(pos1, 3));
    geometry.setAttribute('position2', new THREE.BufferAttribute(pos2, 3));
    geometry.setAttribute('position3', new THREE.BufferAttribute(pos3, 3));

    const normals = new Float32Array(count * 3);
    const opacities = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const scales = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      // Random unit vector
      let nx = Math.random() * 2 - 1;
      let ny = Math.random() * 2 - 1;
      let nz = Math.random() * 2 - 1;
      const len = Math.hypot(nx, ny, nz) || 1;
      normals[i3] = nx / len;
      normals[i3 + 1] = ny / len;
      normals[i3 + 2] = nz / len;

      opacities[i] = 1;
      scales[i] = Math.random();

      const c = VERTEX_PALETTE[i % VERTEX_PALETTE.length];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    geometry.setAttribute('opacity', new THREE.BufferAttribute(opacities, 1));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('scale', new THREE.BufferAttribute(scales, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: { ...this.sharedUniforms },
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: true,
      transparent: true,
    });

    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;

    const initialY = this.isMobile ? 2.45 * 0.5 : 2.45;
    points.position.set(0, initialY, 0);

    this.cloud = points;
    this.updateCloudFitScale();
    this.scene.add(points);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    return points;
  }

  private createBackgroundDust(): THREE.Points {
    const count = 700;
    const geometry = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const normals = new Float32Array(count * 3);
    const opacities = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const scales = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      pos[i3] = (Math.random() - 0.5) * 20;
      pos[i3 + 1] = (Math.random() - 0.5) * 20;
      pos[i3 + 2] = (Math.random() - 0.5) * 20;

      let nx = Math.random() * 2 - 1;
      let ny = Math.random() * 2 - 1;
      let nz = Math.random() * 2 - 1;
      const len = Math.hypot(nx, ny, nz) || 1;
      normals[i3] = nx / len;
      normals[i3 + 1] = ny / len;
      normals[i3 + 2] = nz / len;

      opacities[i] = 1;
      scales[i] = Math.random() * 2;

      const c = VERTEX_PALETTE[i % VERTEX_PALETTE.length];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geometry.setAttribute('position2', new THREE.BufferAttribute(pos.slice(), 3));
    geometry.setAttribute('position3', new THREE.BufferAttribute(pos.slice(), 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    geometry.setAttribute('opacity', new THREE.BufferAttribute(opacities, 1));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('scale', new THREE.BufferAttribute(scales, 1));

    const dustMaterial = new THREE.ShaderMaterial({
      uniforms: {
        ...this.sharedUniforms,
        uProgress: { value: 0 },
      },
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: true,
      transparent: true,
    });

    const points = new THREE.Points(geometry, dustMaterial);
    points.frustumCulled = false;
    return points;
  }

  public updateCloudFitScale(): void {
    if (!this.cloud) return;
    const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
    const fit = Math.min(1, aspect / 1.25, window.innerHeight / 720);
    this.cloud.scale.setScalar(Math.max(0.35, fit));
  }

  public resize(): void {
    if (this.disposed) return;
    const w = window.innerWidth;
    const h = Math.max(window.innerHeight, 1);
    const dpr = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);

    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();

    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h);

    this.composer.setPixelRatio(dpr);
    this.composer.setSize(w, h);

    this.grainPass.uniforms.uResolution.value.set(w, h);
    this.grainPass.uniforms.uSize.value = getGrainSize(w);
    this.grainPass.uniforms.dpr.value = dpr;

    this.sharedUniforms.uOpacity.value = w <= 768 ? 0.5 : 1.0;
    this.updateCloudFitScale();
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) return;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  private tick = (): void => {
    if (this.disposed) return;

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    if (!this.contextLost) {
      this.sharedUniforms.uTime.value = elapsed;
      this.grainPass.uniforms.uTime.value = elapsed;

      // Smoothly decay scroll velocity shimmer
      this.velocityTarget *= Math.max(0, 1 - dt * 6);
      this.sharedUniforms.uVelocity.value +=
        (this.velocityTarget - this.sharedUniforms.uVelocity.value) * Math.min(1, dt * 8);

      // Update click shockwave pulse
      if (this.shockActive) {
        this.shockAge += dt;
        this.sharedUniforms.uShockRadius.value = this.shockAge * 10.5;
        const strength = Math.max(0, 1 - this.shockAge / 1.35);
        this.sharedUniforms.uShockStrength.value = strength * strength;
        if (this.shockAge >= 1.35) {
          this.shockActive = false;
          this.sharedUniforms.uShockStrength.value = 0;
        }
      }

      // Idle sway on particle cloud
      if (this.cloud && !this.reducedMotion) {
        this.cloud.rotation.y = Math.sin(elapsed * 0.5) * 0.15;
        this.cloud.rotation.z = Math.sin(-elapsed * 0.5) * 0.15;
      }

      // Render frame
      this.camera.lookAt(0, 0, 0);
      this.composer.render();

      // Raycast from mouse NDC to invisible plane at z = 1
      this.raycaster.setFromCamera(this.mouseNdc, this.camera);
      this._rayIntersects.length = 0;
      this.raycaster.intersectObject(this.rayPlane, false, this._rayIntersects);
      if (this._rayIntersects.length > 0) {
        const hit = this._rayIntersects[0].point;
        this.cursorTarget.set(hit.x, hit.y);
      }

      // Camera parallax lerp toward (Ra.x * 4, Ra.y * 4, current z) at dt * 4
      const camAlpha = Math.min(1, dt * 4);
      this._camTarget.set(this.mouseNdc.x * 4, this.mouseNdc.y * 4, this.camera.position.z);
      this.camera.position.x += (this._camTarget.x - this.camera.position.x) * camAlpha;
      this.camera.position.y += (this._camTarget.y - this.camera.position.y) * camAlpha;

      // Cursor uniform lerp at dt * 4
      this.sharedUniforms.uCursor.value.lerp(this.cursorTarget, camAlpha);

      // Glow sprite lerp (scale at dt * 10, position at dt * 6)
      if (this.glowSprite) {
        const scaleAlpha = Math.min(1, dt * 10);
        const posAlpha = Math.min(1, dt * 6);
        this.glowCurrentScale += (this.glowTargetScale - this.glowCurrentScale) * scaleAlpha;
        this.glowSprite.scale.setScalar(Math.max(0.0001, this.glowCurrentScale));
        this.glowSprite.position.x += (this.cursorTarget.x - this.glowSprite.position.x) * posAlpha;
        this.glowSprite.position.y += (this.cursorTarget.y - this.glowSprite.position.y) * posAlpha;
        this.glowSprite.position.z = 1;
      }

      // Difference-blend cursor dot width lerp at dt * 10
      if (this.cursorEl) {
        const widthAlpha = Math.min(1, dt * 10);
        this.cursorCurrentWidth += (this.cursorTargetWidth - this.cursorCurrentWidth) * widthAlpha;
        this.cursorEl.style.width = `${this.cursorCurrentWidth.toFixed(2)}px`;
      }
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = window.requestAnimationFrame(this.tick);
    }
  };

  private handleContextLost = (event: Event): void => {
    event.preventDefault();
    this.contextLost = true;
  };

  private handleContextRestored = (): void => {
    this.contextLost = false;
    this.resize();
  };

  public dispose(): void {
    this.disposed = true;
    window.cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);

    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener(
      'webglcontextrestored',
      this.handleContextRestored,
    );

    if (this.cloud) {
      this.cloud.geometry.dispose();
      (this.cloud.material as THREE.Material).dispose();
    }
    this.dust.geometry.dispose();
    (this.dust.material as THREE.Material).dispose();
    this.rayPlane.geometry.dispose();
    (this.rayPlane.material as THREE.Material).dispose();

    if (this.glowSprite) {
      this.glowSprite.material.map?.dispose();
      this.glowSprite.material.dispose();
    }

    this.composer.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
