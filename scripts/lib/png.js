// Minimal encoder for 8 bit PNGs: indexed with a transparent palette entry, greyscale, RGB and RGBA.
import { deflateSync, inflateSync, crc32 } from 'node:zlib'

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])

function chunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii')
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(data, crc32(typeBuf)))
  return Buffer.concat([len, typeBuf, data, crc])
}

// type is the PNG colour type, channels the bytes per pixel, extra any chunks that go before the image data
function encode(data, width, height, type, channels, extra = []) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = type
  ihdr[10] = 0 // compression
  ihdr[11] = 0 // filter
  ihdr[12] = 0 // interlace

  // Each scanline gets a leading filter byte of 0 (no filtering)
  const stride = width * channels
  const raw = Buffer.alloc((stride + 1) * height)
  for (const y of Array(height).keys()) {
    raw.set(data.subarray(y * stride, (y + 1) * stride), y * (stride + 1) + 1)
  }
  return Buffer.concat([SIGNATURE, chunk('IHDR', ihdr), ...extra, chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
}

// indices: one palette index per pixel, row major
// palette: array of [r, g, b], index 0 is written as fully transparent unless opaque is set
export function encodeIndexedPng(indices, width, height, palette, { opaque = false } = {}) {
  const extra = [chunk('PLTE', Buffer.from(palette.flat()))]
  if (!opaque) extra.push(chunk('tRNS', Buffer.from([0])))
  return encode(indices, width, height, 3, 1, extra)
}

export const encodeGreyPng = (values, width, height) => encode(values, width, height, 0, 1)
export const encodeRgbPng = (rgb, width, height) => encode(rgb, width, height, 2, 3)
export const encodeRgbaPng = (rgba, width, height) => encode(rgba, width, height, 6, 4)

// Decode an 8 bit RGBA PNG. Renderers multiply colour by alpha on the way through, which loses it under thin alpha,
// so the sprites are read with this instead
export function decodeRgbaPng(png) {
  const width = png.readUInt32BE(16), height = png.readUInt32BE(20)
  if (png[24] !== 8 || png[25] !== 6 || png[28] !== 0) throw new Error('not an 8 bit RGBA PNG without interlacing')
  const parts = []
  let at = 8
  while (at < png.length) {
    const size = png.readUInt32BE(at)
    if (png.toString('ascii', at + 4, at + 8) === 'IDAT') parts.push(png.subarray(at + 8, at + 8 + size))
    at += size + 12
  }
  const raw = inflateSync(Buffer.concat(parts)), stride = width * 4, data = new Uint8Array(stride * height)
  for (const y of Array(height).keys()) {
    const filter = raw[y * (stride + 1)]
    for (const x of Array(stride).keys()) {
      const i = y * stride + x, a = x > 3 ? data[i - 4] : 0, b = y ? data[i - stride] : 0, c = x > 3 && y ? data[i - stride - 4] : 0
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c)
      const guess = [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][filter]
      data[i] = raw[y * (stride + 1) + 1 + x] + guess
    }
  }
  return { width, height, data }
}
