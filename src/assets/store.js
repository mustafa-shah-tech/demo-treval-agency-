import {agencyDate, airports, bookingStatuses, classes, content, dateWithOffset, destinations, media, offers, settings, sources, statuses, tripTypes} from './catalog.js';

export const storageKey = 'dta-workspace-v1';
export const personas = {
  sana:{name:'Sana Malik',email:'sana@traveller.example',phone:'+1 202-555-0104'},
  omar:{name:'Omar Raza',email:'omar@traveller.example',phone:'+1 202-555-0113'},
  noor:{name:'Noor Farooq',email:'noor@traveller.example',phone:'+1 202-555-0127'}
};
export const requirements = ['Flexible dates','Checked baggage','Seating together','Shorter connection','Airport assistance'];
const key = id => typeof id==='string' && /^[a-z0-9-]{1,45}$/i.test(id);
const date = value => typeof value==='string' && /^20\d{2}-\d{2}-\d{2}$/.test(value)
  && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10)===value;
const iso = value => typeof value==='string' && /^20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)
  && Number.isFinite(Date.parse(value)) && new Date(value).toISOString()===value;
const validAirport = value => typeof value==='string' && Object.hasOwn(airports,value);
const person = value => typeof value==='string' && Object.hasOwn(personas,value);
const list = (value, limit, check) => Array.isArray(value) && value.length<=limit && value.every(check);
const unique = items => new Set(items.map(item=>item.id)).size===items.length;
const plainText = (value, min, max) => typeof value==='string' && value.trim().length>=min && value.length<=max
  && !/[<>\u0000-\u001f]/.test(value) && !/@|\b(?:https?:\/\/|\+?\d[\d ().-]{7,}\d\b)/i.test(value);
const shape = (value, fields) => value!==null && typeof value==='object' && !Array.isArray(value)
  && Object.keys(value).length===fields.length && fields.every(field=>Object.hasOwn(value,field));
const must = (condition, message) => { if (!condition) throw new Error(message); };

export function validateTrip(value, {now, group = false} = {}) {
  must(validAirport(value.from) && validAirport(value.to),'Choose valid departure and destination airports.');
  must(value.from!==value.to,'Choose different departure and destination airports.');
  must(tripTypes.includes(value.trip),'Choose a valid trip type.');
  must(date(value.departure) && (!now || value.departure>=agencyDate(now)),'Choose a departure date today or later.');
  must(value.trip==='One way' ? value.returnDate==='' : date(value.returnDate) && value.returnDate>=value.departure,
    'Choose a return date on or after departure.');
  if (Object.hasOwn(value,'passengers')) {
    const minimum = group ? 10 : 1;
    must(Number.isInteger(value.passengers) && value.passengers>=minimum && value.passengers<=99,
      `Enter a passenger count between ${minimum} and 99.`);
    must(classes.includes(value.cabin),'Choose a valid travel class.');
    must(person(value.persona),'Choose a sample traveller.');
    must(list(value.requirements,requirements.length,item=>requirements.includes(item))
      && new Set(value.requirements).size===value.requirements.length,'Choose valid travel requirements.');
  }
  return value;
}
const tripFields = ['trip','from','to','departure','returnDate','passengers','cabin','persona','requirements','group'];
const recordFields = ['id','created','source','status','itinerary','history'];
const historyFields = ['previous','next','time','actor'];
const actor = 'Demo operator';
const transitions = {
  New:['Contacted','Cancelled'], Contacted:['Quoted','Cancelled'], Quoted:['Confirmed','Cancelled'],
  Confirmed:['Cancelled'], Cancelled:['New']
};
export const nextStatuses = status => transitions[status] || [];
export const nextBookingStatuses = status => ({Planned:['Confirmed','Cancelled'],Confirmed:['Cancelled'],Cancelled:['Planned']}[status] || []);

function validHistory(history, created, initial, current, allowed) {
  return list(history,160,(item,index) => shape(item,historyFields)
      && item.actor===actor && iso(item.time) && item.time>=(index ? history[index-1].time : created)
      && item.previous===(index ? history[index-1].next : initial)
      && allowed(item.previous).includes(item.next))
    && (history.at(-1)?.next || initial)===current;
}
function recordValid(item) {
  if (!shape(item,recordFields) || !key(item.id) || !iso(item.created) || !sources.includes(item.source)
    || !shape(item.itinerary,tripFields) || typeof item.itinerary.group!=='boolean'
    || !validHistory(item.history,item.created,'New',item.status,nextStatuses)) return false;
  try { validateTrip(item.itinerary,{group:item.itinerary.group}); return true; }
  catch { return false; }
}
const routeValid = value => validAirport(value.from) && validAirport(value.to) && value.from!==value.to;
const cmsCommon = ['id','title','description','published'];
export function cmsValid(kind,item) {
  const extra = {destinations:['from','to','image'],offers:['from','to'],content:[],testimonials:[]}[kind];
  if (!extra || !shape(item,[...cmsCommon,...extra]) || !key(item.id)
    || !plainText(item.title,2,110) || !plainText(item.description,8,650) || typeof item.published!=='boolean') return false;
  if (kind==='destinations') return routeValid(item) && typeof item.image==='string' && Object.hasOwn(media,item.image);
  if (kind==='offers') return routeValid(item);
  if (kind==='content') return content.some(record=>record.id===item.id);
  return !item.published;
}
export function settingsValid(value) {
  return shape(value,['desk','hours','phone','email']) && plainText(value.desk,2,70)
    && plainText(value.hours,4,90) && typeof value.phone==='string' && /^\+1 202-555-01\d{2}$/.test(value.phone)
    && typeof value.email==='string' && /^[a-z0-9._-]{1,45}@[a-z0-9-]{2,35}\.example$/.test(value.email);
}

function difference(previous,next,time = new Date().toISOString()) { return {previous,next,time,actor}; }
export function seed(now = new Date()) {
  const routes = [['ISB','IST'],['KHI','DXB'],['LHE','LHR'],['ISB','KHI'],['KHI','LHE'],['ISB','SKD'],['LHE','JED']];
  const stage = ['New','Contacted','Quoted','Confirmed'];
  const distribution = [0,0,1,2,0,3,1,0,2,3,4,0,1,2,3,1,4,2,3,0,1,2,0,3,1];
  const days = [0,0,1,1,2,4,4,5,6,7,8,9,10,10,12,14,15,15,18,19,22,23,23,28,33];
  const ids = Object.keys(personas);
  const inquiries = distribution.map((step,index)=>{
    const [from,to] = routes[index%routes.length];
    const created = new Date(now.getTime()-(days[index]*24+4+index%5)*3600000).toISOString();
    const stages = step===4 ? ['New','Cancelled'] : stage.slice(0,step+1);
    const history = stages.slice(1).map((status,i)=>difference(stages[i],status,new Date(Date.parse(created)+(i+1)*1800000).toISOString()));
    const group = index%7===6;
    return {id:`dt-${2400+index}`,created,source:sources[index%4],status:stages.at(-1),
      itinerary:{trip:index%3 ? 'Round trip' : 'One way',from,to,departure:dateWithOffset(index+4,now),
        returnDate:index%3 ? dateWithOffset(index+12,now) : '',passengers:group ? 14 : index%4+1,
        cabin:classes[index%5===0 ? 2 : 0],persona:ids[index%ids.length],requirements:index%2 ? [requirements[index%requirements.length]] : [],group},
      history};
  });
  const bookings = inquiries.filter(row=>row.status==='Confirmed').slice(0,4).map((row,i)=>{
    const created = row.history.at(-1).time;
    return {id:'bk-'+(610+i),inquiry:row.id,created,status:i===0?'Planned':'Confirmed',
      history:i===0 ? [] : [difference('Planned','Confirmed',created)]};
  });
  return {version:1,inquiries,bookings,settings:{...settings},overrides:{destinations:[],offers:[],content:[],testimonials:[]},audit:[]};
}

function validState(value) {
  return shape(value,['version','inquiries','bookings','settings','overrides','audit'])
    && value.version===1 && list(value.inquiries,500,recordValid) && unique(value.inquiries)
    && list(value.bookings,500,item=>shape(item,['id','inquiry','created','status','history']) && key(item.id)
      && iso(item.created) && bookingStatuses.includes(item.status) && value.inquiries.some(row=>row.id===item.inquiry)
      && validHistory(item.history,item.created,'Planned',item.status,nextBookingStatuses))
    && unique(value.bookings) && new Set(value.bookings.map(item=>item.inquiry)).size===value.bookings.length
    && settingsValid(value.settings) && shape(value.overrides,['destinations','offers','content','testimonials'])
    && Object.entries(value.overrides).every(([kind,items])=>list(items,100,item=>cmsValid(kind,item)) && unique(items))
    && list(value.audit,100,item=>shape(item,['area','action','id','time']) && key(item.id) && iso(item.time)
      && ['destinations','offers','content','testimonials','settings','bookings'].includes(item.area)
      && ['Saved','Published','Unpublished','Created','Updated','Discarded'].includes(item.action));
}
export function read(storage = globalThis.localStorage, now = new Date()) {
  const value = storage.getItem(storageKey);
  if (value===null) return seed(now);
  must(value.length<=1_200_000,'Local records exceed the sample storage limit. Reset to restore sample data.');
  let state;
  try { state=JSON.parse(value); } catch { throw new Error('Local records could not be read. Reset to restore sample data.'); }
  must(validState(state),'Local records did not pass validation. Reset to restore sample data.');
  return state;
}
export async function update(change, storage = globalThis.localStorage) {
  function commit() {
    const state = read(storage);
    const result = change(state);
    must(validState(state),'The change could not be saved. Check the values or reset if the local sample limit was reached.');
    const serialized = JSON.stringify(state);
    must(serialized.length<=1_200_000,'The local sample storage limit was reached.');
    storage.setItem(storageKey,serialized);
    return result;
  }
  return globalThis.window?.navigator?.locks && storage===globalThis.localStorage
    ? navigator.locks.request(storageKey,commit) : commit();
}
export function reset(storage = globalThis.localStorage) {
  storage.removeItem(storageKey);
}
export function submit(state,itinerary,now = new Date()) {
  validateTrip(itinerary,{now,group:itinerary.group});
  const identity = tripFields.map(field=>JSON.stringify(itinerary[field])).join('|');
  const existing = state.inquiries.find(item=>item.source==='Website' && now.getTime()-Date.parse(item.created)<300000
    && tripFields.map(field=>JSON.stringify(item.itinerary[field])).join('|')===identity);
  if (existing) return existing.id;
  const id = 'dt-'+globalThis.crypto.randomUUID().replaceAll('-','').slice(0,12);
  state.inquiries.unshift({id,created:now.toISOString(),source:'Website',status:'New',itinerary,history:[]});
  return id;
}
export function changeStatus(state,id,status,now = new Date()) {
  const inquiry = state.inquiries.find(row=>row.id===id);
  must(inquiry && nextStatuses(inquiry.status).includes(status),'This inquiry status changed. Reopen the record to check its current state.');
  inquiry.history.push(difference(inquiry.status,status,now.toISOString()));
  inquiry.status=status;
}
export function addBooking(state,id,now = new Date()) {
  const inquiry = state.inquiries.find(item=>item.id===id);
  must(inquiry?.status==='Confirmed','Only a confirmed inquiry can start a sample booking.');
  must(!state.bookings.some(item=>item.inquiry===id),'This inquiry already has a booking record.');
  const booking = {id:'bk-'+globalThis.crypto.randomUUID().replaceAll('-','').slice(0,12),inquiry:id,created:now.toISOString(),status:'Planned',history:[]};
  state.bookings.unshift(booking);
  audit(state,'bookings','Created',booking.id,now);
  return booking.id;
}
export function changeBooking(state,id,status,now = new Date()) {
  const booking = state.bookings.find(item=>item.id===id);
  must(booking && nextBookingStatuses(booking.status).includes(status),'This booking status changed. Reopen the record to check its current state.');
  booking.history.push(difference(booking.status,status,now.toISOString()));
  booking.status=status;
  audit(state,'bookings','Updated',id,now);
}
const defaults = {destinations,offers,content,testimonials:[]};
export function entries(state,kind) {
  const records = new Map(defaults[kind].map(item=>[item.id,item]));
  for (const item of state?.overrides[kind] || []) records.set(item.id,item);
  return [...records.values()];
}
export function saveEntry(state,kind,item) {
  must(cmsValid(kind,item),'Enter a heading and plain text description using fictional, non-contact information.');
  const records = state.overrides[kind];
  const index = records.findIndex(row=>row.id===item.id);
  const previous = entries(state,kind).find(row=>row.id===item.id);
  if (index===-1) records.push(item);
  else records[index]=item;
  audit(state,kind,previous?.published!==item.published ? (item.published ? 'Published' : 'Saved') : 'Saved',item.id);
}
export function discardEntry(state,kind,id) {
  must(state.overrides[kind].some(row=>row.id===id),'This local change has already been discarded.');
  state.overrides[kind]=state.overrides[kind].filter(row=>row.id!==id);
  audit(state,kind,'Discarded',id);
}
export function audit(state,area,action,id,now = new Date()) {
  state.audit.unshift({area,action,id,time:now.toISOString()});
  state.audit.length=Math.min(state.audit.length,100);
}
