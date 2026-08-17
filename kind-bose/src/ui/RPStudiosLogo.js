/**
 * Premium Military Stencil Brand Logo Generator for RP STUDIOS
 */
export function createRPLogoCanvas(width = 160, height = 160) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Background Shield / Crest
  ctx.save();
  ctx.translate(width / 2, height / 2);

  // Outer Glowing Amber Diamond
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = 'rgba(255, 157, 0, 0.2)';
  ctx.strokeStyle = '#ff9d00';
  ctx.lineWidth = 4;
  ctx.fillRect(-width * 0.35, -height * 0.35, width * 0.7, height * 0.7);
  ctx.strokeRect(-width * 0.35, -height * 0.35, width * 0.7, height * 0.7);
  ctx.rotate(-Math.PI / 4);

  // Text "RP"
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 48px Orbitron, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#ff9d00';
  ctx.shadowBlur = 15;
  ctx.fillText('RP', 0, 0);

  ctx.restore();
  return canvas;
}
