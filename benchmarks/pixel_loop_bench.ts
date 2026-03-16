const runBenchmark = () => {
  const width = 1024;
  const height = 1024;
  const size = width * height * 4;
  const data = new Uint8ClampedArray(size);

  for (let i = 0; i < size; i+=4) {
    if (Math.random() > 0.8) {
        data[i] = 255;
        data[i+1] = 255;
        data[i+2] = 255;
        data[i+3] = 255; // Background
    } else if (Math.random() > 0.5) {
        data[i] = 100;
        data[i+1] = 100;
        data[i+2] = 100;
        data[i+3] = 5; // Transparent
    } else {
        data[i] = 100;
        data[i+1] = 100;
        data[i+2] = 100;
        data[i+3] = 255; // Solid
    }
  }

  const canvas = { width, height }; // Mock canvas

  const iterations = 100;
  console.log(`Running pixel loop benchmark for ${iterations} iterations on ${width}x${height} image...`);

  // Original Implementation
  const startOriginal = performance.now();
  for (let i = 0; i < iterations; i++) {
    let minX = width, minY = height, maxX = 0, maxY = 0;
    let found = false;
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        const index = (y * canvas.width + x) * 4;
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
      }
    }
  }
  const endOriginal = performance.now();
  console.log(`Original: ${(endOriginal - startOriginal).toFixed(2)}ms`);

  // Optimized Implementation (Incremental Index)
  const startOptimized = performance.now();
  for (let i = 0; i < iterations; i++) {
    let minX = width, minY = height, maxX = 0, maxY = 0;
    let found = false;
    let index = 0;
    const w = canvas.width; // Cache width
    const h = canvas.height; // Cache height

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
  const endOptimized = performance.now();
  console.log(`Optimized (Incremental Index): ${(endOptimized - startOptimized).toFixed(2)}ms`);

  // Uint32Array 32bit - check if we can skip some assignments
  const startUint32 = performance.now();
  for (let i = 0; i < iterations; i++) {
    let minX = width, minY = height, maxX = 0, maxY = 0;
    let found = false;
    const w = canvas.width;
    const h = canvas.height;

    const isLittleEndian = new Uint32Array(new Uint8Array([1, 0, 0, 0]).buffer)[0] === 1;
    const data32 = new Uint32Array(data.buffer);

    if (isLittleEndian) {
        let index = 0;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const pixel = data32[index++];

            // Fast check alpha <= 10
            if ((pixel >>> 24) <= 10) continue;

            const isBackground = (pixel & 0xFF) > 250 && ((pixel >> 8) & 0xFF) > 250 && ((pixel >> 16) & 0xFF) > 250 && (pixel >>> 24) > 250;
            if (!isBackground) {
              // optimize min/max updates
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
              found = true;
            }
          }
        }
    } else {
        // big endian fallback
        let index = 0;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const pixel = data32[index++];

            // Alpha is lowest byte
            if ((pixel & 0xFF) <= 10) continue;

            const isBackground = (pixel >>> 24) > 250 && ((pixel >> 16) & 0xFF) > 250 && ((pixel >> 8) & 0xFF) > 250 && (pixel & 0xFF) > 250;
            if (!isBackground) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
              found = true;
            }
          }
        }
    }
  }
  const endUint32 = performance.now();
  console.log(`Uint32Array: ${(endUint32 - startUint32).toFixed(2)}ms`);

  console.log(`Improvement over Original: ${((1 - (endUint32 - startUint32) / (endOriginal - startOriginal)) * 100).toFixed(2)}%`);
  console.log(`Improvement over Optimized: ${((1 - (endUint32 - startUint32) / (endOptimized - startOptimized)) * 100).toFixed(2)}%`);
};

runBenchmark();
