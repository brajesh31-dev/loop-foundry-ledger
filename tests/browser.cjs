const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');

const root=path.resolve(__dirname,'../site');
const types={
  '.html':'text/html','.css':'text/css','.mjs':'text/javascript',
  '.json':'application/json','.svg':'image/svg+xml'
};
const server=http.createServer((req,res)=>{
  let route=new URL(req.url,'http://localhost').pathname;
  if(route.startsWith('/loop-foundry-ledger/')) route=route.slice('/loop-foundry-ledger'.length);
  let file=path.resolve(root,'.'+(route==='/'?'/index.html':route));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()) {
    file=path.join(root,'404.html');
    res.statusCode=404;
  }
  res.setHeader('Content-Type',types[path.extname(file)]||'text/plain');
  res.end(fs.readFileSync(file));
});

async function equal(page,selector,value) {
  assert.equal(await page.locator(selector).textContent(),String(value));
}

async function totals(page,want) {
  for(let i=0;i<5;i++) {
    const k=['input','recover','reject','held','carry'][i];
    await equal(page,'#total-'+k,want[i]);
  }
  await equal(page,'#conservation',want[0]+' = '+want[1]+' + '+want[2]+' + '+want[3]+' · Conserved');
}

async function stream(page,id,values) {
  const fields=['input','recover','reject','plannedHeld','held','carry'];
  for(let i=0;i<fields.length;i++) {
    await equal(page,'[data-count="'+id+'|'+fields[i]+'"] .num',values[i]);
  }
  for(const [field,n] of [['recover',values[1]],['reject',values[2]],['held',values[4]]]) {
    const segment=page.locator('[data-segment="'+id+'|'+field+'"]');
    assert.equal(await segment.getAttribute('data-units'),String(n));
    assert.equal(await segment.getAttribute('width'),String(n*3));
  }
}

async function optionDisabled(page,selector,expected) {
  // The Playwright disabled-state helper follows the wrapping label to its select.
  // Inspect the actual option's native state instead, without retargeting.
  const actual=await page.locator(selector).evaluate(option=>({
    property:option.disabled,
    pseudo:option.matches(':disabled'),
    reflected:option.hasAttribute('disabled')
  }));
  assert.deepEqual(actual,{property:expected,pseudo:expected,reflected:expected});
}

async function overflow(page) {
  const result=await page.evaluate(()=>{
    const width=document.documentElement.clientWidth;
    return {width,scroll:document.documentElement.scrollWidth,
      offenders:[...document.querySelectorAll('body *')].filter(e=>{
        const r=e.getBoundingClientRect();
        return r.width&&(r.right>width+1||r.left<-1);
      }).slice(0,8).map(e=>({tag:e.tagName,id:e.id,rect:e.getBoundingClientRect().toJSON()}))};
  });
  assert.ok(result.scroll<=result.width,JSON.stringify(result));
}

async function exercise(browser,url,width,reducedMotion) {
  const page=await browser.newPage({viewport:{width,height:950},reducedMotion});
  const errors=[],outside=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{
    if(new URL(r.url()).origin!==new URL(url).origin) outside.push(r.url());
  });
  await page.goto(url);
  await page.locator('#lab').waitFor({state:'visible'});
  await totals(page,[100,43,28,29,3]);
  await stream(page,'rings',[37,18,9,9,10,1]);
  await stream(page,'tiles',[28,21,7,0,0,0]);
  await stream(page,'beads',[19,4,4,9,11,2]);
  await stream(page,'discs',[16,0,8,8,8,0]);
  assert.equal(await page.locator('[data-segment]').count(),12);
  await equal(page,'#compare-reference-input',100);
  await equal(page,'#compare-reference-recover',48);
  await equal(page,'#compare-delta-recover','-5');
  await equal(page,'#compare-delta-reject','+4');
  await equal(page,'#compare-delta-held','+1');
  assert.match(await page.locator('#compare-note').textContent(),/Same total input/);
  await overflow(page);

  await optionDisabled(page,'#recover-rings option[value="4"]',true);
  await optionDisabled(page,'#recover-rings option[value="3"]',false);
  await page.locator('#recover-rings').focus();
  await page.keyboard.press('End');
  assert.equal(await page.locator('#recover-rings').inputValue(),'3');
  await page.keyboard.press('ArrowDown');
  assert.equal(await page.locator('#recover-rings').inputValue(),'3');
  await page.locator('#reject-rings').selectOption('0');
  await optionDisabled(page,'#recover-rings option[value="4"]',false);
  await page.locator('#recover-rings').selectOption('4');
  await optionDisabled(page,'#reject-rings option[value="1"]',true);
  await optionDisabled(page,'#reject-rings option[value="0"]',false);
  assert.equal(await page.locator('#pending').isVisible(),true);
  await totals(page,[100,43,28,29,3]);
  await page.locator('#apply').focus();
  await page.keyboard.press('Enter');
  await totals(page,[100,62,19,19,2]);
  await stream(page,'rings',[37,37,0,0,0,0]);
  await page.locator('#reset').click();
  await totals(page,[100,43,28,29,3]);

  await page.locator('#batch-rings').fill('41');
  assert.equal(await page.locator('#pending').isVisible(),true);
  await totals(page,[100,43,28,29,3]);
  await page.locator('#apply').click();
  await totals(page,[104,45,29,30,3]);
  await stream(page,'rings',[41,20,10,10,11,1]);
  await equal(page,'#compare-delta-input','+4');
  assert.match(await page.locator('#compare-note').textContent(),/Different total input/);
  await page.locator('#reference').selectOption('sparse');
  await equal(page,'#compare-reference-input',10);
  await equal(page,'#compare-delta-input','+94');

  await page.locator('#batch-rings').fill('1e2');
  await page.locator('#apply').click();
  assert.match(await page.locator('#error').textContent(),/Rings: Batch must be a whole number/);
  assert.equal(await page.locator('#result').isVisible(),false);
  assert.equal(await page.locator('[data-segment]').count(),0);
  await page.locator('#reset').click();
  await totals(page,[100,43,28,29,3]);
  assert.equal(await page.locator('#error').isVisible(),false);

  await page.locator('#scenario').selectOption('sparse');
  await totals(page,[10,1,3,6,2]);
  await stream(page,'rings',[0,0,0,0,0,0]);
  await stream(page,'tiles',[7,1,3,1,3,2]);
  await page.locator('#batch-tiles').fill('0');
  await page.locator('#batch-beads').fill('0');
  await page.locator('#apply').click();
  await totals(page,[0,0,0,0,0]);
  assert.equal(await page.locator('#empty').isVisible(),true);
  assert.deepEqual(await page.locator('[data-segment]').evaluateAll(
    els=>els.map(e=>e.getAttribute('width'))),Array(12).fill('0'));
  await page.locator('#scenario').selectOption('balanced');
  await totals(page,[100,48,24,28,4]);
  await equal(page,'#compare-delta-input','+90');
  await overflow(page);
  assert.deepEqual(errors,[]);
  assert.deepEqual(outside,[]);
  await page.close();
}

async function failureAnd404(browser,url) {
  const page=await browser.newPage();
  await page.route('**/catalogue.json*',route=>route.fulfill({
    status:200,contentType:'application/json',body:'{"scenarios":[]}'
  }));
  await page.goto(url);
  await page.locator('#load-error').waitFor({state:'visible'});
  assert.equal(await page.locator('#lab').isVisible(),false);
  await page.unroute('**/catalogue.json*');
  await page.locator('#retry').click();
  await page.locator('#lab').waitFor({state:'visible'});
  await totals(page,[100,43,28,29,3]);
  const response=await page.goto(url+'missing');
  assert.equal(response.status(),404);
  assert.match(await page.title(),/Page not found/);
  await page.close();
}

async function main() {
  const executablePath=process.env.CHROMIUM_PATH;
  assert.ok(executablePath&&fs.existsSync(executablePath),'Existing browser required');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/loop-foundry-ledger/';
  const browser=await chromium.launch({executablePath,headless:true,args:['--no-sandbox']});
  try {
    for(const width of [1280,768,390,320]) {
      for(const motion of ['no-preference','reduce']) {
        await exercise(browser,url,width,motion);
        console.log('PASS',width,motion);
      }
    }
    await failureAnd404(browser,url);
    console.log('PASS malformed catalogue retry and actual fixture 404');
  } finally {
    await browser.close();
    server.close();
  }
}
main().catch(e=>{console.error(e);server.close();process.exitCode=1;});
