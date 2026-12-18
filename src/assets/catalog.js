export const airports = {
  KHI: 'Karachi', LHE: 'Lahore', ISB: 'Islamabad', SKD: 'Skardu', PEW: 'Peshawar',
  IST: 'Istanbul', DXB: 'Dubai', LHR: 'London Heathrow', DOH: 'Doha', JED: 'Jeddah', KUL: 'Kuala Lumpur'
};
export const localAirports = ['KHI', 'LHE', 'ISB', 'SKD', 'PEW'];
export const statuses = ['New', 'Contacted', 'Quoted', 'Confirmed', 'Cancelled'];
export const bookingStatuses = ['Planned', 'Confirmed', 'Cancelled'];
export const tripTypes = ['Round trip', 'One way'];
export const classes = ['Economy', 'Premium economy', 'Business', 'First'];
export const sources = ['Website', 'WhatsApp', 'Email', 'Phone'];
export const media = {
  aviation: 'Passenger airliner above sunlit clouds and distant mountains',
  istanbul: 'Istanbul’s skyline across the Bosphorus at dusk',
  karachi: 'The white marble Mazar-e-Quaid in Karachi',
  dubai: 'Downtown Dubai’s skyline around the Burj Khalifa',
  london: 'Westminster and the Houses of Parliament across the Thames',
  terminal: 'A plane seen from an airport terminal at dawn',
  jeddah: 'Jeddah waterfront along the Red Sea',
  kuala: 'Petronas Towers and city gardens in Kuala Lumpur',
  doha: 'Doha West Bay skyline along the Corniche',
  skardu: 'Turquoise lake and mountain valley near Skardu'
};
export const destinations = [
  {id:'istanbul', title:'Istanbul', from:'ISB', to:'IST', image:'istanbul', description:'From the Bosphorus waterfront to the lanes around the Grand Bazaar, Istanbul rewards a few extra days.', published:true},
  {id:'dubai', title:'Dubai', from:'KHI', to:'DXB', image:'dubai', description:'An easy starting point for a Gulf city break or a longer onward itinerary.', published:true},
  {id:'london', title:'London', from:'LHE', to:'LHR', image:'london', description:'Plan around school holidays, family visits or the timing of a long-haul connection.', published:true},
  {id:'karachi', title:'Karachi', from:'ISB', to:'KHI', image:'karachi', description:'Build your itinerary around a working week, a family weekend or an onward departure.', published:true},
  {id:'jeddah', title:'Jeddah', from:'LHE', to:'JED', image:'jeddah', description:'Plan your Red Sea itinerary around preferred arrival times and travel dates.', published:true},
  {id:'kuala', title:'Kuala Lumpur', from:'KHI', to:'KUL', image:'kuala', description:'Discover the Malaysian capital, city gardens and connections across Southeast Asia.', published:true},
  {id:'doha', title:'Doha', from:'ISB', to:'DOH', image:'doha', description:'Arrange a Gulf journey or an onward connection around your schedule.', published:true},
  {id:'skardu', title:'Skardu', from:'ISB', to:'SKD', image:'skardu', description:'Explore mountain landscapes with flexible dates for changing weather.', published:true}
];
export const offers = [
  {id:'gulf', title:'A long weekend in Dubai', from:'KHI', to:'DXB', description:'Compare a shorter stay with a flexible departure. Ask for luggage requirements and preferred arrival times to be reflected in your quote.', published:true},
  {id:'city', title:'Istanbul with room to explore', from:'ISB', to:'IST', description:'Ask for a round-trip itinerary with alternate travel dates around your city break.', published:true},
  {id:'home', title:'A visit home to Karachi', from:'LHE', to:'KHI', description:'Ask about return-date flexibility, checked luggage and keeping a family on the same itinerary.', published:true}
];
export const content = [
  {id:'home-intro', title:'Homepage introduction', description:'Discover domestic and international flights from Pakistan, with personalized quotations built around your schedule, cabin and travel plans.', published:true},
  {id:'about-intro', title:'About introduction', description:'Demo Travel Agency is built around a simple premise. Your flight should fit the trip you are taking, whether that means an early arrival in Karachi or extra time between long-haul connections.', published:true},
  {id:'faq-price', title:'How do I get a flight quote?', description:'Share your airports, dates, passenger count and travel class through the inquiry form. A quote would be prepared privately around those details. This site illustrates that process using sample records.', published:true},
  {id:'faq-confirm', title:'Does an inquiry reserve my seat?', description:'No. An inquiry records your preferences and generates a reference in this browser. It does not hold a fare, issue a ticket or process payment.', published:true},
  {id:'faq-group', title:'Can I request flights for a group?', description:'Yes. Use the group inquiry for 10 to 99 passengers. Include flexible dates, departure cities and any seating or baggage considerations.', published:true},
  {id:'faq-oneway', title:'Can I request a one-way flight?', description:'Yes. Choose One way in the form. A return date is required only for a round trip.', published:true},
  {id:'faq-bags', title:'Can I ask about baggage or a connection?', description:'Yes. Add your baggage needs and preferred connection length to the sample trip notes. Actual allowances and conditions depend on the fare and airline.', published:true}
];
export const settings = {desk:'Reservations desk', hours:'Monday–Saturday, 9 am–6 pm PKT', email:'quotes@demotravel.example', phone:'+1 202-555-0148'};
export function agencyDate(date = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Karachi', year:'numeric', month:'2-digit', day:'2-digit'}).format(date);
}
export function dateWithOffset(days, now = new Date()) {
  const date = new Date(now);
  date.setUTCDate(date.getUTCDate() + days);
  return agencyDate(date);
}
