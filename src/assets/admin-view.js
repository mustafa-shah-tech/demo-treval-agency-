import {agencyDate, airports, dateWithOffset, media, sources, statuses, bookingStatuses} from './catalog.js';
import {entries, nextBookingStatuses, nextStatuses, personas} from './store.js';

export const links = {'':'Overview',inquiries:'Inquiries',customers:'Customers',bookings:'Bookings',destinations:'Destinations',offers:'Offers',testimonials:'Testimonials',content:'Website content',settings:'Settings'};
export const groups = [['Workspace',['','inquiries','customers','bookings']],['Website',['destinations','offers','testimonials','content']],['Preferences',['settings']]];
export const safe = value => String(value ?? '').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const icons = {
 '':'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 inquiries:'M3 5h18v14H3z M3 6l9 7 9-7', customers:'M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2 M20 21v-2a4 4 0 0 0-3-4 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 bookings:'M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4 M8 15h3 M14 15h2',
 destinations:'M12 22s7-7 7-13A7 7 0 1 0 5 9c0 6 7 13 7 13z M12 6a3 3 0 1 1 0 6 3 3 0 0 1 0-6',
 offers:'M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4z M15 6v2 M15 11v2 M15 16v2',
 testimonials:'M3 4h18v13H9l-5 4v-4H3z M7 9h10 M7 12h6',
 content:'M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8 M8 16h8',
 settings:'M4 7h16 M4 17h16 M9 4v6 M15 14v6'
};
const svg = name=>`<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
export const options = (choices,selected='')=>choices.map(value=>`<option${value===selected?' selected':''}>${safe(value)}</option>`).join('');
export const status = value => `<span class="status ${value.toLowerCase()}">${safe(value)}</span>`;
export const prettyDate = date => date ? new Intl.DateTimeFormat('en-PK',{year:'numeric',month:'short',day:'2-digit',timeZone:'Asia/Karachi'}).format(new Date(date)) : '—';
const prettyTime = date=>new Intl.DateTimeFormat('en-PK',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Karachi'}).format(new Date(date))+' PKT';
const route = itinerary=>`${itinerary.from} <span aria-hidden="true">→</span><span class="visually-hidden"> to </span> ${itinerary.to}`;
const button = (label,attrs='',primary=false)=>`<button class="button${primary?'':' outline'}" ${attrs}>${label}</button>`;
const labeled = (label,value)=>`<div><dt>${label}</dt><dd>${value}</dd></div>`;
const sectionIntro = (title,summary,action='')=>`<div class="workspace-heading"><div><h1>${title}</h1><p>${summary}</p></div>${action}</div>`;
const close = '<form method="dialog"><button class="button outline">Close</button></form>';
export const dialogHead = title=>`<div class="dialog-head"><h2 id="dialog-title">${safe(title)}</h2>${close}</div>`;
const empty = message=>`<p class="empty">${message}</p>`;
export const table = (caption,head,rows)=>`<div class="table-scroll" tabindex="0" role="region" aria-label="${caption}"><table><caption class="visually-hidden">${caption}</caption><thead><tr>${head.map(label=>`<th scope="col">${label}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
export const adminUrl = (base,section='')=>base+'admin/'+(section?section+'/':'');
export const filteredUrl = (base,filters)=>adminUrl(base,'inquiries')+'?'+new URLSearchParams(filters);
export function shell(base,module,section) {
  const nav = groups.map(([group,items])=>`<div class="nav-group"><p>${group}</p>${items.map(name=>`<a href="${adminUrl(base,name)}"${module===name?' aria-current="page"':''}>${svg(name)} ${links[name]}</a>`).join('')}</div>`).join('');
  const brand=`<a class="wordmark" href="${adminUrl(base)}"><img src="${base}media/mark.svg" alt="" width="42" height="42"><span>Demo Travel <small>AGENCY</small></span></a>`;
  return `<aside class="sidebar">${brand}<nav aria-label="Workspace navigation">${nav}</nav><p class="workspace-note">Sample workspace<br><span>Records stay in this browser.</span></p></aside>
  <div class="workspace-shell"><header class="workspace-top"><button class="button outline mobile-admin" data-nav aria-haspopup="dialog" aria-controls="admin-menu">Menu</button><p>Workspace <span aria-hidden="true">/</span> <strong>${links[module]}</strong></p><div><button class="button outline" data-theme>Dark mode</button><a class="button outline visit" href="${base}">View website <span aria-hidden="true">↗</span></a></div></header><main id="workspace">${section}</main></div>
  <dialog id="admin-menu" class="drawer" aria-labelledby="admin-nav-title"><div class="dialog-head"><h2 id="admin-nav-title">Workspace</h2>${close}</div><nav aria-label="Mobile workspace navigation">${nav}</nav><a class="button outline" href="${base}">View website ↗</a></dialog>`;
}
export function intro(base) {
  return `<main id="workspace" class="workspace-login"><img alt="" src="${base}media/mark.svg" width="56" height="56"><h1>Sample workspace</h1><p>Explore travel operations with fictional records on this browser. This entrance is for orientation and offers no authentication.</p><a class="button" href="${adminUrl(base)}">Open workspace ↗</a><a class="arrow-link" href="${base}">View public website</a></main>`;
}
function chartRow(label,count,total,href) {
  return `<a class="chart-row" href="${safe(href)}"><span>${label}</span><progress value="${count}" max="${Math.max(total,1)}" aria-label="${label}">${count}</progress><strong>${count}</strong></a>`;
}
function chartPanel(title,subtitle,rows) {
  return `<section class="admin-panel"><h2>${title}</h2><p class="muted">${subtitle}</p><div class="chart-rows">${rows || empty('No records in this period.')}</div></section>`;
}
function statusOverview(counts,total,base,start,end) {
  let cursor=0;
  const arcs=statuses.map(value=>{
    const portion=total ? counts[value]/total*100 : 0;
    const offset=cursor; cursor+=portion;
    return portion ? `<circle class="ring-${value.toLowerCase()}" cx="60" cy="60" r="46" pathLength="100" fill="none" stroke-width="13" stroke-dasharray="${portion} ${100-portion}" stroke-dashoffset="${-offset}" transform="rotate(-90 60 60)"/>` : '';
  }).join('');
  return `<section class="admin-panel status-panel"><h2>Inquiry status</h2><p class="muted">Current status of the selected cohort</p><div class="ring-layout"><svg class="status-ring" viewBox="0 0 120 120" role="img" aria-label="${total} inquiries across five statuses"><circle class="ring-track" cx="60" cy="60" r="46" fill="none" stroke-width="13"/>${arcs}<text x="60" y="57" text-anchor="middle" class="ring-value">${total}</text><text x="60" y="71" text-anchor="middle" class="ring-caption">inquiries</text></svg><div class="ring-legend">${statuses.map(value=>`<a href="${safe(filteredUrl(base,{status:value,start,end}))}" class="ring-label"><span class="ring-dot ring-${value.toLowerCase()}" aria-hidden="true"></span><span>${value}</span><strong>${counts[value]}</strong></a>`).join('')}</div></div></section>`;
}
function trend(rows,range,base) {
  const days=Array.from({length:range},(_,index)=>dateWithOffset(index-range+1));
  const intervals=range>7 ? Array.from({length:Math.ceil(range/5)},(_,i)=>days.slice(i*5,i*5+5)) : days.map(day=>[day]);
  const counts=intervals.map(interval=>rows.filter(row=>interval.includes(agencyDate(new Date(row.created)))).length);
  const peak=Math.max(1,...counts);
  return `<section class="admin-panel trend-panel"><h2>Inquiry activity</h2><p class="muted">Inquiries created in the selected period · Pakistan time</p><div class="trend" aria-label="Inquiry count by date">${intervals.map((interval,index)=>{
    const first=interval[0],last=interval.at(-1),count=counts[index];
    const text=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'Asia/Karachi'}).format(new Date(first));
    const height=Math.max(2,Math.round(count/peak*76));
    return `<a class="plot" href="${safe(filteredUrl(base,{start:first,end:last}))}"><strong>${count}<span class="visually-hidden"> inquiries from </span></strong><svg width="36" height="80" viewBox="0 0 36 80" aria-hidden="true"><rect x="7" width="22" y="${80-height}" height="${height}" rx="2"/></svg><span>${text}<span class="visually-hidden"> through ${prettyDate(last)}</span></span></a>`;
  }).join('')}</div></section>`;
}
export function overview(base,state,range) {
  const start=dateWithOffset(1-range);
  const end=agencyDate();
  const cohort=state.inquiries.filter(item=>{const date=agencyDate(new Date(item.created));return date>=start && date<=end;});
  const counts=Object.fromEntries(statuses.map(value=>[value,cohort.filter(row=>row.status===value).length]));
  const metrics=[['Inquiries',cohort.length,{}],['New',counts.New,{status:'New'}],['Quoted',counts.Quoted,{status:'Quoted'}],['Confirmed',counts.Confirmed,{status:'Confirmed'}]];
  const routeCounts=new Map();
  cohort.forEach(item=>{const key=item.itinerary.from+' → '+item.itinerary.to;routeCounts.set(key,(routeCounts.get(key)||0)+1);});
  const contact=cohort.flatMap(item=>{const first=item.history.find(entry=>entry.next==='Contacted');return first ? [(Date.parse(first.time)-Date.parse(item.created))/60000] : [];}).sort((a,b)=>a-b);
  const median = contact.length ? Math.round((contact[Math.floor((contact.length-1)/2)]+contact[Math.ceil((contact.length-1)/2)])/2)+' min' : 'Unavailable';
  const reached = cohort.filter(item=>item.history.some(event=>event.next==='Confirmed')).length;
  return `${sectionIntro('Flight operations','Monitor incoming enquiries, follow-up and upcoming departures.',`<label class="date-range">Date range <select data-range><option value="7"${range===7?' selected':''}>Last 7 days</option><option value="14"${range===14?' selected':''}>Last 14 days</option><option value="30"${range===30?' selected':''}>Last 30 days</option></select></label>`)}
  <div class="kpis">${metrics.map(([label,count,filter])=>`<a href="${safe(filteredUrl(base,{start,end,...filter}))}"><span>${label}</span><strong>${count}</strong><span aria-hidden="true" class="metric-arrow">${svg(label==='Inquiries'?'inquiries':label==='Confirmed'?'bookings':label==='New'?'':'offers')}</span></a>`).join('')}</div>
  <div class="chart-grid">${trend(cohort,range,base)}${statusOverview(counts,cohort.length,base,start,end)}</div>
  <section class="admin-panel recent"><div class="panel-heading"><h2>Recent inquiries</h2><a class="arrow-link" href="${adminUrl(base,'inquiries')}">View inquiries ↗</a></div>${inquiryTable(cohort.slice().sort((a,b)=>b.created.localeCompare(a.created)).slice(0,5))}</section>
  <div class="chart-grid even">${chartPanel('Most requested routes','Up to five origin and destination pairs',Array.from(routeCounts.entries()).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([label,count])=>chartRow(label,count,cohort.length,filteredUrl(base,{q:label.replace(' → ',' '),start,end}))).join(''))}
  ${chartPanel('Intake channels','Recorded sources, independent of contact previews',sources.map(value=>chartRow(value,cohort.filter(item=>item.source===value).length,cohort.length,filteredUrl(base,{source:value,start,end}))).join(''))}</div>
  <div class="chart-grid even"><section class="admin-panel"><h2>Follow-up and conversion</h2><dl class="details"><div><dt>Median first contact</dt><dd>${median} · ${contact.length} contacted</dd></div><div><dt>Reached confirmed</dt><dd>${cohort.length?Math.round(reached/cohort.length*100)+'%':'Unavailable'}</dd></div><div><dt>Sample travellers</dt><dd>${new Set(cohort.map(item=>item.itinerary.persona)).size} in period</dd></div><div><dt>Bookings created</dt><dd>${state.bookings.filter(item=>agencyDate(new Date(item.created))>=start && agencyDate(new Date(item.created))<=end).length} in period</dd></div></dl></section>
  <section class="admin-panel"><h2>Upcoming departures</h2><ul class="activity">${state.bookings.filter(booking=>booking.status==='Confirmed').map(booking=>({booking,record:state.inquiries.find(row=>row.id===booking.inquiry)})).filter(({record})=>record.itinerary.departure>=end).sort((a,b)=>a.record.itinerary.departure.localeCompare(b.record.itinerary.departure)).slice(0,5).map(({booking,record})=>`<li>${button(route(record.itinerary),'data-booking="'+booking.id+'"')}<span>${prettyDate(record.itinerary.departure)}</span></li>`).join('') || '<li>No upcoming confirmed sample bookings.</li>'}</ul></section></div>
  <section class="admin-panel"><h2>Recent workspace activity</h2><ul class="events">${state.audit.slice(0,6).map(event=>`<li><strong>${event.action} · ${safe(links[event.area])}</strong> <span>${prettyTime(event.time)}</span></li>`).join('') || '<li>Website edits and booking changes will appear here.</li>'}</ul></section>`;
}
export function inquiryTable(rows) {
  return rows.length ? table('Flight inquiries',['Reference','Traveller','Route','Departure','Source','Status'],rows.map(row=>`<tr><td><button class="row-link" data-inquiry="${row.id}">${row.id.toUpperCase()}</button></td><td>${personas[row.itinerary.persona].name}</td><td>${route(row.itinerary)}</td><td>${prettyDate(row.itinerary.departure)}</td><td>${row.source}</td><td>${status(row.status)}</td></tr>`)) : empty('No inquiries match this view.');
}
export function inquiryPage(filters) {
  return `${sectionIntro('Flight inquiries','Track sample requests from first contact through quotation and confirmation.')}
  <section class="admin-panel"><form id="inquiry-filters" class="filters" aria-label="Filter inquiries">
  <label>Search<input type="search" name="q" maxlength="80" value="${safe(filters.q)}" placeholder="Reference, traveller or route"></label>
  <label>Status<select name="status"><option value="">All statuses</option>${options(statuses,filters.status)}</select></label>
  <label>Channel<select name="source"><option value="">All channels</option>${options(sources,filters.source)}</select></label>
  <label>Sort<select name="sort">${options(['Newest first','Oldest first','Departure date'],filters.sort)}</select></label>
  <label>Created from<input type="date" name="start" value="${safe(filters.start)}"></label><label>Created to<input type="date" name="end" value="${safe(filters.end)}"></label>
  ${button('Clear filters','type="button" data-clear')}</form><p class="result-count" role="status" id="result-count"></p><div id="inquiry-results"></div></section>`;
}
export function pagination(page,total,size,label='records') {
  if (total<=size) return '';
  const pages=Math.ceil(total/size);
  return `<nav class="pagination" aria-label="Pagination">${button('Previous','data-page="'+(page-1)+'"'+(page===1?' disabled':''))}<span>Page ${page} of ${pages} · ${total} ${label}</span>${button('Next','data-page="'+(page+1)+'"'+(page===pages?' disabled':''))}</nav>`;
}
function timeline(history) {
  return `<ol class="events">${history.slice().reverse().map(row=>`<li><strong>${row.previous} → ${row.next}</strong><span>${row.actor} · ${prettyTime(row.time)}</span></li>`).join('') || '<li>No status changes yet.</li>'}</ol>`;
}
export function inquiryDetails(item,booking) {
  if (!item) return dialogHead('Inquiry unavailable')+empty('The record no longer exists in this browser.');
  const itinerary=item.itinerary;
  const persona=personas[itinerary.persona];
  const choices=nextStatuses(item.status);
  return `${dialogHead(item.id.toUpperCase())}<p>${status(item.status)} <span class="muted">Received ${prettyTime(item.created)}</span></p><dl class="details">
  ${labeled('Route',airports[itinerary.from]+' → '+airports[itinerary.to])}${labeled('Trip type',itinerary.trip)}
  ${labeled('Departure',prettyDate(itinerary.departure))}${labeled('Return',prettyDate(itinerary.returnDate))}
  ${labeled('Passengers',itinerary.passengers+(itinerary.group?' · Group':''))}${labeled('Travel class',itinerary.cabin)}
  ${labeled('Sample traveller',persona.name)}${labeled('Channel',item.source)}
  ${labeled('Sample email',persona.email)}${labeled('Sample phone',persona.phone)}
  ${labeled('Additional requirements',itinerary.requirements.join(', ') || 'None selected')}</dl>
  <section class="record-section"><h3>Manage status</h3><form data-transition data-id="${item.id}" class="record-form"><label>Next status<select name="status" required><option value="">Select status</option>${options(choices)}</select></label>${button('Update status','type="submit"',true)}</form></section>
  ${item.status==='Confirmed' || booking ? `<section class="record-section"><h3>Sample booking</h3><p>A sample booking tracks this itinerary inside the workspace.</p>${booking ? button('Open booking','data-booking="'+booking.id+'"') : button('Create sample booking','data-create-booking="'+item.id+'"')}</section>` : ''}
  <section class="record-section"><h3>Inquiry history</h3>${timeline(item.history)}</section><p data-dialog-status role="status"></p>`;
}
export function customerPage() {
  return `${sectionIntro('Sample travellers','Fictional traveller records and their linked inquiries and bookings.')}<section class="admin-panel"><label class="single-filter">Search travellers<input type="search" data-customer-search maxlength="80" placeholder="Sample name"></label><div id="customers-results"></div></section>`;
}
export function customerList(state,search) {
  const rows=Object.entries(personas).filter(([,person])=>person.name.toLowerCase().includes(search.toLowerCase())).map(([id,person])=>{
    const inquiries=state.inquiries.filter(record=>record.itinerary.persona===id);
    const ids=new Set(inquiries.map(record=>record.id));
    const bookings=state.bookings.filter(record=>ids.has(record.inquiry));
    return `<tr><td><button class="row-link" data-customer="${id}">${person.name}</button></td><td>${inquiries.length}</td><td>${bookings.length}</td><td>${prettyDate(inquiries.map(record=>record.created).sort().at(-1))}</td></tr>`;
  });
  return rows.length ? table('Sample travellers',['Traveller','Inquiries','Bookings','Recent inquiry'],rows) : empty('No sample traveller matches this search.');
}
export function customerDetails(state,id) {
  const person=personas[id];
  const inquiries=state.inquiries.filter(record=>record.itinerary.persona===id);
  const ids=new Set(inquiries.map(item=>item.id));
  const bookings=state.bookings.filter(item=>ids.has(item.inquiry));
  return dialogHead(person.name)+`<dl class="details">${labeled('Sample email',person.email)}${labeled('Sample phone',person.phone)}</dl>
  <section class="record-section"><h3>Inquiry history</h3><ul class="activity">${inquiries.slice(0,15).map(item=>`<li>${button(item.id.toUpperCase(),'data-inquiry="'+item.id+'"')} ${status(item.status)}</li>`).join('')||'<li>No inquiries for this traveller.</li>'}</ul></section>
  <section class="record-section"><h3>Linked bookings</h3><ul class="activity">${bookings.map(item=>`<li>${button(item.id.toUpperCase(),'data-booking="'+item.id+'"')} ${status(item.status)}</li>`).join('')||'<li>No bookings for this traveller.</li>'}</ul></section>`;
}
export function bookingPage() {
  return `${sectionIntro('Sample bookings','Track planned and confirmed itineraries created from sample inquiries.')}<section class="admin-panel"><div class="filters"><label>Search bookings<input type="search" data-booking-search maxlength="80" placeholder="Reference or route"></label><label>Status<select data-booking-status><option value="">All statuses</option>${options(bookingStatuses)}</select></label></div><div id="booking-results"></div></section>`;
}
export function bookingList(state,search,selection) {
  const rows=state.bookings.map(item=>({item,inquiry:state.inquiries.find(row=>row.id===item.inquiry)}))
    .filter(({item,inquiry})=>(!selection || selection===item.status) && [item.id,inquiry.id,inquiry.itinerary.from,inquiry.itinerary.to,personas[inquiry.itinerary.persona].name].join(' ').toLowerCase().includes(search.toLowerCase()))
    .sort((a,b)=>a.inquiry.itinerary.departure.localeCompare(b.inquiry.itinerary.departure));
  return rows.length ? table('Sample bookings',['Booking','Traveller','Route','Departure','Status'],rows.map(({item,inquiry})=>`<tr><td><button class="row-link" data-booking="${item.id}">${item.id.toUpperCase()}</button></td><td>${personas[inquiry.itinerary.persona].name}</td><td>${route(inquiry.itinerary)}</td><td>${prettyDate(inquiry.itinerary.departure)}</td><td>${status(item.status)}</td></tr>`)) : empty('No sample bookings match this view.');
}
export function bookingDetails(item,inquiry) {
  if (!item) return dialogHead('Booking unavailable')+empty('The record no longer exists in this browser.');
  const itinerary=inquiry.itinerary;
  return `${dialogHead(item.id.toUpperCase())}<p>${status(item.status)} <span class="muted">Local sample itinerary</span></p><dl class="details">
  ${labeled('Traveller',personas[itinerary.persona].name)}${labeled('Linked inquiry',button(inquiry.id.toUpperCase(),'data-inquiry="'+inquiry.id+'"'))}
  ${labeled('Route',airports[itinerary.from]+' → '+airports[itinerary.to])}${labeled('Passengers',itinerary.passengers)}
  ${labeled('Departure',prettyDate(itinerary.departure))}${labeled('Return',prettyDate(itinerary.returnDate))}</dl>
  <section class="record-section"><h3>Manage booking status</h3><form data-transition="booking" data-id="${item.id}" class="record-form"><label>Next status<select name="status" required><option value="">Select status</option>${options(nextBookingStatuses(item.status))}</select></label>${button('Update status','type="submit"',true)}</form></section>
  <section class="record-section"><h3>Booking history</h3>${timeline(item.history)}</section><p data-dialog-status role="status"></p>`;
}
export function cmsPage(base,state,kind) {
  const items=entries(state,kind);
  const summary={destinations:'Manage the routes and images shown in destination guides.',offers:'Edit illustrative offers and the conditions shown alongside them.',content:'Update the homepage, About page and frequently asked questions on this browser.',testimonials:'Keep fictional review drafts for workflow practice. Public testimonials require verified reviews and permission.'};
  return `${sectionIntro(links[kind],summary[kind],kind==='content'?'':button('Add '+({destinations:'destination',offers:'offer',testimonials:'review draft'}[kind]),'data-edit=""',true))}
  <section class="admin-panel">${items.length ? table(links[kind],['Entry','Visibility','Actions'],items.map(item=>`<tr><td><div class="entry-cell">${kind==='destinations'?`<img alt="" src="${base}media/${item.image}-small.webp" width="56" height="38">`:''}<div><strong>${safe(item.title)}</strong>${item.from?`<br><span class="muted">${route(item)}</span>`:''}</div></div></td><td>${status(item.published?'Published':'Draft')}</td><td>${button('Edit','data-edit="'+item.id+'" aria-label="Edit '+safe(item.title)+'"')} ${state.overrides[kind].some(row=>row.id===item.id) ? button('Discard change','data-discard="'+item.id+'" aria-label="Discard local change to '+safe(item.title)+'"') : ''}</td></tr>`)) : empty('There are no review drafts yet.')}</section>`;
}
export function cmsEditor(kind,item) {
  const routeFields=['destinations','offers'].includes(kind);
  return `${dialogHead(item ? 'Edit entry' : 'Add entry')}<p>Use fictional, plain text content. Changes are visible only on this browser.</p>
  <form data-cms data-id="${item?.id || ''}" class="edit-form"><label>Heading<input name="title" value="${safe(item?.title)}" required minlength="2" maxlength="110"></label><label>Description<textarea name="description" rows="5" required minlength="8" maxlength="650">${safe(item?.description)}</textarea></label>
  ${routeFields?`<div class="details"><label>Departure airport<select name="from" required><option value="">Select airport</option>${options(Object.keys(airports),item?.from)}</select></label><label>Destination airport<select name="to" required><option value="">Select airport</option>${options(Object.keys(airports),item?.to)}</select></label></div>`:''}
  ${kind==='destinations'?`<label>Image<select name="image">${options(Object.keys(media),item?.image)}</select></label>`:''}
  <div class="editor-actions">${button('Preview','name="action" value="preview"')}${button('Save draft','name="action" value="draft"')}${kind==='testimonials'?'':button('Publish locally','name="action" value="publish"',true)}</div>
  </form><div data-preview hidden class="entry-preview"><h3></h3><p></p></div><p role="status" data-dialog-status></p>`;
}
export function settingsPage(state,base) {
  const profile=state.settings;
  return `${sectionIntro('Business settings','Control the sample reservations desk and manage data on this browser.')}
  <div class="chart-grid even"><section class="admin-panel"><h2>Reservations profile</h2><p class="muted">Contact values use a reserved phone range and a .example email domain.</p><form data-settings class="edit-form">
  <label>Desk name<input name="desk" value="${safe(profile.desk)}" required minlength="2" maxlength="70"></label><label>Service hours<input name="hours" value="${safe(profile.hours)}" required minlength="4" maxlength="90"></label>
  <label>Sample phone<input type="tel" name="phone" value="${safe(profile.phone)}" required maxlength="18"></label><label>Sample email<input type="email" name="email" value="${safe(profile.email)}" required maxlength="90"></label><p>Workspace time zone · Asia/Karachi</p>
  ${button('Save settings','type="submit"',true)}</form></section>
  <section class="admin-panel settings-data"><h2>Local workspace data</h2><p>Clear inquiries, edits and the theme preference from this device and restore the original sample data.</p>${button('Reset sample data','data-reset')}<h3>Workspace entrance</h3><p>The entrance explains how the sample workspace works. It does not sign you into a secure account.</p><a href="${adminUrl(base,'login')}" class="arrow-link">Open entrance ↗</a></section></div>`;
}
