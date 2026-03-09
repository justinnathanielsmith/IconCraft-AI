const runBenchmark = () => {
  const width = 1024;
  const height = 1024;
  const size = width * height * 4;
  const data = new Uint8ClampedArray(size);

  // Fill with random data
  for (let i = 0; i < size; i++) {
    data[i] = Math.floor(Math.random() * 256);
  }

  const canvas = { width, height };
  const isLittleEndian = new Uint32Array(new Uint8Array([1, 0, 0, 0]).buffer)[0] === 1;

  const iterations = 100;

  const startUint8 = performance.now();
  for (let i = 0; i < iterations; i++) {
    let minX = width, minY = height, maxX = 0, maxY = 0;
    let found = false;
    let index = 0;
    const w = canvas.width;
    const h = canvas.height;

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
  const endUint8 = performance.now();

  const data32 = new Uint32Array(data.buffer);
  const startUint32 = performance.now();
  for (let i = 0; i < iterations; i++) {
    let minX = width, minY = height, maxX = 0, maxY = 0;
    let found = false;
    let index = 0;
    const w = canvas.width;
    const h = canvas.height;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const pixel = data32[index];
        // little endian: ABGR (alpha is highest byte)
        // big endian: RGBA (alpha is lowest byte)

        // Let's implement early bailout for common colors
        // Pure transparent (alpha < 10):
        const alpha = isLittleEndian ? (pixel >>> 24) : (pixel & 0xff);

        if (alpha > 10) {
            const r = isLittleEndian ? (pixel & 0xff) : (pixel >>> 24);
            const g = isLittleEndian ? ((pixel >>> 8) & 0xff) : ((pixel >>> 16) & 0xff);
            const b = isLittleEndian ? ((pixel >>> 16) & 0xff) : ((pixel >>> 8) & 0xff);

            const isBackground = r > 250 && g > 250 && b > 250 && alpha > 250;
            if (!isBackground) {
              if (x < minX) minX = x;
              if (y < minY) minY = y;
              if (x > maxX) maxX = x;
              if (y > maxY) maxY = y;
              found = true;
            }
        }
        index++;
      }
    }
  }
  const endUint32 = performance.now();

  console.log(`Uint8: ${(endUint8 - startUint8).toFixed(2)}ms`);
  console.log(`Uint32: ${(endUint32 - startUint32).toFixed(2)}ms`);
  console.log(`Improvement: ${((1 - (endUint32 - startUint32) / (endUint8 - startUint8)) * 100).toFixed(2)}%`);
};

runBenchmark();
