import { Resvg } from '@resvg/resvg-js'
import fs from 'node:fs'
import { build } from 'esbuild'
import { parse } from 'yaml'
import { createHash } from 'node:crypto'
const read = (f) => fs.readFileSync(f, 'utf8')
fs.mkdirSync('dist', { recursive: true })
fs.mkdirSync('tmp', { recursive: true })
const design = parse(read('DESIGN.md').split('---')[1])
const src = (f) => read('src/' + f + '.js')
const symbols = src('designs').split('const num=')[1]
const art = src('topics')
  .split('function lessonFire')[1]
  .split('const topicSelect')[0]
const plot = src('illustrations').split('function infinityPlot')[1]
fs.writeFileSync(
  'tmp/art.js',
  'const num=' +
    symbols +
    '\nfunction lessonFire' +
    art +
    '\nfunction infinityPlot' +
    plot +
    '\nexport {topicArt,lessonFire,infinityIcon,hex};export const banner=svg(infinityPlot("#191911","#fff"));',
)
const vars = []
function tokens(obj, prefix = '') {
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'object') tokens(value, prefix + key + '-')
    else
      vars.push(
        '--' +
          prefix +
          key +
          ':' +
          String(value).replace(
            /^\{(.+)\}$/,
            (m, k) => 'var(--' + k.replaceAll('.', '-') + ')',
          ),
      )
  }
}
tokens(design.colors)
for (const name of ['colors', 'rounded', 'spacing', 'typography', 'components'])
  tokens(design[name], name + '-')
fs.writeFileSync('tmp/theme.css', ':root{' + vars.join(';') + '}')
fs.writeFileSync(
  'dist/mark.svg',
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320"><rect width="400" height="320" rx="72" fill="#ffd21f"/><path d="' +
    symbols.match(/const infinityPath = '([^']+)'/)[1] +
    '" fill="none" stroke="#191911" stroke-width="36"/></svg>',
)
const icon = read('dist/mark.svg')
  .replace('0 0 400 320', '-32 -72 464 464')
  .replace(/<rect[^>]*\/>/, '')
for (const width of [192, 512, 1024])
  fs.writeFileSync(
    'dist/icon' + width + '.png',
    new Resvg(icon, {
      background: '#ffd21f',
      fitTo: { mode: 'width', value: width },
    })
      .render()
      .asPng(),
  )
fs.copyFileSync('web/manifest.webmanifest', 'dist/manifest.webmanifest')
await build({
  entryPoints: ['web/app.jsx'],
  bundle: true,
  minify: true,
  define: {
    'import.meta.env': JSON.stringify({PRIVATE_SITE:false}),
    'process.env.MOBILE_API': JSON.stringify(process.env.MOBILE_API || ''),
    'process.env.NODE_ENV': '"production"',
  },
  outfile: 'dist/app.js',
  loader: { '.woff': 'file', '.woff2': 'file', '.ttf': 'file' },
  target: ['safari16', 'chrome110'],
})
fs.copyFileSync('web/index.html', 'dist/index.html')
const files = fs
  .readdirSync('dist')
  .filter(
    (f) => !f.endsWith('.txt') && f !== 'sw.js' && !/\.(woff|ttf)$/.test(f),
  )
const hash = createHash('sha256')
files.forEach((f) => hash.update(fs.readFileSync('dist/' + f)))
fs.writeFileSync(
  'dist/sw.js',
  'const name="dobromath-' +
    hash.digest('hex').slice(0, 12) +
    '",files=' +
    JSON.stringify(files) +
    ';\n' +
    read('web/sw.js'),
)
console.log('Готово · dist/')
