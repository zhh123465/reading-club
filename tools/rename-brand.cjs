/** 全仓替换品牌名（跳过 .git / node_modules / 截图） */
const fs = require('fs')
const path = require('path')

const ROOT = 'D:/develop/reading-club'
const FROM = '丹书札记'
const TO = '丹书札记'
const SKIP = new Set(['.git', 'node_modules', 'shots', 'preview-qr.png'])
let changed = 0

function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    if (SKIP.has(name)) continue
    const p = path.join(dir, name)
    const st = fs.statSync(p)
    if (st.isDirectory()) {
      walk(p)
      continue
    }
    if (!/\.(md|html|js|json|wxml|wxss|css|cjs|txt)$/.test(name)) continue
    const raw = fs.readFileSync(p, 'utf8')
    if (raw.indexOf(FROM) < 0) continue
    fs.writeFileSync(p, raw.split(FROM).join(TO), 'utf8')
    changed++
    console.log('updated', path.relative(ROOT, p))
  }
}

walk(ROOT)
console.log('FILES', changed)
