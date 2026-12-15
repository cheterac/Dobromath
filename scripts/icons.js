import fs from 'node:fs'
import { Resvg } from '@resvg/resvg-js'
import { lessonFire } from '../tmp/art.js'
const res = 'mobile/android/app/src/main/res/'
for (const lit of [true, false]) {
  const svg = lessonFire(lit).match(/<svg.*<\/svg>/)[0]
  const image = new Resvg(svg, { fitTo: { mode: 'width', value: 128 } })
    .render()
    .asPng()
  const name = lit ? 'fire_on' : 'fire_off'
  fs.writeFileSync(res + 'drawable/' + name + '.png', image)
  fs.writeFileSync('mobile/ios/App/Today/' + name + '.png', image)
}
const icon = 'dist/icon1024.png'
fs.copyFileSync(
  icon,
  'mobile/ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png',
)
for (const d of fs.readdirSync(res)) {
  if (d.startsWith('mipmap-') && !d.includes('anydpi')) {
    for (const f of fs.readdirSync(res + d).filter((f) => f.endsWith('.png')))
      fs.copyFileSync('dist/icon192.png', res + d + '/' + f)
  }
  if (d.startsWith('drawable') && fs.existsSync(res + d + '/splash.png'))
    fs.copyFileSync(icon, res + d + '/splash.png')
}
for (const f of fs
  .readdirSync('mobile/ios/App/App/Assets.xcassets/Splash.imageset')
  .filter((f) => f.endsWith('.png')))
  fs.copyFileSync(
    icon,
    'mobile/ios/App/App/Assets.xcassets/Splash.imageset/' + f,
  )
