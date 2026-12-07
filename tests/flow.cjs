const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert = require('node:assert/strict');
(async()=>{ const browser=await chromium.launch({headless:true,channel:"chrome"});
for(const width of [390,1280]) { const context=await browser.newContext({viewport:{width,height:860}}); const page=await context.newPage(); const requests=[]; page.on('request',r=>requests.push(r)); const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto(process.env.TEST_URL || 'http://127.0.0.1:8765');
await page.getByLabel('Seu nome').fill('Responsável de teste'); await page.getByRole('button',{name:'Continuar',exact:true}).click();
for(let step=0;step<4;step++) { const groups=page.locator('fieldset.question'); for(let i=0;i<await groups.count();i++) {if(await groups.nth(i).locator('input').count()) await groups.nth(i).locator('input').first().check(); else await groups.nth(i).locator('textarea').fill('Resposta livre de teste');} await page.getByLabel('Observações desta etapa').fill('Observação privada de teste'); await page.getByRole('button',{name:step===3?'Revisar respostas':'Continuar',exact:true}).click(); }
await page.getByRole('heading',{name:'Confira seu briefing'}).waitFor(); assert.equal(await page.locator('.review-item').count(),25);
assert.ok((await page.locator('#review').innerText()).includes('Responsável de teste'));
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await page.getByRole('button',{name:'Editar Financeiro',exact:true}).click(); assert.ok(await page.locator('fieldset.question input').first().isChecked());
await page.getByRole('button',{name:'Revisão',exact:true}).click();
const pdfPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Baixar PDF',exact:true}).click();const pdf=await pdfPromise;await pdf.saveAs(`/tmp/briefing-test-${width}.pdf`);
const downloadPromise=page.waitForEvent('download'); await page.getByRole('button',{name:'Baixar respostas (.txt)',exact:true}).click(); const download=await downloadPromise; assert.ok(download.suggestedFilename().endsWith('.txt'));
assert.equal(requests.filter(r=>r.method()!=='GET').length,0); assert.deepEqual(errors,[]);
await page.screenshot({path:`/tmp/briefing-${width}.png`,fullPage:true});
const sendButton=page.getByRole('button',{name:'Enviar PDF por e-mail',exact:true});
if(await sendButton.count()){await sendButton.click();assert.ok((await page.locator('#status').innerText()).includes('Marque a autorização'));await page.getByLabel('Autorizo o envio').check();let posted;
await context.route('https://script.google.com/macros/s/**/exec',async route=>{posted=route.request();await route.fulfill({status:200,contentType:'text/html',body:'<h1>Confirmação simulada para teste de interface</h1>'});});
const popupPromise=page.waitForEvent('popup');await sendButton.click();const popup=await popupPromise;await popup.waitForLoadState();assert.equal(posted.method(),'POST');const payload=JSON.parse(new URLSearchParams(posted.postData()).get('payload'));assert.equal(payload.sections.flatMap(s=>s.questions).length,25);assert.equal(payload.name,'Responsável de teste');assert.equal(new URL(posted.url()).search,'');await popup.close();const firstPayload=posted.postData();const retryPromise=page.waitForEvent('popup');await sendButton.click();const retry=await retryPromise;await retry.waitForLoadState();assert.equal(posted.postData(),firstPayload,'Uma tentativa idêntica deve manter o mesmo conteúdo para deduplicação');await retry.close();console.log('PASS UI: autorização obrigatória e envio das 25 respostas por POST em nova aba');}
page.on('dialog',d=>d.accept());await page.reload(); assert.equal(await page.getByLabel('Seu nome').inputValue(),'');
await context.close(); console.log(`PASS ${width}px: 25 respostas, revisão, edição, download, sem envio automático ou persistência`); }
await browser.close(); })().catch(e=>{console.error(e);process.exit(1)});
