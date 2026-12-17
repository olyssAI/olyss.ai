// Optional local design review for Olyss. The --check mode requires only Node.js.
// Usage from the app root: node qa/review.mjs --check
// After implementing the debug contract: node qa/review.mjs http://127.0.0.1:3000
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'

const qa = dirname(fileURLToPath(import.meta.url))
const root = dirname(qa)
const out = join(qa, '_captures')
const { cases, sha256 } = JSON.parse(readFileSync(join(qa, 'cases.json'),'utf8'))
const mode = process.argv[2] || '--check'
function check() {
  assert.equal(cases.length, 18)
  assert.equal(new Set(cases.map(c => c.id)).size, cases.length)
  assert.equal(new Set(cases.map(c => c.reference)).size, 16)
  assert.equal(Object.keys(sha256).length,18)
  for (const [name, hash] of Object.entries(sha256)) {
    assert(/^references\/(screens|review)\/[A-Za-z0-9.-]+$/.test(name), name)
    const data = readFileSync(join(root,name))
    assert.equal(createHash('sha256').update(data).digest('hex'),hash,'Changed reference: '+name)
    if (name.endsWith('.png')) {
      assert.equal(data.readUInt32BE(16),1536)
      assert.equal(data.readUInt32BE(20),1024)
    } else assert.equal(data.toString('ascii',0,5),'%PDF-')
  }
  for (const c of cases) {
    assert(/^[a-z0-9-]+$/.test(c.id) && /^\/(?!\/)/.test(c.url))
    assert(sha256['references/screens/'+c.reference])
    const [x,y,w,h] = c.sourceRect
    assert(x>=0 && y>=0 && w>0 && h>0 && x+w<=1536 && y+h<=1024)
    assert(c.viewport.every(n=>n>0))
    assert(c.text.length>0)
  }
  console.log('Verified 16 PNGs, two PDFs and 18 review cases.')
}
const escapeHTML = s => String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
const norm = s => s.normalize('NFC').replace(/\s+/g,' ').trim().toLowerCase()
function report(results, manual=false) {
  const cards = results.map(r=>{
    const [w,h] = r.viewport
    const [x,y,cw,ch] = r.sourceRect
    const ref = '<img class="ref" alt="Approved reference" src="'+(manual?'..':'../..')+'/references/screens/'+encodeURIComponent(r.reference)+'" style="width:'+153600/cw+'%;height:'+102400/ch+'%;left:'+(-100*x/cw)+'%;top:'+(-100*y/ch)+'%">'
    const choose = manual ? '<label>Select a '+w+' × '+h+' capture <input type="file" accept="image/png,image/jpeg,image/webp"></label><output aria-live="polite"></output>' : ''
    const newImage = manual ? '<img class="actual" hidden alt="Implementation">' : '<img class="actual" alt="Implementation" src="'+r.file+'">'
    const body = manual || r.file ? '<div class="frame" data-size="'+w+'x'+h+'" style="aspect-ratio:'+w+'/'+h+';max-width:'+w+'px">'+ref+newImage+'</div>' : ''
    const note = manual ? 'Choose a local build screenshot. No image leaves this device.' : r.errors.join(' | ') || 'Structure checks passed. Compare the artwork and typography manually.'
    return '<section><h2>'+escapeHTML(r.id)+' · '+escapeHTML(r.url)+'</h2><p>'+escapeHTML(r.frame)+'</p>'+choose+body+'<p class="'+(r.errors.length?'error':'')+'">'+escapeHTML(note)+'</p></section>'
  })
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Olyss comparison</title>
<style>*{box-sizing:border-box}body{margin:0;color:#101318;background:#f4f7fa;font:16px/1.45 system-ui}header{position:sticky;top:0;background:white;padding:16px 3vw;z-index:2;border-bottom:1px solid #a5afbc}input{vertical-align:middle;width:28vw;accent-color:#164bff}input[type=file]{width:auto;margin:8px}output{display:block;margin-bottom:10px}section{padding:12px 3vw 32px;border-bottom:1px solid #a5afbc}.frame{position:relative;overflow:hidden;background:white;outline:1px solid #dce2ea}.frame img{position:absolute;display:block}.frame img[hidden]{display:none}.actual{width:100%;height:100%;inset:0;opacity:var(--mix,.5)}.error{color:#a10e21}h2{letter-spacing:-.035em}label{cursor:pointer}body.diff .actual{mix-blend-mode:difference;opacity:1}</style>
<header><label>Reference <input id="mix" type="range" min="0" max="100" value="50"> Build</label> &nbsp; <label><input type="checkbox" style="width:auto" id="diff"> Difference</label></header>
<main>${cards.join('')}</main><script>
document.querySelector('#mix').oninput=e=>document.body.style.setProperty('--mix',e.target.value/100)
document.querySelector('#diff').onchange=e=>document.body.classList.toggle('diff',e.target.checked)
document.querySelectorAll('input[type=file]').forEach(input=>input.onchange=()=>{
 const file=input.files[0]
 if(!file)return
 const frame=input.closest('section').querySelector('.frame')
 const msg=input.closest('section').querySelector('output')
 const img=frame.querySelector('.actual')
 if(img.src)URL.revokeObjectURL(img.src)
 img.hidden=true
 img.onload=()=>{
   const size=img.naturalWidth+'x'+img.naturalHeight
   msg.textContent=size===frame.dataset.size?'Ready to compare.':'Rescaled for comparison. Expected '+frame.dataset.size+', received '+size+'.'
   img.hidden=false
 }
 img.onerror=()=>{msg.textContent='Unable to load this image.'}
 img.src=URL.createObjectURL(file)
})
</script></html>`
  if (manual) {writeFileSync(join(qa,'compare.html'),html); return}
  writeFileSync(join(out,'index.html'),html)
  writeFileSync(join(out,'results.json'),JSON.stringify(results,null,2)+'\n')
}
check()
if (mode === '--check') process.exit(0)
if (mode === '--manual') {report(cases.map(c=>({...c,errors:[]})),true); process.exit(0)}
const base = new URL(mode)
assert(['http:','https:'].includes(base.protocol) && ['localhost','127.0.0.1','[::1]'].includes(base.hostname), 'Use a local preview URL.')
const requireFromApp = createRequire(resolve('package.json'))
let chromium
try { ({chromium}=requireFromApp('playwright')) } catch { ({chromium}=requireFromApp('@playwright/test')) }
const browser = await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})})
mkdirSync(out,{recursive:true})
const results = []
try {
  for (const c of cases) {
    const [width,height] = c.viewport
    const ctx = await browser.newContext({viewport:{width,height},deviceScaleFactor:1,locale:'en-US',timezoneId:'UTC',colorScheme:'light',reducedMotion:'no-preference',hasTouch:width<600,serviceWorkers:'block'})
    const row = {...c,errors:[],measured:{}}
    results.push(row)
    try {
      await ctx.addInitScript(id=>{sessionStorage.setItem('olyss:review',id)},c.id)
      const page = await ctx.newPage()
      await page.route('**/*', route=>{
        const u = new URL(route.request().url())
        if ((/^https?:/.test(u.protocol) && u.origin!==base.origin) || /^\/api\/(voice|enquiries)(?:\/|$)/.test(u.pathname)) return route.abort()
        return route.continue()
      })
      page.on('pageerror', e=>row.errors.push('Browser error: '+e.message))
      const response = await page.goto(new URL(c.url,base.origin).href,{waitUntil:'domcontentloaded',timeout:35000})
      assert(response?.ok(), 'HTTP '+response?.status())
      await page.waitForSelector('html[data-olyss-ready="'+c.id+'"]',{state:'attached',timeout:12000})
      await page.evaluate(async()=>{await document.fonts.ready; await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))})
      const body = norm(await page.locator('body').innerText())
      for (const text of c.text) if(!body.includes(norm(text))) row.errors.push('Missing text: '+text)
      if(await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1)) row.errors.push('Horizontal overflow')
      for (const [name,expected] of Object.entries(c.landmarks)) {
        const el = page.locator('[data-olyss-part="'+name+'"]')
        const count = await el.count()
        if (count!==1) {row.errors.push(name+' occurs '+count+' times'); continue}
        const b = await el.boundingBox()
        if (!b) {row.errors.push('Hidden: '+name);continue}
        const actual = [b.x,b.y,b.width,b.height].map(Math.round)
        row.measured[name]=actual
        if (actual.some((n,i)=>Math.abs(n-expected[i])>8)) row.errors.push(name+' measured '+actual+' vs '+expected)
      }
      const filename=c.id+'.png'
      await page.screenshot({path:join(out,filename),animations:'disabled',caret:'hide',fullPage:false,timeout:12000})
      row.file=filename
    } catch (e) {
      row.errors.push(e.message)
      if (!row.file && results.length===1 && /data-olyss-ready/.test(e.message)) {
        row.errors.push('Enable the review contract in the brief before retrying.')
        break
      }
    } finally {await ctx.close()}
    console.log(c.id,row.errors.length?'CHECK':'captured')
  }
} finally {await browser.close();report(results)}
console.log('Open '+join(out,'index.html')+' to compare each frame.')
if (results.some(r=>r.errors.length) || results.length!==cases.length) process.exitCode=1
