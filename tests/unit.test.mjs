import assert from 'node:assert/strict';
import test from 'node:test';
import {dateWithOffset} from '../src/assets/catalog.js';
import {addBooking, changeBooking, changeStatus, cmsValid, discardEntry, entries, read, reset, saveEntry, seed, settingsValid, submit, update, validateTrip} from '../src/assets/store.js';

const now=new Date('2026-12-18T12:00:00Z');
const trip={from:'LHE',to:'DXB',trip:'Round trip',departure:'2026-12-23',returnDate:'2026-12-29',passengers:3,cabin:'Economy',persona:'sana',requirements:['Checked baggage'],group:false};

test('validates trips, sample identity, date boundaries and group limits',()=>{
  assert.equal(validateTrip(trip,{now}),trip);
  assert.equal(validateTrip({...trip,trip:'One way',returnDate:''},{now}).returnDate,'');
  for (const bad of [{to:'LHE'},{from:'constructor'},{returnDate:'2026-12-22'},{departure:'2026-02-30'},{departure:'2026-12-17'},{trip:'One way'},{persona:'arbitrary'},{passengers:1.5},{passengers:100},{requirements:['unknown']},{requirements:['Checked baggage','Checked baggage']}]) {
    assert.throws(()=>validateTrip({...trip,...bad},{now}));
  }
  assert.throws(()=>validateTrip(trip,{now,group:true}));
  assert.equal(dateWithOffset(0,new Date('2026-12-17T21:00:00Z')),'2026-12-18');
});
test('persists one inquiry on retry and records each valid inquiry and booking transition',()=>{
  const state=seed(now);
  const id=submit(state,trip,now);
  assert.equal(submit(state,trip,new Date(now.getTime()+2)),id);
  const inquiry=state.inquiries.find(item=>item.id===id);
  assert.equal(inquiry.status,'New');
  assert.throws(()=>changeStatus(state,id,'Confirmed',now));
  for (const status of ['Contacted','Quoted','Confirmed']) changeStatus(state,id,status,now);
  assert.deepEqual(inquiry.history.map(row=>row.next),['Contacted','Quoted','Confirmed']);
  const bookingId=addBooking(state,id,now);
  assert.throws(()=>addBooking(state,id,now));
  changeBooking(state,bookingId,'Confirmed',now);
  assert.equal(state.bookings[0].status,'Confirmed');
});
test('validates persisted records and reset restores a clean fixture',async()=>{
  let raw=null;
  const storage={getItem:()=>raw,setItem:(_,value)=>{raw=value;},removeItem:()=>{raw=null;}};
  await update(data=>{data.settings.desk='Example reservations';},storage);
  assert.equal(read(storage).settings.desk,'Example reservations');
  const corrupted=JSON.parse(raw);
  corrupted.inquiries[0].itinerary.from='Invalid';
  raw=JSON.stringify(corrupted);
  assert.throws(()=>read(storage),/validation/);
  reset(storage);
  assert.equal(read(storage,now).settings.desk,'Reservations desk');
  const baseline=seed(now);
  baseline.inquiries[0].history=[null];
  raw=JSON.stringify(baseline);
  assert.throws(()=>read(storage),/validation/);
});
test('restricts CMS data and local contact settings',()=>{
  const state=seed(now);
  const offer=entries(state,'offers')[0];
  assert.equal(cmsValid('offers',{...offer,description:'<b>Unsafe text</b>'}),false);
  assert.equal(cmsValid('offers',{...offer,extra:'value'}),false);
  assert.equal(cmsValid('offers',{...offer,description:'Contact person@real.example by email.'}),false);
  assert.equal(cmsValid('testimonials',{id:'review',title:'Sample',description:'Example only.',published:true}),false);
  assert.equal(settingsValid({...state.settings,email:'person@example.com'}),false);
  assert.equal(settingsValid({...state.settings,phone:'+92 300 1111111'}),false);
  saveEntry(state,'offers',{...offer,title:'Updated offer',published:false});
  assert.equal(entries(state,'offers')[0].published,false);
  discardEntry(state,'offers',offer.id);
  assert.equal(entries(state,'offers')[0].title,offer.title);
});
