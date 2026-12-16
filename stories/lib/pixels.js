// Reads an image back as bytes, keeping the first count channels of each pixel
export async function readImage(url, count = 4) {
  const img = await createImageBitmap(await (await fetch(url)).blob())
  const ctx = new OffscreenCanvas(img.width, img.height).getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0)
  const { data } = ctx.getImageData(0, 0, img.width, img.height)
  return Uint8Array.from({ length: img.width * img.height * count }, (_, i) => data[Math.floor(i / count) * 4 + (i % count)])
}

// Run draw on every animation frame for as long as the node is on the page
export function animate(node, draw) {
  let shown = false
  const tick = now => {
    if (shown && !node.isConnected) return
    shown ||= node.isConnected
    draw(now / 1000)
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}
