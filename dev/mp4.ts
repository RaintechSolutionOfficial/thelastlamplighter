/** Writes an MP4 file out of H.264 pictures and AAC sound that a browser has already packed. No other program is needed. */
export interface Track { sizes: number[]; data: Uint8Array; desc: Uint8Array }
export interface Film { width: number; height: number; fps: number; video: Track & { keys: number[]; matrix: number }; audio: Track & { rate: number } }

const u8 = (...v: number[]) => new Uint8Array(v), u16 = (v: number) => u8(v >> 8 & 255, v & 255), u32 = (v: number) => u8(v >>> 24, v >>> 16 & 255, v >>> 8 & 255, v & 255), text = (s: string) => new TextEncoder().encode(s), zero = (n: number) => new Uint8Array(n);
const join = (list: Uint8Array[]) => { const o = new Uint8Array(list.reduce((a, b) => a + b.length, 0)); let i = 0; for (const b of list) { o.set(b, i); i += b.length; } return o; };
const box = (name: string, ...parts: Uint8Array[]) => { const b = join(parts); return join([u32(b.length + 8), text(name), b]); };
const full = (name: string, flags: number, ...parts: Uint8Array[]) => box(name, u32(flags), ...parts); // a version of 0, then the flags
const list32 = (v: number[]) => join(v.map(u32));
const MATRIX = list32([65536, 0, 0, 0, 65536, 0, 0, 0, 0x40000000]);
const DINF = box('dinf', full('dref', 0, u32(1), full('url ', 1)));
/** A length inside an `esds` box takes four bytes. */
const tagged = (tag: number, ...parts: Uint8Array[]) => { const b = join(parts); return join([u8(tag, 0x80 | b.length >> 21 & 127, 0x80 | b.length >> 14 & 127, 0x80 | b.length >> 7 & 127, b.length & 127), b]); };

export function mp4(f: Film): Uint8Array {
  const V = f.video, A = f.audio, TS = f.fps * 256, frames = V.sizes.length, AF = 1024, ms = Math.round(frames / f.fps * 1000);
  // Half a second of pictures, then the sound that goes with them, so that a player never has to jump about.
  const per = Math.round(f.fps / 2), order: { video: boolean; from: number; count: number }[] = []; let v = 0, a = 0;
  while (v < frames || a < A.sizes.length) { const n = Math.min(per, frames - v); if (n > 0) { order.push({ video: true, from: v, count: n }); v += n; } const upTo = v >= frames ? A.sizes.length : Math.min(A.sizes.length, Math.ceil((v / f.fps * A.rate) / AF)); if (upTo > a) { order.push({ video: false, from: a, count: upTo - a }); a = upTo; } }
  const starts = (sizes: number[]) => { const o = [0]; for (const s of sizes) o.push(o[o.length - 1]! + s); return o; }, vs = starts(V.sizes), as = starts(A.sizes);
  const pieces = order.map(c => c.video ? V.data.subarray(vs[c.from]!, vs[c.from + c.count]!) : A.data.subarray(as[c.from]!, as[c.from + c.count]!));
  const ftyp = box('ftyp', text('isom'), u32(512), text('isomiso2avc1mp41'));
  const chunks = (video: boolean) => order.map((c, i) => ({ ...c, i })).filter(c => c.video === video);
  // How many samples each chunk holds, written only where the number changes.
  const stsc = (video: boolean) => { const r: number[] = []; let last = -1, n = 0; chunks(video).forEach((c, k) => { if (c.count !== last) { r.push(k + 1, c.count, 1); n++; last = c.count; } }); return full('stsc', 0, u32(n), list32(r)); };
  const moov = (at: number[]) => {
    const stco = (video: boolean) => { const c = chunks(video); return full('stco', 0, u32(c.length), list32(c.map(x => at[x.i]!))); }, stsz = (t: Track) => full('stsz', 0, u32(0), u32(t.sizes.length), list32(t.sizes));
    const tkhd = (id: number, w: number, h: number, sound: number) => full('tkhd', 3, u32(0), u32(0), u32(id), u32(0), u32(ms), zero(8), u16(0), u16(sound), u16(sound ? 256 : 0), u16(0), MATRIX, u32(w * 65536), u32(h * 65536));
    const avc1 = box('avc1', zero(6), u16(1), zero(16), u16(f.width), u16(f.height), u32(0x480000), u32(0x480000), u32(0), u16(1), zero(32), u16(24), u16(0xffff), box('avcC', V.desc), box('colr', text('nclx'), u16(1), u16(V.matrix === 1 ? 1 : 6), u16(V.matrix), u8(0)), box('pasp', u32(1), u32(1)));
    const esds = full('esds', 0, tagged(3, u16(2), u8(0), tagged(4, u8(0x40, 0x15), u8(0, 0x18, 0), u32(256000), u32(192000), tagged(5, A.desc)), tagged(6, u8(2))));
    const mp4a = box('mp4a', zero(6), u16(1), zero(8), u16(2), u16(16), zero(4), u32(A.rate * 65536), esds);
    const video = box('trak', tkhd(1, f.width, f.height, 0), box('mdia', full('mdhd', 0, u32(0), u32(0), u32(TS), u32(frames * 256), u16(0x55c4), u16(0)), full('hdlr', 0, u32(0), text('vide'), zero(12), text('Video\0')), box('minf', full('vmhd', 1, zero(8)), DINF, box('stbl', full('stsd', 0, u32(1), avc1), full('stts', 0, u32(1), u32(frames), u32(256)), full('stss', 0, u32(V.keys.length), list32(V.keys.map(k => k + 1))), stsc(true), stsz(V), stco(true)))));
    // The sound comes in whole blocks, so it runs a little past the picture; the edit list ends them together.
    const audio = box('trak', tkhd(2, 0, 0, 1), box('edts', full('elst', 0, u32(1), u32(ms), u32(0), u16(1), u16(0))), box('mdia', full('mdhd', 0, u32(0), u32(0), u32(A.rate), u32(A.sizes.length * AF), u16(0x55c4), u16(0)), full('hdlr', 0, u32(0), text('soun'), zero(12), text('Sound\0')), box('minf', full('smhd', 0, zero(4)), DINF, box('stbl', full('stsd', 0, u32(1), mp4a), full('stts', 0, u32(1), u32(A.sizes.length), u32(AF)), stsc(false), stsz(A), stco(false)))));
    return box('moov', full('mvhd', 0, u32(0), u32(0), u32(1000), u32(ms), u32(65536), u16(256), zero(10), MATRIX, zero(24), u32(3)), video, audio);
  };
  let p = ftyp.length + moov(order.map(() => 0)).length + 8; const at = pieces.map(b => { const q = p; p += b.length; return q; });
  return join([ftyp, moov(at), u32(8 + pieces.reduce((n, b) => n + b.length, 0)), text('mdat'), ...pieces]);
}
