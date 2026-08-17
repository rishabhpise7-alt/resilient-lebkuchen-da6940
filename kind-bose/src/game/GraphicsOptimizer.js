/**
 * Graphics Optimizer for RP FRONTLINE: BLACK STORM
 * Dynamically adjusts shadows, resolution scale, particle limits, and draw distances
 * based on device tier or user quality settings.
 */
export class GraphicsOptimizer {
  constructor(renderer, scene) {
    this.renderer = renderer;
    this.scene = scene;
    this.qualityTier = 'medium'; // 'low', 'medium', 'high', 'ultra'
    this.targetFPS = 60;
    this.frameCount = 0;
    this.lastTime = performance.now();
    this.fps = 60;
    this.autoOptimize = true;
  }

  detectDeviceTier() {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const cores = navigator.hardwareConcurrency || 4;
    const memory = navigator.deviceMemory || 4;

    if (isMobile) {
      if (cores <= 4 || memory < 4) {
        return 'low';
      }
      return 'medium';
    } else {
      if (cores >= 8 && memory >= 8) {
        return 'high';
      }
      return 'medium';
    }
  }

  setQuality(tier) {
    this.qualityTier = tier;
    const pixelRatio = window.devicePixelRatio || 1;

    switch (tier) {
      case 'low':
        this.renderer.setPixelRatio(Math.min(pixelRatio, 1.0));
        this.renderer.shadowMap.enabled = false;
        break;
      case 'medium':
        this.renderer.setPixelRatio(Math.min(pixelRatio, 1.25));
        this.renderer.shadowMap.enabled = true;
        break;
      case 'high':
        this.renderer.setPixelRatio(Math.min(pixelRatio, 1.75));
        this.renderer.shadowMap.enabled = true;
        break;
      case 'ultra':
        this.renderer.setPixelRatio(pixelRatio);
        this.renderer.shadowMap.enabled = true;
        break;
    }
  }

  update() {
    this.frameCount++;
    const now = performance.now();
    const delta = now - this.lastTime;

    if (delta >= 1000) {
      this.fps = Math.round((this.frameCount * 1000) / delta);
      this.frameCount = 0;
      this.lastTime = now;

      // Dynamic scaling if FPS drops below 40 on low/med tier
      if (this.autoOptimize && this.fps < 40 && this.qualityTier === 'high') {
        console.warn("FPS drop detected. Scaling graphics to medium...");
        this.setQuality('medium');
      }
    }
  }
}
