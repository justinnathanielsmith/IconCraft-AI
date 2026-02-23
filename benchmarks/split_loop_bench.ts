
const runBenchmark = () => {
  const width = 1024;
  const height = 1024;
  const size = width * height * 4;
  const data = new Uint8ClampedArray(size);

  // 1. Create a "Centered Icon" scenario
  for (let i = 0; i < size; i += 4) {
    data[i] = 255;     // R
    data[i + 1] = 255; // G
    data[i + 2] = 255; // B
    data[i + 3] = 255; // A
  }

  const cx = width / 2;
  const cy = height / 2;
  const radius = 200;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      if (dist < radius) {
        const index = (y * width + x) * 4;
        data[index] = 0;
        data[index + 1] = 0;
        data[index + 2] = 0;
        data[index + 3] = 255;
      }
    }
  }

  const canvas = { width, height };
  const iterations = 50;
  const w = canvas.width;
  const h = canvas.height;
  const stride = w * 4;

  console.log(`Running split loop benchmark for ${iterations} iterations on ${width}x${height} image (Centered Icon)...`);

  // --- Baseline ---
  const startBaseline = performance.now();
  for (let i = 0; i < iterations; i++) {
    let minX = width, minY = height, maxX = 0, maxY = 0;
    let found = false;
    let index = 0;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const alpha = data[index + 3];
        const r = data[index];
        const g = data[index + 1];
        const b = data[index + 2];

        const isBackground = r > 250 && g > 250 && b > 250 && alpha > 250;
        if (alpha > 10 && !isBackground) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          found = true;
        }
        index += 4;
      }
    }
  }
  const endBaseline = performance.now();
  console.log(`Baseline (Incremental): ${(endBaseline - startBaseline).toFixed(2)}ms`);


  // --- Optimization: Uint32 Smart Scan ---
  const data32 = new Uint32Array(data.buffer);

  const startOptimized = performance.now();
  for (let i = 0; i < iterations; i++) {
    let minX = w, minY = 0, maxX = 0, maxY = 0;

    let foundMinY = false;
    let foundMaxY = false;

    // 1. Find minY
    for (let y = 0; y < h; y++) {
      let idx = y * w; // Pixel index
      for (let x = 0; x < w; x++) {
        const pixel = data32[idx];
        const alpha = pixel >>> 24;
        if (alpha > 10) {
             const b = (pixel >> 16) & 0xFF;
             const g = (pixel >> 8) & 0xFF;
             const r = pixel & 0xFF;
             if (!(r > 250 && g > 250 && b > 250 && alpha > 250)) {
                 minY = y;
                 foundMinY = true;
                 break;
             }
        }
        idx++;
      }
      if (foundMinY) break;
    }

    if (!foundMinY) continue;

    // 2. Find maxY
    for (let y = h - 1; y >= minY; y--) {
      let idx = y * w;
      for (let x = 0; x < w; x++) {
        const pixel = data32[idx];
        const alpha = pixel >>> 24;
        if (alpha > 10) {
             const b = (pixel >> 16) & 0xFF;
             const g = (pixel >> 8) & 0xFF;
             const r = pixel & 0xFF;
             if (!(r > 250 && g > 250 && b > 250 && alpha > 250)) {
                 maxY = y;
                 foundMaxY = true;
                 break;
             }
        }
        idx++;
      }
      if (foundMaxY) break;
    }

    // 3. Scan intermediate rows
    for (let y = minY; y <= maxY; y++) {
        const rowStart = y * w;

        let idx = rowStart;
        for (let x = 0; x < minX; x++) {
             const pixel = data32[idx];
             const alpha = pixel >>> 24;
             if (alpha > 10) {
                 const b = (pixel >> 16) & 0xFF;
                 const g = (pixel >> 8) & 0xFF;
                 const r = pixel & 0xFF;
                 if (!(r > 250 && g > 250 && b > 250 && alpha > 250)) {
                     minX = x;
                     break;
                 }
             }
             idx++;
        }

        idx = rowStart + (w - 1);
        for (let x = w - 1; x > maxX; x--) {
             const pixel = data32[idx];
             const alpha = pixel >>> 24;
             if (alpha > 10) {
                 const b = (pixel >> 16) & 0xFF;
                 const g = (pixel >> 8) & 0xFF;
                 const r = pixel & 0xFF;
                 if (!(r > 250 && g > 250 && b > 250 && alpha > 250)) {
                     maxX = x;
                     break;
                 }
             }
             idx--;
        }
    }
  }
  const endOptimized = performance.now();
  console.log(`Optimized (Uint32 Smart Scan): ${(endOptimized - startOptimized).toFixed(2)}ms`);

  const baselineTime = endBaseline - startBaseline;
  const optimizedTime = endOptimized - startOptimized;
  console.log(`Speedup: ${(baselineTime / optimizedTime).toFixed(2)}x`);
};

runBenchmark();
