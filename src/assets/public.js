import {agencyDate, airports, classes, dateWithOffset, localAirports, media, settings as defaults} from './catalog.js';
import {entries, personas, read, reset, storageKey, submit, update, validateTrip} from './store.js';

const base = document.body.dataset.base;
const menu = document.querySelector('#site-menu');
const menuTrigger = document.querySelector('[data-menu]');
const mobileViewport = window.matchMedia('(max-width: 1100px)');
menuTrigger.hidden=false;
menuTrigger.addEventListener('click',()=>{
  if(!menu.open){
    menuTrigger.setAttribute('aria-expanded','true');
    menu.showModal();
  }
});
menu.addEventListener('close',()=>{
  menuTrigger.setAttribute('aria-expanded','false');
  if(mobileViewport.matches && menuTrigger.isConnected) menuTrigger.focus();
});
menu.addEventListener('click',event=>{
  if(event.target.closest('a') || event.target===menu && (event.clientX<menu.getBoundingClientRect().left || event.clientX>menu.getBoundingClientRect().right)) menu.close();
});
const flightNav=document.querySelector('[data-flight-nav]');
const flightTrigger=flightNav.querySelector('summary');
const closeFlightNav=()=>{flightNav.open=false;};
document.addEventListener('pointerdown',event=>{if (flightNav.open && !flightNav.contains(event.target)) closeFlightNav();});
document.addEventListener('focusin',event=>{if (flightNav.open && !flightNav.contains(event.target)) closeFlightNav();});
mobileViewport.addEventListener('change',()=>{
  closeFlightNav();
  if(menu.open){
    menu.close();
    if(!mobileViewport.matches){
      const target=document.querySelector('.top-nav > a[aria-current="page"], .top-nav [data-active] > summary') || document.querySelector('.top-nav > a');
      target?.focus();
    }
  }
});
flightNav.addEventListener('click',event=>{if(event.target.closest('a')) closeFlightNav();});
flightNav.addEventListener('keydown',event=>{
  if (event.key==='Escape' && flightNav.open) {
    flightNav.open=false;
    flightTrigger.focus();
    event.preventDefault();
  }
});
const item = (tag,text,className) => {
  const element=document.createElement(tag);
  if (text) element.textContent=text;
  if (className) element.className=className;
  return element;
};
function routeLink(from,to) {
  const link=item('a','Quote this route ↗','arrow-link');
  const query=new URLSearchParams({from,to});
  link.href=base+'flights/?'+query+'#inquiry';
  return link;
}
function cards(container,kind,records) {
  if (!records.length) {
    container.replaceChildren(item('p',kind==='destination' ? 'No destinations are published in this browser.' : 'No offers are published in this browser.'));
    return;
  }
  container.replaceChildren(...records.map(record=>{
    const card=item('article',null,kind);
    if (kind==='destination') card.dataset.destinationRegion=localAirports.includes(record.to)?'domestic':'international';
    const body=item('div',null,kind==='destination'?'destination-body':null);
    body.append(item('span',record.from+' → '+record.to,'route-code'),item('h3',record.title),item('p',record.description));
    if (kind==='destination') {
      const picture=item('picture');
      const source=item('source');
      source.media='(max-width: 640px)';
      source.srcset=base+'media/'+record.image+'-small.webp';
      const image=item('img');
      image.src=base+'media/'+record.image+'.webp';
      image.alt=media[record.image];
      image.loading='lazy';
      image.decoding='async';
      image.width=1200;
      image.height=800;
      picture.append(source,image);
      body.append(routeLink(record.from,record.to));
      card.append(picture,body);
    } else {
      const action=item('div',null,'ticket-action');
      action.append(routeLink(record.from,record.to));
      card.append(body,action);
    }
    return card;
  }));
}
let state;
function hydrateContent() {
  try { state=read(); }
  catch { state=undefined; return; }
  for (const kind of ['destinations','offers']) {
    if (!state.overrides[kind].length) continue;
    const published=entries(state,kind).filter(record=>record.published);
    for (const container of document.querySelectorAll('[data-'+kind+']')) {
      const display=container.dataset[kind]==='featured' ? published.slice(0,kind==='destinations'?4:2) : published;
      cards(container,kind==='destinations'?'destination':'ticket',display);
    }
  }
  if (state.overrides.content.length) {
    const published=entries(state,'content').filter(record=>record.published);
    for (const element of document.querySelectorAll('[data-copy]')) {
      const record=published.find(entry=>entry.id===element.dataset.copy);
      if (record) element.textContent=record.description;
      else element.textContent='';
    }
    const faq=document.querySelector('[data-faq]');
    if (faq) {
      const available=published.filter(record=>record.id.startsWith('faq-'));
      const answers=faq.dataset.faq==='featured'?available.slice(0,3):available;
      faq.replaceChildren(...answers.map(record=>{
        const details=item('details');
        details.append(item('summary',record.title),item('p',record.description));
        return details;
      }));
      if (!answers.length) faq.append(item('p','No answers are published in this browser.'));
    }
  }
  for (const element of document.querySelectorAll('[data-setting]')) element.textContent=state.settings[element.dataset.setting];
}
hydrateContent();
for (const button of document.querySelectorAll('[data-destination-filter]')) {
  button.addEventListener('click',()=>{
    const section=button.closest('.section');
    for(const choice of section.querySelectorAll('[data-destination-filter]')) choice.setAttribute('aria-pressed',String(choice===button));
    for(const card of section.querySelectorAll('[data-destination-region]')) card.hidden=button.dataset.destinationFilter!=='all' && card.dataset.destinationRegion!==button.dataset.destinationFilter;
  });
}
window.addEventListener('storage',event=>{if (event.key===storageKey || event.key===null) location.reload();});

const channel=document.querySelector('#channel-dialog');
for (const button of document.querySelectorAll('[data-channel]')) {
  button.addEventListener('click',()=>{
    const type=button.dataset.channel;
    channel.querySelector('h2').textContent=type+' inquiry preview';
    const business=state?.settings || defaults;
    channel.querySelector('[data-recipient]').textContent='To: '+(type==='WhatsApp'?business.phone:business.email);
    channel.querySelector('[data-message]').textContent='Hello, I’d like a sample round-trip quote from Karachi to Dubai for two passengers in Economy, with checked baggage and flexible dates. My sample travel dates are '+dateWithOffset(12)+' to '+dateWithOffset(19)+'.';
    channel.showModal();
  });
}
const resetDialog=document.querySelector('#public-reset');
document.querySelector('[data-reset]')?.addEventListener('click',()=>{resetDialog.returnValue='';resetDialog.showModal();});
resetDialog.addEventListener('close',()=>{
  if (resetDialog.returnValue!=='reset') return;
  const status=document.querySelector('[data-reset-status]');
  try { reset(); hydrateContent(); status.textContent='Local sample data cleared.'; }
  catch { status.textContent='The browser blocked access to local storage.'; }
});

const form=document.querySelector('[data-inquiry]');
if (form) {
  const compact=form.hasAttribute('data-compact');
  const controls=form.elements;
  const airportDialog=document.querySelector('#airport-dialog');
  const airportInput=document.querySelector('#airport-search-input');
  const airportResults=document.querySelector('#airport-results');
  const airportEmpty=document.querySelector('#airport-empty');
  let airportField='from';
  function renderAirports(){
    const query=airportInput.value.trim().toLowerCase();
    const matches=Object.entries(airports).filter(([code,city])=>(city+' '+code).toLowerCase().includes(query));
    airportResults.replaceChildren(...matches.map(([code,city])=>{
      const choice=item('button',city+' ('+code+')','airport-choice');
      choice.type='button';
      choice.addEventListener('click',()=>{controls[airportField].value=code;airportDialog.close();});
      return choice;
    }));
    airportEmpty.hidden=matches.length>0;
  }
  airportInput.addEventListener('input',renderAirports);
  for(const search of form.querySelectorAll('[data-airport-search]')){
    search.addEventListener('click',()=>{
      airportField=search.dataset.airportSearch;
      airportDialog.querySelector('h2').textContent=airportField==='from'?'Choose departure airport':'Choose destination airport';
      airportInput.value='';renderAirports();airportDialog.showModal();airportInput.focus();
    });
  }

  const feedback=form.querySelector('[role=status]');
  const parameters=new URLSearchParams(location.search);
  const group=!compact && parameters.get('group')==='1';
  const draftKey='dta-quote-draft';
  if (!compact) {
    for (const field of ['from','to']) {
      const code=parameters.get(field);
      if (code && Object.hasOwn(airports,code)) controls[field].value=code;
    }
    if (parameters.get('continue')==='1') {
      try {
        const raw=sessionStorage.getItem(draftKey);
        sessionStorage.removeItem(draftKey);
        const saved=JSON.parse(raw);
        const draft=validateTrip({from:saved.from,to:saved.to,departure:saved.departure,returnDate:saved.returnDate,trip:saved.trip},{now:new Date()});
        for (const field of ['from','to','departure','returnDate','trip']) controls[field].value=draft[field];
        if(Number.isInteger(saved.passengers)&&saved.passengers>=1&&saved.passengers<=99) controls.passengers.value=String(saved.passengers);
        if(classes.includes(saved.cabin)) controls.cabin.value=saved.cabin;
      } catch { /* Allow manual entry if the session draft was cleared or invalid. */ }
      history.replaceState(null,'',location.pathname+'#inquiry');
    }
    if (group) {
      controls.passengers.min='10';
      controls.passengers.value='10';
      document.querySelector('#quote-title').textContent='Request your group flight quote';
    }
    controls.persona.addEventListener('change',()=>{
      const sample=personas[controls.persona.value];
      controls.sampleName.value=sample?.name || '';
      controls.sampleEmail.value=sample?.email || '';
      controls.samplePhone.value=sample?.phone || '';
    });
  }
  function syncDates() {
    const isReturn=controls.trip.value==='Round trip';
    const today=agencyDate();
    controls.departure.min=today;
    controls.returnDate.min=controls.departure.value || today;
    controls.returnDate.disabled=!isReturn;
    controls.returnDate.required=isReturn;
    form.querySelector('[data-return]').hidden=!isReturn;
  }
  form.querySelector('[data-swap]')?.addEventListener('click',()=>{
    const previous=controls.from.value;
    controls.from.value=controls.to.value;
    controls.to.value=previous;
  });
  controls.departure.addEventListener('change',syncDates);
  for (const radio of controls.trip) radio.addEventListener('change',syncDates);
  syncDates();
  function status(message,error) {
    feedback.hidden=false;
    feedback.toggleAttribute('data-error',error);
    feedback.textContent=message;
    feedback.focus();
  }
  form.addEventListener('submit', async event=>{
    event.preventDefault();
    const button=event.submitter || form.querySelector('[type=submit]');
    const itinerary={
      trip:controls.trip.value,from:controls.from.value,to:controls.to.value,
      departure:controls.departure.value,returnDate:controls.returnDate.disabled?'':controls.returnDate.value
    };
    try {
      validateTrip(itinerary,{now:new Date()});
      if (compact) {
        let query='?continue=1';
        try { sessionStorage.setItem(draftKey,JSON.stringify({...itinerary,passengers:Number(controls.passengers.value),cabin:controls.cabin.value})); }
        catch { query='?'+new URLSearchParams({from:itinerary.from,to:itinerary.to}); }
        location.assign(base+'flights/'+query+'#inquiry');
        return;
      }
      Object.assign(itinerary,{
        passengers:Number(controls.passengers.value),cabin:controls.cabin.value,persona:controls.persona.value,
        requirements:new FormData(form).getAll('requirements'),group
      });
      button.disabled=true;
      form.setAttribute('aria-busy','true');
      const reference=await update(data=>submit(data,itinerary));
      status('Inquiry '+reference.toUpperCase()+' saved in this browser. Your flight has not been reserved.',false);
    } catch (error) {
      status(error.name==='QuotaExceededError' || error.name==='SecurityError'
        ? 'The browser could not save your inquiry. Check site storage and try again.' : error.message,true);
    } finally {
      button.disabled=false;
      form.removeAttribute('aria-busy');
    }
  });
}
