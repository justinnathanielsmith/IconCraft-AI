import { performance } from 'perf_hooks';
import { IconStyle } from '../types.ts';

// Current implementation
const getStyleDetailsOld = (style: IconStyle): string => {
  if (style === IconStyle.MINIMALIST || style === IconStyle.CORPORATE) {
    return `
    - COLOR PALETTE: Strictly limited to 2-3 main colors. Use bold, flat colors or very subtle gradients. High contrast between subject and background.
    - COMPOSITION: Utilize negative space effectively. Reduce complex shapes to their simplest geometric forms.
    - TEXTURE: Matte, flat, no noise. Clean lines.`;
  }
  if (style === IconStyle.NEUMORPHIC || style === IconStyle.CLAYMORPHIC) {
    return `
    - COLOR PALETTE: Soft pastels, off-whites, or low-saturation greys. Low contrast between elements.
    - COMPOSITION: Focus on soft shadows (inner and outer) to create depth (extruded or impressed). Soft rounded corners.
    - TEXTURE: Smooth, tactile, plastic or clay-like finish. No harsh outlines.`;
  }
  if (style === IconStyle.CYBERPUNK || style === IconStyle.FUTURISTIC_UI || style === IconStyle.HOLOGRAPHIC) {
    return `
    - COLOR PALETTE: Deep dark backgrounds (Black, Midnight Blue) with neon accents (Cyan, Magenta, Electric Green).
    - COMPOSITION: Angular geometric shapes, glowing edges, tech lines, potential glitch effects.
    - TEXTURE: Glossy, metallic, emissive (glowing) elements. High contrast.`;
  }
  if (style === IconStyle.PIXEL_ART) {
    return `
    - COLOR PALETTE: Limited palette (16 or 32 colors). High saturation.
    - COMPOSITION: Strict pixel-grid alignment. Blocky shapes. Distinct outlines.
    - TEXTURE: No anti-aliasing, no blur. Sharp square pixels. Retro aesthetic.`;
  }
  if (style === IconStyle.VINTAGE_BADGE || style === IconStyle.WOOD_CARVED || style === IconStyle.SKETCH || style === IconStyle.CHALKBOARD) {
    return `
    - COLOR PALETTE: Earth tones, desaturated colors, sepia, or monochrome (white on black for chalkboard).
    - COMPOSITION: Emblematic, centered, symmetrical. Classic badge aesthetics.
    - TEXTURE: High texture focus (wood grain, paper grain, chalk dust, grunge/weathering).`;
  }
  if (style === IconStyle.GRADIENT || style === IconStyle.GLASSMORPHISM) {
    return `
    - COLOR PALETTE: Vibrant, highly saturated spectrums. Analogous color blending.
    - COMPOSITION: Fluid shapes, translucency, blurring, layered depth.
    - TEXTURE: Glassy, smooth, ethereal. Light diffraction effects.`;
  }
  if (style === IconStyle.ISOMETRIC || style === IconStyle.REALISTIC || style === IconStyle.GUMMY || style === IconStyle.ORIGAMI) {
    return `
    - COLOR PALETTE: Realistic lighting influence. Subsurface scattering colors for gummy/glass.
    - COMPOSITION: 3D perspective (45 degrees for isometric). Focus on volume, weight, and physical properties.
    - TEXTURE: High fidelity rendering, specular highlights, realistic shadows.`;
  }

  return `
    - COLOR PALETTE: Professional and harmonious color scheme matching the visual style description: "${style}".
    - COMPOSITION: Balanced and iconic.`;
};


const mapMinimalist = `
    - COLOR PALETTE: Strictly limited to 2-3 main colors. Use bold, flat colors or very subtle gradients. High contrast between subject and background.
    - COMPOSITION: Utilize negative space effectively. Reduce complex shapes to their simplest geometric forms.
    - TEXTURE: Matte, flat, no noise. Clean lines.`;

const mapNeumorphic = `
    - COLOR PALETTE: Soft pastels, off-whites, or low-saturation greys. Low contrast between elements.
    - COMPOSITION: Focus on soft shadows (inner and outer) to create depth (extruded or impressed). Soft rounded corners.
    - TEXTURE: Smooth, tactile, plastic or clay-like finish. No harsh outlines.`;

const mapCyberpunk = `
    - COLOR PALETTE: Deep dark backgrounds (Black, Midnight Blue) with neon accents (Cyan, Magenta, Electric Green).
    - COMPOSITION: Angular geometric shapes, glowing edges, tech lines, potential glitch effects.
    - TEXTURE: Glossy, metallic, emissive (glowing) elements. High contrast.`;

const mapPixelArt = `
    - COLOR PALETTE: Limited palette (16 or 32 colors). High saturation.
    - COMPOSITION: Strict pixel-grid alignment. Blocky shapes. Distinct outlines.
    - TEXTURE: No anti-aliasing, no blur. Sharp square pixels. Retro aesthetic.`;

const mapVintageBadge = `
    - COLOR PALETTE: Earth tones, desaturated colors, sepia, or monochrome (white on black for chalkboard).
    - COMPOSITION: Emblematic, centered, symmetrical. Classic badge aesthetics.
    - TEXTURE: High texture focus (wood grain, paper grain, chalk dust, grunge/weathering).`;

const mapGradient = `
    - COLOR PALETTE: Vibrant, highly saturated spectrums. Analogous color blending.
    - COMPOSITION: Fluid shapes, translucency, blurring, layered depth.
    - TEXTURE: Glassy, smooth, ethereal. Light diffraction effects.`;

const mapIsometric = `
    - COLOR PALETTE: Realistic lighting influence. Subsurface scattering colors for gummy/glass.
    - COMPOSITION: 3D perspective (45 degrees for isometric). Focus on volume, weight, and physical properties.
    - TEXTURE: High fidelity rendering, specular highlights, realistic shadows.`;


const styleMap = new Map<IconStyle, string>([
  [IconStyle.MINIMALIST, mapMinimalist],
  [IconStyle.CORPORATE, mapMinimalist],
  [IconStyle.NEUMORPHIC, mapNeumorphic],
  [IconStyle.CLAYMORPHIC, mapNeumorphic],
  [IconStyle.CYBERPUNK, mapCyberpunk],
  [IconStyle.FUTURISTIC_UI, mapCyberpunk],
  [IconStyle.HOLOGRAPHIC, mapCyberpunk],
  [IconStyle.PIXEL_ART, mapPixelArt],
  [IconStyle.VINTAGE_BADGE, mapVintageBadge],
  [IconStyle.WOOD_CARVED, mapVintageBadge],
  [IconStyle.SKETCH, mapVintageBadge],
  [IconStyle.CHALKBOARD, mapVintageBadge],
  [IconStyle.GRADIENT, mapGradient],
  [IconStyle.GLASSMORPHISM, mapGradient],
  [IconStyle.ISOMETRIC, mapIsometric],
  [IconStyle.REALISTIC, mapIsometric],
  [IconStyle.GUMMY, mapIsometric],
  [IconStyle.ORIGAMI, mapIsometric],
]);

const getStyleDetailsMap = (style: IconStyle): string => {
  const predefined = styleMap.get(style);
  if (predefined) {
    return predefined;
  }
  return `
    - COLOR PALETTE: Professional and harmonious color scheme matching the visual style description: "${style}".
    - COMPOSITION: Balanced and iconic.`;
};


const iterations = 10_000_000;
const stylesToTest = Object.values(IconStyle);
const numStyles = stylesToTest.length;

let result1 = '';
const startOld = performance.now();
for (let i = 0; i < iterations; i++) {
  result1 = getStyleDetailsOld(stylesToTest[i % numStyles]);
}
const endOld = performance.now();

let result2 = '';
const startMap = performance.now();
for (let i = 0; i < iterations; i++) {
  result2 = getStyleDetailsMap(stylesToTest[i % numStyles]);
}
const endMap = performance.now();

console.log(`Old Implementation: ${(endOld - startOld).toFixed(2)}ms`);
console.log(`Map Implementation: ${(endMap - startMap).toFixed(2)}ms`);
console.log(`Improvement (Map): ${(((endOld - startOld) - (endMap - startMap)) / (endOld - startOld) * 100).toFixed(2)}%`);
