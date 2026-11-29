import {chromium} from 'playwright';
const b=await chromium.launch({channel:'chrome'});
try {
for(const width of [1440,375]) {
const p=await b.newPage({viewport:{width,height:1000},deviceScaleFactor:2});
await p.goto('http://127.0.0.1:4321');
for(const theme of ['light','dark']) {
await p.evaluate(t=>document.documentElement.dataset.theme=t,theme);
await p.emulateMedia({reducedMotion:'reduce'});
await p.waitForTimeout(100);
const r=await p.locator('.band').boundingBox();
const clip={x:0,y:r.y+1,width:128,height:32};
await p.screenshot({path:`artifacts/hero-grid/css-${width}-${theme}.png`,clip});
await p.emulateMedia({reducedMotion:'no-preference'});
await p.waitForSelector('.band canvas');
await p.screenshot({path:`artifacts/hero-grid/canvas-${width}-${theme}.png`,clip});
}
await p.close();
}
}finally{await b.close();}
