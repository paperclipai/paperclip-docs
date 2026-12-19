/**
 * png.mjs — read a PNG into raw pixels and compare two images, with no dependency beyond Node.
 *
 * Covers what the capture engine writes (8-bit RGB or RGBA, not interlaced). Anything else throws, so a
 * comparison never reports "identical" for a file it could not read.
 */
import { inflateSync } from "node:zlib";
import { readFileSync } from "node:fs";

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Width and height from the header alone (cheap: no pixel data is decoded). */
export function pngSize(buf) {
  if (buf.length < 24 || !buf.subarray(0, 8).equals(SIGNATURE)) throw new Error("not a PNG");
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

/** Decode to { width, height, channels, data } where data holds `channels` bytes per pixel, row by row. */
export function decodePng(buf) {
  if (!buf.subarray(0, 8).equals(SIGNATURE)) throw new Error("not a PNG");
  let pos = 8, header = null;
  const idat = [];
  while (pos + 8 <= buf.length) {
    const length = buf.readUInt32BE(pos);
    const type = buf.toString("latin1", pos + 4, pos + 8);
    const body = buf.subarray(pos + 8, pos + 8 + length);
    if (type === "IHDR") {
      header = { width: body.readUInt32BE(0), height: body.readUInt32BE(4), depth: body[8], color: body[9], interlace: body[12] };
    } else if (type === "IDAT") idat.push(body);
    else if (type === "IEND") break;
    pos += 12 + length;
  }
  if (!header) throw new Error("PNG has no header");
  const channels = { 2: 3, 6: 4 }[header.color];
  if (header.depth !== 8 || !channels || header.interlace) {
    throw new Error(`unsupported PNG (depth ${header.depth}, colour type ${header.color}, interlace ${header.interlace})`);
  }
  const { width, height } = header;
  const stride = width * channels;
  const raw = inflateSync(Buffer.concat(idat));
  if (raw.length < (stride + 1) * height) throw new Error("PNG pixel data is truncated");
  const data = new Uint8Array(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const src = y * (stride + 1) + 1;
    const dst = y * stride;
    const up = dst - stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? data[dst + x - channels] : 0; // left
      const b = y > 0 ? data[up + x] : 0; // above
      const c = x >= channels && y > 0 ? data[up + x - channels] : 0; // above left
      let predicted = 0;
      if (filter === 1) predicted = a;
      else if (filter === 2) predicted = b;
      else if (filter === 3) predicted = (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        predicted = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      } else if (filter !== 0) throw new Error(`unknown PNG filter ${filter}`);
      data[dst + x] = (raw[src + x] + predicted) & 0xff;
    }
  }
  return { width, height, channels, data };
}

/**
 * Compare two PNG files.
 *   { same_size: false, was: [w, h], now: [w, h] }           the crop itself changed
 *   { same_size: true, differing: 0..1, rows: 0..1 }         share of pixels (and of pixel rows) that differ
 * A pixel differs when any colour channel is more than `tolerance` apart, which ignores antialiasing noise.
 */
export function comparePng(pathA, pathB, { tolerance = 24 } = {}) {
  const bufA = readFileSync(pathA), bufB = readFileSync(pathB);
  const sa = pngSize(bufA), sb = pngSize(bufB);
  if (sa.width !== sb.width || sa.height !== sb.height) {
    return { same_size: false, was: [sa.width, sa.height], now: [sb.width, sb.height] };
  }
  if (bufA.equals(bufB)) return { same_size: true, differing: 0, rows: 0 };
  const a = decodePng(bufA), b = decodePng(bufB);
  let differing = 0, rows = 0;
  for (let y = 0; y < a.height; y++) {
    let rowDiffers = false;
    for (let x = 0; x < a.width; x++) {
      const i = (y * a.width + x) * a.channels, j = (y * b.width + x) * b.channels;
      if (Math.abs(a.data[i] - b.data[j]) > tolerance || Math.abs(a.data[i + 1] - b.data[j + 1]) > tolerance || Math.abs(a.data[i + 2] - b.data[j + 2]) > tolerance) {
        differing++;
        rowDiffers = true;
      }
    }
    if (rowDiffers) rows++;
  }
  return { same_size: true, differing: differing / (a.width * a.height), rows: rows / a.height };
}
