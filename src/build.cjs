
const fs=require('fs'),read=n=>fs.readFileSync(__dirname+'/'+n,'utf8'),lucide=require('lucide')
const icons={}
for(let k of 'ArrowRight Compass GraduationCap Notebook CalendarDays UserRound BookOpen Bell ChevronRight Signal Wifi BatteryFull Clock3 Sigma Check Play Flag RotateCcw ArrowLeft Lightbulb X Heart LayoutGrid ChevronLeft Monitor Smartphone Columns2 ZoomIn'.split(' '))icons[k]=lucide[k].map(([tag,attr])=>`<${tag} ${Object.entries(attr).map(([k,v])=>`${k}="${v}"`).join(' ')}/>`).join('')
let license=fs.readFileSync(require.resolve('lucide').split('/dist/')[0]+'/LICENSE','utf8')
let source=`<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Dobromath — 31 дизайн</title><style>${read('screens.css')+read('gallery.css')}</style></head><body><main></main><!--${license}--><script>const icons=${JSON.stringify(icons)};\n${['designs','illustrations','ui','topics','lesson','gallery'].map(n=>read(n+'.js')).join('\n')}</script></body></html>`
fs.writeFileSync(__dirname+'/../Dobromath.html',source)

fs.writeFileSync(__dirname+'/../Dobromath-31.html',source.replace('<body>','<body data-start="31">').replace('Dobromath — 31 дизайн','Dobromath — Бесконечность'))
