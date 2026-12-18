import {expect,test} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {dateWithOffset} from '../src/assets/catalog.js';
import {pages} from '../scripts/public.mjs';

async function fillQuote(page,{group=false}={}) {
  await page.goto(group?'flights/?group=1#inquiry':'flights/#inquiry');
  const form=page.locator('[data-inquiry]');
  await form.locator('[name=from]').selectOption('KHI');
  await form.locator('[name=to]').selectOption('DXB');
  await form.locator('[name=departure]').fill(dateWithOffset(12));
  await form.locator('[name=returnDate]').fill(dateWithOffset(18));
  await form.getByLabel('Sample traveller').selectOption('sana');
  await form.getByLabel('Checked baggage').check();
  return form;
}
test('all public and workspace routes, assets, metadata, links and unknown-path response',async({page,request,baseURL})=>{
  const expected=[];
  const errors=[];
  const blocked=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.on('console',message=>{if(message.type()==='error') errors.push(message.text());});
  page.on('request',request=>{if (new URL(request.url()).origin!==new URL(baseURL).origin) blocked.push(request.url());});
  for (const route of Object.keys(pages).filter(key=>key!=='404')) expected.push(route?route+'/':'./');
  for (const route of ['','login','inquiries','bookings','customers','destinations','offers','testimonials','content','settings']) expected.push('admin/'+(route?route+'/':''));
  const paths=new Set();
  for (const route of expected) {
    const response=await page.goto(route);
    expect(response.status(),route).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content',/noindex/);
    await expect(page.locator('meta[name=description]')).toHaveAttribute('content',/.{16,}/);
    if (!route.startsWith('admin')) await expect(page.locator('link[rel=canonical]')).toHaveCount(1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),route).toBeLessThanOrEqual(1);
    for (const link of await page.locator('a[href],link[rel=icon],img,script[src]').evaluateAll(elements=>elements.map(node=>node.currentSrc || node.src || node.href))) {
      const url=new URL(link);
      if (url.origin===new URL(baseURL).origin) paths.add(url.pathname);
    }
  }
  const replies=await Promise.all([...paths].map(async path=>[path,(await request.get(new URL(path,baseURL).href)).status()]));
  for (const [path,code] of replies) expect(code,path).toBe(200);
  expect((await request.get(new URL('this-path-does-not-exist/',baseURL).href)).status()).toBe(404);
  expect(await (await request.get(new URL('this-path-does-not-exist/',baseURL).href)).text()).toContain('This route is off the map');
  expect(errors).toEqual([]);
  expect(blocked).toEqual([]);
});

test('quote validation, local reference, deduplication, drilldowns, filters, history and booking',async({page})=>{
  const form=await fillQuote(page,{group:true});
  await expect(form.getByLabel('Passengers')).toHaveValue('10');
  await form.locator('[name=to]').selectOption('KHI');
  await form.getByRole('button',{name:'Submit flight inquiry'}).click();
  await expect(form.getByRole('status')).toContainText('different departure');
  await form.locator('[name=to]').selectOption('DXB');
  await form.getByRole('button',{name:'Submit flight inquiry'}).click();
  await expect(form.getByRole('status')).toContainText(/DT-[A-F0-9]{12}/);
  const reference=(await form.getByRole('status').textContent()).match(/DT-[A-F0-9]{12}/)[0];
  await form.getByRole('button',{name:'Submit flight inquiry'}).click();
  await expect(form.getByRole('status')).toContainText(reference);
  await page.goto('admin/');
  await expect(page.getByRole('heading',{name:'Flight operations'})).toBeVisible();
  await page.getByLabel('Date range').selectOption('7');
  await page.getByRole('link',{name:/^New [\d]+/}).first().click();
  const search=page.getByLabel('Search',{exact:true});
  await search.fill(reference);
  await expect(page.getByRole('status').filter({hasText:'1 inquiry'})).toBeVisible();
  await page.getByRole('button',{name:reference}).click();
  const details=page.locator('#record-dialog');
  await expect(details.getByText('Karachi → Dubai',{exact:true})).toBeVisible();
  for (const newStatus of ['Contacted','Quoted','Confirmed']) {
    await details.getByLabel('Next status').selectOption(newStatus);
    await details.getByRole('button',{name:'Update status'}).click();
    await expect(details.getByText('→ '+newStatus,{exact:false})).toBeVisible();
  }
  await details.getByRole('button',{name:'Create sample booking'}).click();
  await expect(details.getByRole('heading',{name:/BK-/})).toBeVisible();
  await details.getByLabel('Next status').selectOption('Confirmed');
  await details.getByRole('button',{name:'Update status'}).click();
  await expect(details.getByText('Planned → Confirmed')).toBeVisible();
  await details.getByLabel('Next status').selectOption('Cancelled');
  await details.getByRole('button',{name:'Update status'}).click();
  await page.locator('#confirm-dialog').getByRole('button',{name:'Keep editing'}).click();
  await expect(details.getByText('Planned → Confirmed')).toBeVisible();
  await page.goto('admin/inquiries/');
  await page.reload();
  await page.getByRole('button',{name:'Next',exact:true}).click();
  await expect(page.getByText(/Page 2 of/)).toBeVisible();
  await page.getByLabel('Search',{exact:true}).fill(reference);
  await expect(page.getByRole('cell',{name:'Confirmed',exact:true})).toBeVisible();
});

test('prefill, one-way dates, contact preview and safe local publishing and reset',async({page})=>{
  await page.goto('./');
  const form=page.locator('[data-inquiry]');
  await page.getByRole('button',{name:'Domestic',exact:true}).click();
  await expect(page.locator('[data-destinations] .destination:visible')).toHaveCount(1);
  await page.getByRole('button',{name:'All destinations',exact:true}).click();
  await expect(page.locator('[data-destinations] .destination:visible')).toHaveCount(4);
  await form.getByRole('button',{name:'Search departure airports'}).click();
  await page.getByLabel('Search by city or airport code').fill('KHI');
  await page.getByRole('button',{name:'Karachi (KHI)',exact:true}).click();
  await expect(form.locator('[name=from]')).toHaveValue('KHI');
  await form.locator('[name=to]').selectOption('LHR');
  await form.getByRole('button',{name:'Swap departure and destination'}).click();
  await expect(form.locator('[name=from]')).toHaveValue('LHR');
  await expect(form.locator('[name=to]')).toHaveValue('KHI');
  await form.getByRole('button',{name:'Swap departure and destination'}).click();
  await form.getByLabel('Passengers').fill('3');
  await form.getByLabel('Travel class').selectOption('Business');
  await form.getByLabel('One way').check();
  await expect(form.locator('[name=returnDate]')).toBeHidden();
  await form.locator('[name=from]').selectOption('KHI');
  await form.locator('[name=to]').selectOption('LHR');
  await form.locator('[name=departure]').fill(dateWithOffset(31));
  await form.getByRole('button',{name:'Continue to quote'}).click();
  await expect(page.locator('[name=to]')).toHaveValue('LHR');
  await expect(page.locator('[name=departure]')).toHaveValue(dateWithOffset(31));
  await expect(page.getByLabel('One way')).toBeChecked();
  await expect(page.getByLabel('Passengers')).toHaveValue('3');
  await expect(page.getByLabel('Travel class')).toHaveValue('Business');
  await page.goto('contact/');
  const external=[];
  page.on('request',request=>{if (!request.url().startsWith(new URL(page.url()).origin)) external.push(request.url());});
  await page.getByRole('button',{name:'Preview email'}).click();
  await expect(page.getByRole('dialog')).toContainText('@demotravel.example');
  await page.getByRole('button',{name:'Close',exact:true}).click();
  await page.getByRole('button',{name:'Preview WhatsApp',exact:true}).click();
  await expect(page.getByRole('dialog')).toContainText('Nothing is sent');
  expect(external).toEqual([]);
  await page.goto('admin/offers/');
  await page.getByRole('button',{name:'Edit A long weekend in Dubai'}).click();
  const dialog=page.locator('#record-dialog');
  const heading=dialog.getByRole('textbox',{name:'Heading'});
  await heading.fill('Dubai with time to explore');
  await dialog.getByRole('button',{name:'Preview',exact:true}).click();
  await expect(dialog.getByRole('heading',{name:'Dubai with time to explore'})).toBeVisible();
  await dialog.getByRole('button',{name:'Publish locally'}).click();
  await page.locator('#confirm-dialog').getByRole('button',{name:'Publish locally'}).click();
  await expect(page.getByRole('button',{name:'Edit Dubai with time to explore'})).toBeVisible();
  await page.goto('offers/');
  await expect(page.getByRole('heading',{name:'Dubai with time to explore'})).toBeVisible();
  await page.goto('admin/settings/');
  await page.getByRole('button',{name:'Switch to dark mode'}).click();
  await page.reload();
  await expect(page.locator('body')).toHaveAttribute('data-theme','dark');
  await page.getByRole('button',{name:'Reset sample data'}).click();
  await page.getByRole('dialog').getByRole('button',{name:'Reset sample data'}).click();
  await expect(page.getByRole('status')).toContainText('Original sample data restored');
  await page.goto('offers/');
  await expect(page.getByRole('heading',{name:'A long weekend in Dubai'})).toBeVisible();
});

test('keyboard and axe on core routes in light and dark',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce',colorScheme:'light'});
  for (const route of ['./','flights/','contact/','faq/','admin/','admin/inquiries/','admin/settings/']) {
    await page.goto(route);
    const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
    expect(results.violations.map(item=>[item.id,item.nodes.map(node=>node.target)]),route).toEqual([]);
  }
  await page.getByRole('button',{name:'Switch to dark mode'}).click();
  const dark=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
  expect(dark.violations.map(item=>[item.id,item.nodes.map(node=>node.target)])).toEqual([]);
  await page.goto('./');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link',{name:'Skip to content'})).toBeFocused();
  await page.keyboard.press('Enter');
  const trigger=page.getByRole('button',{name:'Open navigation menu'});
  if (await trigger.isVisible()) {
    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog',{name:'Navigation'})).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  } else {
    const summary=page.locator('[data-flight-nav] > summary');
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Domestic flights'})).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(summary).toBeFocused();
  }
});

test('destination drafts, traveller records, reserved settings and storage recovery',async({page})=>{
  await page.goto('admin/customers/');
  await page.getByRole('searchbox',{name:'Search travellers'}).fill('Sana');
  await page.getByRole('button',{name:'Sana Malik'}).click();
  await expect(page.getByRole('dialog')).toContainText('sana@traveller.example');
  await expect(page.getByRole('dialog').getByRole('heading',{name:'Inquiry history'})).toBeVisible();
  await page.goto('admin/destinations/');
  await page.getByRole('button',{name:'Add destination'}).click();
  const editor=page.locator('#record-dialog');
  await editor.getByRole('textbox',{name:'Heading'}).fill('Doha connection');
  await editor.getByRole('textbox',{name:'Description'}).fill('An illustration of a connecting itinerary through Doha.');
  await editor.getByLabel('Departure airport').selectOption('KHI');
  await editor.getByLabel('Destination airport').selectOption('DOH');
  await editor.getByLabel('Image').selectOption('terminal');
  await editor.getByRole('button',{name:'Save draft'}).click();
  await expect(page.getByRole('status')).toContainText('Draft saved');
  await page.goto('destinations/');
  await expect(page.getByRole('heading',{name:'Doha connection'})).toHaveCount(0);
  await page.goto('admin/destinations/');
  await page.getByRole('button',{name:'Edit Doha connection'}).click();
  await editor.getByRole('button',{name:'Publish locally'}).click();
  await page.locator('#confirm-dialog').getByRole('button',{name:'Publish locally'}).click();
  await expect(page.getByRole('status')).toContainText('Entry published in this browser.');
  await page.goto('destinations/');
  await expect(page.getByRole('heading',{name:'Doha connection'})).toBeVisible();
  await page.goto('admin/settings/');
  await page.getByRole('textbox',{name:'Desk name'}).fill('Example travel desk');
  await page.getByRole('textbox',{name:'Sample email'}).fill('desk@travel.example');
  await page.getByRole('button',{name:'Save settings'}).click();
  await expect(page.getByRole('status')).toContainText('Business settings saved');
  await page.goto('contact/');
  await expect(page.getByRole('heading',{name:'Example travel desk'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Request your flight quote'})).toBeVisible();
  await page.evaluate(()=>localStorage.setItem('dta-workspace-v1','{"version":0}'));
  await page.goto('admin/');
  await expect(page.getByRole('heading',{name:'Workspace data is unavailable'})).toBeVisible();
  await page.getByRole('button',{name:'Reset sample data'}).click();
  await page.getByRole('dialog').getByRole('button',{name:'Reset sample data'}).click();
  await expect(page.getByRole('heading',{name:'Flight operations'})).toBeVisible();
});

test('cinematic layout stays within the viewport and exposes clear route controls',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  for (const width of [320,375,768,1024,1440]) {
    await page.setViewportSize({width,height:900});
    for (const route of ['./','flights/','destinations/','admin/']) {
      await page.goto(route);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),route+' at '+width).toBeLessThanOrEqual(1);
      if (route==='./') {
        await expect(page.getByRole('heading',{name:'Why choose us?'})).toBeVisible();
        await expect(page.getByRole('button',{name:'Swap departure and destination'})).toBeVisible();
      }
      if (route==='admin/') await expect(page.getByRole('img',{name:/inquiries across five statuses/})).toBeVisible();
    }
  }
});

test('flight navigation is a polished bounded disclosure with working routes and mobile grouping',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('contact/');
  const trigger=page.locator('[data-flight-nav] > summary');
  const menuToggle=page.getByRole('button',{name:'Open navigation menu'});
  if(await menuToggle.isVisible()){
    await menuToggle.click();
    const drawer=page.getByRole('dialog',{name:'Navigation'});
    for(const label of ['All flights','Domestic flights','International flights']) await expect(drawer.getByRole('link',{name:new RegExp('^'+label)})).toBeVisible();
    await drawer.getByRole('link',{name:/^Domestic flights/}).click();
    await expect(page).toHaveURL(/flights\/domestic\/$/);
    return;
  }
  const panel=page.locator('.flight-menu-panel');
  await expect(panel).toBeHidden();
  await trigger.click();
  await expect(panel).toBeVisible();
  await expect(panel).toHaveCSS('background-color','rgb(255, 255, 255)');
  await expect(panel).toHaveCSS('border-top-width','1px');
  const bounds=await panel.boundingBox();
  const triggerBounds=await trigger.boundingBox();
  expect(bounds.width).toBeGreaterThanOrEqual(320);
  expect(bounds.y).toBeGreaterThan(triggerBounds.y+triggerBounds.height);
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x+bounds.width).toBeLessThanOrEqual(await page.evaluate(()=>innerWidth));
  for(const label of ['All flights','Domestic flights','International flights']) await expect(panel.getByRole('link',{name:new RegExp('^'+label)})).toBeVisible();
  await page.locator('.interior picture img').click();
  await expect(panel).toBeHidden();
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(panel).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(panel.getByRole('link',{name:/^All flights/})).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await panel.getByRole('link',{name:/^International flights/}).click();
  await expect(page).toHaveURL(/flights\/international\/$/);
  await expect(page.locator('[data-flight-nav]')).toHaveAttribute('data-active','');
});

test('playbook mobile push navigation preserves focus and clears state on resize',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('contact/');
  const toggle=page.locator('[data-menu]');
  const drawer=page.getByRole('dialog',{name:'Navigation'});
  const shell=page.locator('.public-shell');
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  const original=await shell.boundingBox();
  await toggle.click();
  await expect(drawer).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded','true');
  await expect(drawer.getByRole('button',{name:'Close navigation'})).toBeFocused();
  expect((await shell.boundingBox()).x).toBeLessThan(original.x-200);
  await expect(drawer.getByRole('link',{name:/^Get a quote/})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  expect((await shell.boundingBox()).x).toBeCloseTo(original.x,0);
  await toggle.click();
  await page.setViewportSize({width:1440,height:900});
  await expect(drawer).toBeHidden();
  await expect(page.locator('.top-nav > a[aria-current=page]')).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
});
