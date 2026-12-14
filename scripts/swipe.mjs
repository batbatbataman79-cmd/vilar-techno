import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import './serve.mjs'
const b=await chromium.launch({channel:'chrome'})
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
await p.route('https://**',r=>r.abort())
await p.goto('http://127.0.0.1:'+(process.env.PORT||4325)+(process.env.BASE_PATH||'/'))
const c=await p.context().newCDPSession(p)
for(const track of await p.locator('.track').all()){
 await track.evaluate(t=>t.scrollIntoView({block:'center'}))
 const box=await track.boundingBox(),y=box.y+box.height/2
 for(let x=320;x>=60;x-=20){
 await c.send('Input.dispatchTouchEvent',{type:x===320?'touchStart':'touchMove',touchPoints:[{x,y}]})
 }
 await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await p.waitForTimeout(650)
 assert.ok(await track.evaluate(el=>el.scrollLeft>0))
}
await b.close()
console.log('Native touch scroll OK')
process.exit()
