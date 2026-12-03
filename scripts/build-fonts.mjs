// Converts Lato (from @fontsource) into the JSON "typeface" format Three.js uses for 3D text.
// Same conversion as three/addons TTFLoader, run once at build time. Only needed glyphs are kept.
import fs from 'node:fs'
import opentype from 'opentype.js'
import { Font } from 'three/examples/jsm/loaders/FontLoader.js'

const CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789&.,'-!?"
const jobs = [[900, 'lato-black'], [700, 'lato-bold']]
const reversed = process.argv.includes('--reversed')

function reverseCommands(commands) {
  const paths = []; let path
  for (const c of commands) {
    if (c.type.toLowerCase() === 'm') { path = [c]; paths.push(path) }
    else if (c.type.toLowerCase() !== 'z') path.push(c)
  }
  const out = []
  for (const p of paths) {
    out.push({ type: 'm', x: p[p.length - 1].x, y: p[p.length - 1].y })
    for (let i = p.length - 1; i > 0; i--) {
      const c = p[i], r = { type: c.type }
      if (c.x2 !== undefined) { r.x1 = c.x2; r.y1 = c.y2; r.x2 = c.x1; r.y2 = c.y1 }
      else if (c.x1 !== undefined) { r.x1 = c.x1; r.y1 = c.y1 }
      r.x = p[i - 1].x; r.y = p[i - 1].y; out.push(r)
    }
  }
  return out
}

function convert(font) {
  const round = Math.round
  const scale = 100000 / ((font.unitsPerEm || 2048) * 72)
  const glyphs = {}
  for (const ch of CHARS) {
    const glyph = font.charToGlyph(ch)
    const token = { ha: round(glyph.advanceWidth * scale), x_min: round((glyph.xMin || 0) * scale), x_max: round((glyph.xMax || 0) * scale), o: '' }
    let cmds = glyph.path.commands
    if (reversed) cmds = reverseCommands(cmds)
    for (const c of cmds) {
      const t = c.type.toLowerCase() === 'c' ? 'b' : c.type.toLowerCase()
      token.o += t + ' '
      if (c.x !== undefined) token.o += round(c.x * scale) + ' ' + round(c.y * scale) + ' '
      if (c.x1 !== undefined) token.o += round(c.x1 * scale) + ' ' + round(c.y1 * scale) + ' '
      if (c.x2 !== undefined) token.o += round(c.x2 * scale) + ' ' + round(c.y2 * scale) + ' '
    }
    glyphs[ch] = token
  }
  return {
    glyphs, familyName: font.getEnglishName('fullName'),
    ascender: round(font.ascender * scale), descender: round(font.descender * scale),
    underlinePosition: font.tables.post.underlinePosition, underlineThickness: font.tables.post.underlineThickness,
    boundingBox: { xMin: font.tables.head.xMin, xMax: font.tables.head.xMax, yMin: font.tables.head.yMin, yMax: font.tables.head.yMax },
    resolution: 1000,
  }
}

for (const [weight, name] of jobs) {
  const buf = fs.readFileSync(`node_modules/@fontsource/lato/files/lato-latin-${weight}-normal.woff`)
  const json = convert(opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)))
  const shapes = new Font(json).generateShapes('Dao', 1)
  const holes = shapes.reduce((n, s) => n + s.holes.length, 0)
  console.log(`${name}: ${Object.keys(json.glyphs).length} glyphs, 'Dao' -> ${shapes.length} shapes / ${holes} holes`)
  fs.writeFileSync(`src/fonts/${name}.typeface.json`, JSON.stringify(json))
}
