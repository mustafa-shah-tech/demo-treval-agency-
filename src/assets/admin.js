import {agencyDate, sources, statuses} from './catalog.js';
import {addBooking, audit, changeBooking, changeStatus, cmsValid, discardEntry, entries, personas, read, reset, saveEntry, settingsValid, storageKey, update} from './store.js';
import {adminUrl, bookingDetails, bookingList, bookingPage, cmsEditor, cmsPage, customerDetails, customerList, customerPage, inquiryDetails, inquiryPage, inquiryTable, intro, overview, pagination, safe, settingsPage, shell} from './admin-view.js';

const root=document.querySelector('#admin');
const module=root.dataset.module;
const base=document.body.dataset.base;
const record=document.querySelector('#record-dialog');
const confirmation=document.querySelector('#confirm-dialog');
const toast=document.querySelector('.toast');
const themeKey='dta-workspace-theme';
let state;
let range=30;
let page=1;
let active=null;
let returnFocus=null;
let noticeTimer;
const params=new URLSearchParams(location.search);
const cleanDate = value=>/^20\d{2}-\d{2}-\d{2}$/.test(value || '') ? value : '';
let filters={
  q:(params.get('q') || '').slice(0,80),status:statuses.includes(params.get('status')) ? params.get('status') : '',
  source:sources.includes(params.get('source')) ? params.get('source') : '',sort:'Newest first',
  start:cleanDate(params.get('start')),end:cleanDate(params.get('end'))
};
if (location.search) history.replaceState(null,'',location.pathname);

function theme(override) {
  let choice=override;
  if (!choice) {
    try { choice=localStorage.getItem(themeKey); } catch { /* Browser preference still applies. */ }
  }
  const dark=choice==='dark' || (choice!=='light' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.body.dataset.theme=dark?'dark':'light';
  const toggle=root.querySelector('[data-theme]');
  if (toggle) {
    toggle.textContent=dark?'Light mode':'Dark mode';
    toggle.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');
  }
}
theme();
function announce(message,error=false) {
  clearTimeout(noticeTimer);
  toast.textContent=message;
  toast.hidden=false;
  toast.toggleAttribute('data-error',error);
  noticeTimer=setTimeout(()=>{toast.hidden=true;},6500);
}
const sections = {
  '':()=>overview(base,state,range), inquiries:()=>inquiryPage(filters),customers:customerPage,bookings:bookingPage,
  destinations:()=>cmsPage(base,state,module),offers:()=>cmsPage(base,state,module),
  content:()=>cmsPage(base,state,module),testimonials:()=>cmsPage(base,state,module),
  settings:()=>settingsPage(state,base)
};
function paint() {
  if (module==='login') root.innerHTML=intro(base);
  else {
    try {
      state=read();
      root.innerHTML=shell(base,module,sections[module]());
      if (module==='inquiries') showInquiries();
      if (module==='customers') showCustomers();
      if (module==='bookings') showBookings();
      theme();
    } catch (error) {
      root.innerHTML=`<main id="workspace" class="initial"><h1>Workspace data is unavailable</h1><p>${safe(error.message)}</p><button class="button" data-reset>Reset sample data</button> <a class="arrow-link" href="${base}">Visit website</a></main>`;
    }
  }
  root.removeAttribute('aria-busy');
}
function showInquiries() {
  const form=root.querySelector('#inquiry-filters');
  const data=new FormData(form);
  filters=Object.fromEntries(data);
  const match=filters.q.trim().toLowerCase();
  const results=state.inquiries.filter(row=>{
    const {from,to,persona}=row.itinerary;
    const created=agencyDate(new Date(row.created));
    return (!filters.status || row.status===filters.status) && (!filters.source || row.source===filters.source)
      && (!filters.start || created>=filters.start) && (!filters.end || created<=filters.end)
      && (!match || [row.id,personas[persona].name,from+' '+to,from+' → '+to].join(' ').toLowerCase().includes(match));
  });
  results.sort((a,b)=>filters.sort==='Departure date' ? a.itinerary.departure.localeCompare(b.itinerary.departure)
    : filters.sort==='Oldest first' ? a.created.localeCompare(b.created) : b.created.localeCompare(a.created));
  const size=7;
  page=Math.min(page,Math.max(1,Math.ceil(results.length/size)));
  root.querySelector('#result-count').textContent=results.length+' '+(results.length===1?'inquiry':'inquiries');
  root.querySelector('#inquiry-results').innerHTML=inquiryTable(results.slice((page-1)*size,page*size))+pagination(page,results.length,size,'inquiries');
}
function showCustomers() {
  const query=root.querySelector('[data-customer-search]').value;
  root.querySelector('#customers-results').innerHTML=customerList(state,query);
}
function showBookings() {
  const query=root.querySelector('[data-booking-search]').value;
  const status=root.querySelector('[data-booking-status]').value;
  root.querySelector('#booking-results').innerHTML=bookingList(state,query,status);
}
function focusedAfterPaint(selector) {
  const target=selector ? root.querySelector(selector) : root.querySelector('#workspace');
  if (!target) return;
  if (target.id==='workspace') target.tabIndex=-1;
  target.focus();
}
function closeRecord() {
  if (record.open) record.close();
}
function showRecord(type,id,trigger=null) {
  if (!record.open) returnFocus=trigger;
  active={type,id};
  if (type==='inquiry') record.innerHTML=inquiryDetails(state.inquiries.find(row=>row.id===id),state.bookings.find(row=>row.inquiry===id));
  if (type==='booking') {
    const booking=state.bookings.find(row=>row.id===id);
    record.innerHTML=bookingDetails(booking,state.inquiries.find(row=>row.id===booking?.inquiry));
  }
  if (type==='customer' && Object.hasOwn(personas,id)) record.innerHTML=customerDetails(state,id);
  if (type==='edit') record.innerHTML=cmsEditor(module,entries(state,module).find(item=>item.id===id));
  if (!record.open) record.showModal();
  record.querySelector('h2').tabIndex=-1;
  record.querySelector('h2').focus();
}
record.addEventListener('close',()=>{
  active=null;
  if (returnFocus?.isConnected) returnFocus.focus();
  else focusedAfterPaint();
});
function confirm(title,description,label) {
  confirmation.innerHTML=`<h2 id="confirm-title">${safe(title)}</h2><p>${safe(description)}</p><form method="dialog" class="editor-actions"><button class="button outline" value="cancel" autofocus>Keep editing</button><button class="button" value="yes">${safe(label)}</button></form>`;
  confirmation.returnValue='';
  confirmation.showModal();
  return new Promise(resolve=>confirmation.addEventListener('close',()=>resolve(confirmation.returnValue==='yes'),{once:true}));
}
async function persist(change,message,reopen=null) {
  const result=await update(change);
  paint();
  if (reopen) showRecord(reopen.type,reopen.id || result);
  else if (record.open) closeRecord();
  else focusedAfterPaint();
  announce(message);
}
async function click(target) {
  const {theme:themeToggle,nav,inquiry,booking,customer,edit,discard,reset:resetAction,createBooking,page:pageNumber,clear}=target.dataset;
  if (themeToggle!==undefined) {
    const next=document.body.dataset.theme==='dark'?'light':'dark';
    try {localStorage.setItem(themeKey,next);} catch {announce('Theme changed for this page only.');}
    theme(next);
  }
  if (nav!==undefined) root.querySelector('#admin-menu').showModal();
  if (inquiry) showRecord('inquiry',inquiry,target);
  if (booking) showRecord('booking',booking,target);
  if (customer) showRecord('customer',customer,target);
  if (edit!==undefined) showRecord('edit',edit,target);
  if (pageNumber) {
    page=Number(pageNumber);
    showInquiries();
    const replacement=root.querySelector('[data-page="'+(page+1)+'"]:not(:disabled)') || root.querySelector('.pagination button:not(:disabled)');
    replacement?.focus();
  }
  if (clear!==undefined) {
    filters={q:'',status:'',source:'',sort:'Newest first',start:'',end:''};
    page=1;
    paint();
    root.querySelector('[name=q]').focus();
  }
  if (createBooking) await persist(data=>addBooking(data,createBooking),'Sample booking created.',{type:'booking'});
  if (discard && await confirm('Discard local change?','The edited entry will revert to its built-in version or be removed if it was created here.','Discard change')) {
    await persist(data=>discardEntry(data,module,discard),'Local change discarded.');
  }
  if (resetAction!==undefined && await confirm('Reset sample data?','This removes all local inquiries, edits and settings for this workspace.','Reset sample data')) {
    reset();
    try { localStorage.removeItem(themeKey); } catch { /* The data reset already completed. */ }
    paint();
    focusedAfterPaint();
    announce('Original sample data restored.');
  }
}
document.addEventListener('click',event=>{
  const target=event.target.closest('button');
  if (!target || confirmation.contains(target)) return;
  click(target).catch(error=>announce(error.message,true));
});
function filtersChanged(event) {
  const element=event.target;
  if (element.closest('#inquiry-filters')) {page=1;showInquiries();}
  if (element.matches('[data-customer-search]')) showCustomers();
  if (element.matches('[data-booking-search],[data-booking-status]')) showBookings();
}
root.addEventListener('input',event=>{if (event.target.type==='search') filtersChanged(event);});
root.addEventListener('change',event=>{
  if (event.target.matches('[data-range]')) {
    range=Number(event.target.value);
    paint();
    focusedAfterPaint('[data-range]');
  } else if (event.target.type!=='search') filtersChanged(event);
});
async function save(event) {
  const form=event.target;
  if (form.method==='dialog') return;
  event.preventDefault();
  if (form.id==='inquiry-filters') return;
  const formValues=Object.fromEntries(new FormData(form));
  const action=event.submitter;
  if (action) action.disabled=true;
  try {
    if (form.hasAttribute('data-transition')) {
      const id=form.dataset.id;
      if (formValues.status==='Cancelled' && !await confirm('Cancel sample record?','The status change will be recorded in its history.','Mark cancelled')) return;
      const isBooking=form.dataset.transition==='booking';
      await persist(data=>(isBooking?changeBooking:changeStatus)(data,id,formValues.status),'Status updated.',{type:isBooking?'booking':'inquiry',id});
    }
    if (form.hasAttribute('data-cms')) {
      const mode=action?.value || 'preview';
      const item={id:form.dataset.id || 'entry-'+crypto.randomUUID().slice(0,12),title:formValues.title.trim(),
        description:formValues.description.trim(),published:mode==='publish'};
      if (['destinations','offers'].includes(module)) Object.assign(item,{from:formValues.from,to:formValues.to});
      if (module==='destinations') item.image=formValues.image;
      if (!cmsValid(module,item)) throw new Error('Enter a valid route and plain text content. Keep contact information out of these fields.');
      if (mode==='preview') {
        const preview=record.querySelector('[data-preview]');
        preview.hidden=false;
        preview.querySelector('h3').textContent=item.title;
        preview.querySelector('p').textContent=item.description;
        preview.tabIndex=-1;
        preview.focus();
        return;
      }
      const previous=entries(state,module).find(value=>value.id===item.id);
      if (item.published && !await confirm('Publish this entry?','The new content will appear on the public site in this browser.','Publish locally')) return;
      if (!item.published && previous?.published && !await confirm('Make this entry a draft?','The entry will be removed from the public site in this browser.','Save draft')) return;
      await persist(data=>saveEntry(data,module,item),item.published?'Entry published in this browser.':'Draft saved.');
    }
    if (form.hasAttribute('data-settings')) {
      const values=Object.fromEntries(Object.entries(formValues).map(([key,value])=>[key,value.trim()]));
      if (!settingsValid(values)) throw new Error('Use a desk name and hours, a .example address, and a fictional number from +1 202-555-0100 to +1 202-555-0199.');
      await persist(data=>{data.settings=values;audit(data,'settings','Saved','desk');},'Business settings saved.');
    }
  } catch (error) {
    const message=record.open && record.querySelector('[data-dialog-status]');
    if (message) {
      message.textContent=error.message;
      message.tabIndex=-1;
      message.focus();
    } else announce(error.message,true);
  } finally {
    if (action) action.disabled=false;
  }
}
document.addEventListener('submit',save);
window.addEventListener('storage',event=>{
  if (event.key===storageKey || event.key===null) {
    if (record.open) announce('Workspace updated in another tab. Close and reopen this record before editing.');
    paint();
  } else if (event.key===themeKey) theme();
});
paint();
