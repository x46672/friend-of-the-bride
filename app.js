'use strict';
(function () {
  const KEY = 'friend-of-the-bride-v1';
  const DEMO = [
    {id:'demo-1',title:'A Hudson Valley romance',location:'Hudson Valley, New York',date:'2027-06-12',style:'Garden',price:175,seats:6,description:'An intimate garden ceremony followed by a candlelit dinner, live music, and dancing under the stars.',photo:'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1100&q=85'},
    {id:'demo-2',title:'A weekend in Newport',location:'Newport, Rhode Island',date:'2027-06-19',style:'Estate',price:225,seats:4,description:'Classic coastal elegance, champagne on the lawn, and a black-tie reception with an unforgettable dance floor.',photo:'https://images.unsplash.com/photo-1519741497674-611481863552?w=1100&q=85'},
    {id:'demo-3',title:'A celebration of color',location:'Jersey City, New Jersey',date:'2027-07-17',style:'Cultural',price:145,seats:8,description:'Join us for a colorful celebration filled with beautiful traditions, extraordinary food, and joyful music.',photo:'https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?w=1100&q=85'},
    {id:'demo-4',title:'Vows in the vineyard',location:'Napa Valley, California',date:'2027-08-14',style:'Vineyard',price:250,seats:4,description:'A relaxed wine-country celebration with sunset views, a long-table dinner, and dancing among the vines.',photo:'https://images.unsplash.com/photo-1507504031003-b417219a0fde?w=1100&q=85'},
    {id:'demo-5',title:'The city, after dark',location:'Brooklyn, New York',date:'2027-09-04',style:'City',price:190,seats:5,description:'An urban rooftop ceremony, cocktails as the skyline lights up, and a night full of music.',photo:'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1100&q=85'},
    {id:'demo-6',title:'A summer garden party',location:'Charleston, South Carolina',date:'2027-07-24',style:'Garden',price:165,seats:3,description:'Garden florals, Southern hospitality, and the kind of evening where strangers become friends.',photo:'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1100&q=85'},
    {id:'demo-7',title:'A countryside celebration',location:'Woodstock, Vermont',date:'2027-10-02',style:'Estate',price:200,seats:6,description:'An autumn celebration at a countryside estate with sweeping views, seasonal dinner, and dancing.',photo:'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1100&q=85'},
    {id:'demo-8',title:'Under the Tuscan sky',location:'Florence, Italy',date:'2027-09-18',style:'Vineyard',price:295,seats:2,description:'A destination celebration with olive groves, wonderful wine, and a long dinner under the Italian stars.',photo:'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=1100&q=85'}
  ];
  DEMO.push(...[{"id":"demo-9","title":"A lakeside evening","location":"Lake George, New York","date":"2027-06-26","style":"Estate","price":160,"seats":4,"description":"A lakeside dinner and dancing with a relaxed summer atmosphere.","photo":"https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1100&q=85"},{"id":"demo-10","title":"A coastal garden celebration","location":"Cape May, New Jersey","date":"2027-07-10","style":"Garden","price":135,"seats":6,"description":"A garden ceremony followed by seasonal food and music near the coast.","photo":"https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1100&q=85"},{"id":"demo-11","title":"A night in the city","location":"Boston, Massachusetts","date":"2027-08-07","style":"City","price":185,"seats":4,"description":"A contemporary city celebration with dinner, toasts and a lively dance floor.","photo":"https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1100&q=85"},{"id":"demo-12","title":"Among the vines","location":"Finger Lakes, New York","date":"2027-08-21","style":"Vineyard","price":150,"seats":5,"description":"A vineyard reception with local wines, sunset views and a shared dinner.","photo":"https://images.unsplash.com/photo-1507504031003-b417219a0fde?w=1100&q=85"},{"id":"demo-13","title":"An autumn celebration","location":"Berkshires, Massachusetts","date":"2027-10-09","style":"Estate","price":195,"seats":6,"description":"A cozy country estate celebration with autumn flowers and candlelit tables.","photo":"https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1100&q=85"},{"id":"demo-14","title":"A joyful evening of traditions","location":"Philadelphia, Pennsylvania","date":"2027-09-25","style":"Cultural","price":125,"seats":8,"description":"A festive evening of family traditions, shared dishes and music.","photo":"https://images.unsplash.com/photo-1519741497674-611481863552?w=1100&q=85"}]);
  const byId = id => document.getElementById(id);
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = value => '$' + Number(value || 0).toLocaleString('en-US');
  const humanDate = value => {
    const d = new Date(String(value) + 'T12:00:00');
    return Number.isNaN(d.valueOf()) ? String(value) : d.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
  };
  const shortDate = value => {
    const d = new Date(String(value) + 'T12:00:00');
    return Number.isNaN(d.valueOf()) ? String(value) : d.toLocaleDateString('en-US',{month:'short',day:'numeric'});
  };
  const safePhoto = url => {
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : '';
    } catch (_) { return ''; }
  };
  function initialState() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && Array.isArray(saved.listings) && Array.isArray(saved.requests)) { if(!saved.seed14){saved.listings.push(...DEMO.slice(8).filter(x=>!saved.listings.some(y=>y.id===x.id)));saved.seed14=true;} return saved; }
    } catch (_) {}
    return {listings:DEMO.map(x => ({...x})),requests:[],seed14:true};
  }
  let state = initialState();
  let filter = 'All';
  let currentId = null;
  let requestId = null;
  let toastTimer;
  const persist = () => {
    try { localStorage.setItem(KEY,JSON.stringify(state)); }
    catch (_) { notify('Your browser could not save changes. Check storage settings.'); }
  };
  function notify(message) {
    const box = byId('toast');
    box.textContent = message;
    box.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove('visible'),4300);
  }
  function view(name) {
    ['browse','detail','host','dashboard','admin'].forEach(x => byId(x+'-view').hidden = x !== name);
    window.scrollTo({top:0,behavior:'instant'});
  }
  function showBrowse() { currentId = null; view('browse'); renderListings(); }
  function photo(url,alt,cls) {
    const src = safePhoto(url) || safePhoto(DEMO[0].photo);
    return '<img class="'+(cls||'')+'" src="'+esc(src)+'" alt="'+esc(alt)+'" loading="lazy" onerror="this.style.visibility=\'hidden\'">';
  }
  function renderListings() {
    const q = byId('search-location').value.trim().toLowerCase();
    const month = byId('search-month').value;
    const guests = Number(byId('search-guests').value) || 1;
    const visible = state.listings.filter(x => {
      const matchesText = (x.title+' '+x.location+' '+x.description).toLowerCase().includes(q);
      return !x.delisted && matchesText && (!month || x.date.slice(0,7) === month) && Number(x.seats)>=guests && (filter==='All' || x.style===filter);
    });
    byId('results-count').textContent = visible.length+' '+(visible.length===1?'celebration':'celebrations');
    byId('empty-state').hidden = visible.length > 0;
    byId('listing-grid').innerHTML = visible.map(x => '<article class="listing"><button type="button" class="listing-thumb" data-open="'+esc(x.id)+'" aria-label="View '+esc(x.title)+'">'+photo(x.photo,'Illustrative wedding celebration at '+x.location)+'<span class="pill">'+esc(x.seats)+' seats available</span></button><div class="listing-info"><div class="topline"><h3><button type="button" class="listing-title-button" data-open="'+esc(x.id)+'">'+esc(x.title)+'</button></h3><span class="rate">'+money(x.price)+' <small>/ guest</small></span></div><p>'+esc(x.location)+'</p><p>'+shortDate(x.date)+' · '+esc(x.style)+' wedding</p></div></article>').join('');
    byId('listing-grid').querySelectorAll('[data-open]').forEach(el => el.addEventListener('click',() => openDetail(el.dataset.open)));
  }
  function openDetail(id) {
    const l = state.listings.find(x => x.id === id);
    if (!l) { showBrowse(); return; }
    currentId = id;
    const photos = [l.photo,DEMO[1].photo,DEMO[2].photo,DEMO[4].photo];
    const opts = Array.from({length:Math.min(Number(l.seats),20)},(_,i) => '<option value="'+(i+1)+'">'+(i+1)+' '+(i===0?'guest':'guests')+'</option>').join('');
    byId('detail-view').innerHTML = '<button type="button" class="back-link" id="detail-back">← Back to weddings</button><div class="detail-heading"><h1>'+esc(l.title)+'</h1><p>'+esc(l.location)+' · '+humanDate(l.date)+' · '+esc(l.style)+' wedding</p></div><div class="photo-grid">'+photo(photos[0],'Wedding atmosphere','main-photo')+photo(photos[1],'Illustrative wedding photography')+photo(photos[2],'Illustrative wedding photography')+photo(photos[3],'Illustrative wedding photography','last-photo')+'</div><div class="detail-columns"><div class="detail-main"><section><h2>Celebrate with the couple</h2><p>'+esc(l.description)+'</p><p>Introduce yourself in your invitation request. The couple makes the final decision on who will attend.</p><div class="detail-facts"><span>'+esc(l.style)+' celebration</span><span>'+esc(l.seats)+' available seats</span></div></section><section><h2>What to expect</h2><p>This sample itinerary is for demonstration. Confirm details directly with the host before making arrangements.</p><div class="itinerary"><strong>4:00 PM</strong><span>Arrival and welcome</span><strong>5:00 PM</strong><span>Ceremony and celebration</span><strong>6:30 PM</strong><span>Dinner and toasts</span><strong>8:00 PM</strong><span>Music and dancing</span></div></section><section><h2>Good to know</h2><p><strong>Dress code:</strong> To be confirmed by the couple.</p><p><strong>Food and drink:</strong> Ask your host about the menu and allergies.</p><p><strong>Location:</strong> '+esc(l.location)+'. An exact venue would be provided privately by the host.</p></section></div><aside class="booking-card"><div class="price">'+money(l.price)+' <small>per guest</small></div><p class="date">'+humanDate(l.date)+'</p><label>Guests<select id="detail-seats" aria-label="Number of seats requested">'+opts+'</select></label><div class="booking-row"><span>Seat subtotal</span><strong id="detail-total">'+money(l.price)+'</strong></div><p class="availability">'+esc(l.seats)+' seats currently available</p><button class="primary-button" id="detail-request" type="button"'+(Number(l.seats)<1?' disabled':'')+'>Request invitation</button><p class="booking-note">Couple approval required. No payment taken in this demo.</p></aside></div>';
    byId('detail-back').addEventListener('click',showBrowse);
    byId('detail-seats').addEventListener('change',e => { byId('detail-total').textContent = money(l.price * Number(e.target.value)); });
    byId('detail-request').addEventListener('click',() => openRequest(id));
    view('detail');
  }
  function openRequest(id) {
    const l = state.listings.find(x => x.id === id);
    if (!l || l.delisted || l.seats <= 0) { notify('This celebration has no seats available.'); return; }
    requestId = id;
    byId('request-form').reset();
    byId('request-heading').textContent = 'Request an invitation';
    byId('request-subtitle').textContent = l.title+' · '+humanDate(l.date);
    byId('request-seats').innerHTML = Array.from({length:Math.min(l.seats,20)},(_,i) => '<option value="'+(i+1)+'">'+(i+1)+' '+(i===0?'guest':'guests')+'</option>').join('');
    byId('request-seats').value = byId('detail-seats')?.value || '1';
    updateRequestTotal();
    byId('request-dialog').showModal();
  }
  function updateRequestTotal() {
    const l = state.listings.find(x => x.id === requestId);
    if (!l) return;
    byId('request-total').textContent = 'Proposed seat subtotal: '+money(l.price * Number(byId('request-seats').value||1));
  }
  function submitRequest(event) {
    event.preventDefault();
    const l = state.listings.find(x => x.id === requestId);
    if (!l || l.delisted) return;
    const form = new FormData(event.target);
    const seats = Number(form.get('seats'));
    if (!Number.isInteger(seats) || seats < 1 || seats > l.seats) { notify('Not enough seats are available. Please choose fewer guests.'); return; }
    state.requests.push({id:'request-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),listingId:l.id,name:String(form.get('name')).trim(),email:String(form.get('email')).trim(),intro:String(form.get('intro')).trim(),seats,status:'Pending'});
    persist();
    byId('request-dialog').close();
    notify('Request sent in this demo. Open Host dashboard to review it.');
  }
  function submitHost(event) {
    event.preventDefault();
    const form = new FormData(event.target);
    const seats = Number(form.get('seats'));
    const price = Number(form.get('price'));
    const description = String(form.get('description')).trim();
    if (!Number.isInteger(seats) || seats < 1 || seats > 100 || !Number.isFinite(price) || price < 0 || price > 10000 || description.length < 20) { notify('Please enter valid wedding details and try again.'); return; }
    state.listings.unshift({id:'listing-'+Date.now(),title:String(form.get('title')).trim().slice(0,90),location:String(form.get('location')).trim().slice(0,90),date:String(form.get('date')),style:String(form.get('style')),price,seats,description,photo:safePhoto(String(form.get('photo'))) || DEMO[0].photo});
    persist();
    event.target.reset();
    byId('search-location').value = '';
    byId('search-month').value = '';
    byId('search-guests').value = '1';
    filter = 'All';
    syncFilter();
    showBrowse();
    notify('Demo listing published in this browser.');
  }
  function dashboard() {
    const root = byId('dashboard-content');
    if (!state.requests.length) {
      root.innerHTML = '<div class="dashboard-empty"><h2>No invitation requests yet</h2><p>Explore a sample wedding and send a request to see how approvals work.</p><button type="button" class="outline-button" id="dashboard-explore">Explore weddings</button></div>';
      byId('dashboard-explore').addEventListener('click',showBrowse);
    } else {
      root.innerHTML = state.requests.map(r => {
        const l = state.listings.find(x => x.id === r.listingId);
        return '<article class="request-item"><div class="request-top"><h3>'+esc(r.name)+' <span class="status '+esc(r.status)+'">'+esc(r.status)+'</span></h3><strong>'+esc(r.seats)+' '+(r.seats===1?'seat':'seats')+'</strong></div><p><strong>'+esc(l?.title||'Unknown wedding')+'</strong> · '+esc(r.email)+'</p><p>'+esc(r.intro)+'</p>'+(r.status==='Pending'?'<div class="request-actions"><button class="primary-button" type="button" data-decision="accept" data-request="'+esc(r.id)+'">Accept request</button><button class="outline-button" type="button" data-decision="decline" data-request="'+esc(r.id)+'">Decline</button></div>':'')+'</article>';
      }).join('');
      root.querySelectorAll('[data-decision]').forEach(btn => btn.addEventListener('click',() => decide(btn.dataset.request,btn.dataset.decision)));
    }
    view('dashboard');
  }
  function decide(id, action) {
    const r = state.requests.find(x => x.id === id);
    if (!r || r.status !== 'Pending') return;
    const l = state.listings.find(x => x.id === r.listingId);
    if (action === 'accept') {
      if (!l || l.seats < r.seats) { notify('Not enough seats remain. Decline or adjust availability.'); return; }
      l.seats -= r.seats;
      r.status = 'Accepted';
    } else { r.status = 'Declined'; }
    persist();
    dashboard();
    notify(r.status+' in this demo. No email was sent.');
  }
  function syncFilter() { document.querySelectorAll('[data-filter]').forEach(btn => btn.classList.toggle('active',btn.dataset.filter === filter)); }

  let wizardStep=0;
  const wizardForm=byId('host-form');
  const wizardSteps=[...wizardForm.querySelectorAll('[data-step]')];
  const field=name=>wizardForm.elements.namedItem(name);
  function wizardValid(index){
    for(const el of wizardSteps[index].querySelectorAll('input,select,textarea')){
      if(el.required && !el.value.trim()){el.setCustomValidity('Please complete this field.');el.reportValidity();el.setCustomValidity('');return false;}
      if(!el.reportValidity())return false;
    }
    if(index===2 && field('description').value.trim().length<20){notify('Please write at least 20 characters about your wedding.');return false;}
    return true;
  }
  function renderWizard(){
    wizardSteps.forEach((el,i)=>el.hidden=i!==wizardStep);
    byId('wizard-counter').textContent='Step '+(wizardStep+1)+' of '+wizardSteps.length;
    byId('wizard-progress-fill').style.width=((wizardStep+1)/wizardSteps.length*100)+'%';
    byId('wizard-back').textContent=wizardStep===0?'Exit':'Back';
    byId('wizard-next').hidden=wizardStep===4;
    byId('wizard-publish').hidden=wizardStep!==4;
    byId('wizard-estimate').textContent=money(Number(field('seats').value)*Number(field('price').value));
    if(wizardStep===4){
      byId('wizard-review').innerHTML='<h2>'+esc(field('title').value)+'</h2><p>'+esc(field('location').value)+' · '+esc(humanDate(field('date').value))+'</p><p>'+esc(field('style').value)+' wedding</p><p>'+esc(field('description').value)+'</p><p><strong>'+esc(field('seats').value)+' seats · '+money(field('price').value)+' per guest</strong></p>';
    }
  }
  function openWizard(){view('host');renderWizard();}
  byId('wizard-next').addEventListener('click',()=>{if(wizardValid(wizardStep)){wizardStep=Math.min(4,wizardStep+1);renderWizard();window.scrollTo(0,0);}});
  byId('wizard-back').addEventListener('click',()=>{if(wizardStep===0){showBrowse();return;}wizardStep--;renderWizard();window.scrollTo(0,0);});
  wizardForm.addEventListener('input',()=>{byId('wizard-estimate').textContent=money(Number(field('seats').value)*Number(field('price').value));});
  field('photo').addEventListener('change',()=>{const img=byId('wizard-photo');const url=safePhoto(field('photo').value);img.hidden=!url;if(url)img.src=url;});
  byId('wizard-photo').addEventListener('error',()=>{byId('wizard-photo').hidden=true;notify('Photo could not load. Check the image URL.');});

  byId('logo').addEventListener('click',e => { e.preventDefault(); showBrowse(); });
  byId('nav-explore').addEventListener('click',showBrowse);
  byId('nav-host').addEventListener('click',() => openWizard());
  byId('banner-host').addEventListener('click',() => openWizard());
  byId('nav-dashboard').addEventListener('click',dashboard);
  document.querySelectorAll('[data-back]').forEach(x => x.addEventListener('click',showBrowse));
  document.querySelectorAll('[data-filter]').forEach(btn => btn.addEventListener('click',() => { filter=btn.dataset.filter; syncFilter(); renderListings(); }));
  byId('search-form').addEventListener('submit',e => { e.preventDefault(); renderListings(); byId('discover').scrollIntoView({behavior:'smooth'}); });
  byId('clear-filters').addEventListener('click',() => {
    byId('search-location').value='';byId('search-month').value='';byId('search-guests').value='1';filter='All';syncFilter();renderListings();
  });
  byId('request-form').addEventListener('submit',submitRequest);
  byId('request-seats').addEventListener('change',updateRequestTotal);
  document.querySelector('[data-close-dialog]').addEventListener('click',()=>byId('request-dialog').close());
  byId('host-form').addEventListener('submit',e=>{e.preventDefault();if(wizardStep!==4)return;for(let i=0;i<4;i++){wizardStep=i;renderWizard();if(!wizardValid(i))return;}wizardStep=4;renderWizard();submitHost(e);if(byId('host-view').hidden){wizardStep=0;byId('wizard-photo').hidden=true;renderWizard();}});

  let adminId=null;
  function renderAdmin(){
    const q=byId('admin-search').value.toLowerCase();
    byId('admin-list').innerHTML=state.listings.filter(x=>(x.title+' '+x.location).toLowerCase().includes(q)).map(x=>'<article class="admin-row"><div><strong>'+esc(x.title)+'</strong><p>'+esc(x.location)+' · '+money(x.price)+' · '+esc(x.seats)+' seats · '+(x.delisted?'Delisted':'Published')+'</p></div><div class="admin-actions"><button class="outline-button" data-admin="edit" data-id="'+esc(x.id)+'">Edit</button><button class="outline-button" data-admin="toggle" data-id="'+esc(x.id)+'">'+(x.delisted?'Relist':'Delist')+'</button><button class="outline-button" data-admin="delete" data-id="'+esc(x.id)+'">Delete</button></div></article>').join('')||'<p>No matching listings.</p>';
  }
  function editAdmin(id){
    adminId=id;const x=state.listings.find(y=>y.id===id);const f=byId('admin-form');f.reset();
    byId('admin-heading').textContent=x?'Edit wedding':'Add wedding';
    for(const k of ['title','location','date','style','description','price','seats','photo'])if(x)f.elements.namedItem(k).value=x[k]??'';
    byId('admin-dialog').showModal();
  }
  byId('nav-admin').addEventListener('click',()=>{view('admin');renderAdmin();});
  byId('admin-search').addEventListener('input',renderAdmin);
  byId('admin-add').addEventListener('click',()=>editAdmin(null));
  byId('admin-cancel').addEventListener('click',()=>byId('admin-dialog').close());
  byId('admin-list').addEventListener('click',e=>{
    const b=e.target.closest('[data-admin]');if(!b)return;const x=state.listings.find(y=>y.id===b.dataset.id);if(!x)return;
    if(b.dataset.admin==='edit'){editAdmin(x.id);return;}
    if(b.dataset.admin==='toggle')x.delisted=!x.delisted;
    if(b.dataset.admin==='delete'){if(!confirm('Delete this demo listing and its associated requests?'))return;state.listings=state.listings.filter(y=>y.id!==x.id);state.requests=state.requests.filter(y=>y.listingId!==x.id);}
    persist();renderAdmin();
  });
  byId('admin-form').addEventListener('submit',e=>{
    e.preventDefault();const f=new FormData(e.target);const x=state.listings.find(y=>y.id===adminId);
    const data=Object.fromEntries(f.entries());data.price=Number(data.price);data.seats=Number(data.seats);data.photo=safePhoto(data.photo)||DEMO[0].photo;
    if(!data.title.trim()||!data.location.trim()||data.description.trim().length<20)return;
    if(x)Object.assign(x,data);else state.listings.unshift({...data,id:'admin-'+Date.now()});
    persist();byId('admin-dialog').close();renderAdmin();notify('Demo listing saved.');
  });
  persist();

  let accountPhoto='';
  let photoVersion=0;
  function accountTab(tab){
    ['profile','activity','settings'].forEach(k=>byId('account-'+k).hidden=k!==tab);
    document.querySelectorAll('[data-account-tab]').forEach(b=>{b.classList.toggle('selected',b.dataset.accountTab===tab);b.setAttribute('aria-pressed',String(b.dataset.accountTab===tab));});
  }
  function loadProfile(){
    const p=state.profile||{};const f=byId('profile-form');
    for(const k of ['firstName','lastName','email','location','bio'])f.elements.namedItem(k).value=p[k]||'';
    accountPhoto=p.photo||'';byId('profile-avatar').src=accountPhoto||'./bird.svg';byId('profile-photo').value='';
  }
  document.querySelectorAll('[data-account-tab]').forEach(b=>b.addEventListener('click',()=>accountTab(b.dataset.accountTab)));
  byId('nav-dashboard').addEventListener('click',()=>{loadProfile();accountTab('profile');});
  byId('account-attend').addEventListener('click',showBrowse);
  byId('account-host').addEventListener('click',openWizard);
  byId('profile-photo').addEventListener('change',async e=>{
    const file=e.target.files[0];const version=++photoVersion;if(!file)return;
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10000000){notify('Choose a JPEG, PNG or WebP under 10 MB.');return;}
    try{const bitmap=await createImageBitmap(file);const c=document.createElement('canvas');const scale=Math.min(1,512/Math.max(bitmap.width,bitmap.height));c.width=Math.max(1,Math.round(bitmap.width*scale));c.height=Math.max(1,Math.round(bitmap.height*scale));c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);bitmap.close();if(version!==photoVersion)return;accountPhoto=c.toDataURL('image/webp',.85);byId('profile-avatar').src=accountPhoto;}catch(_){notify('Unable to read this image.');}
  });
  byId('remove-photo').addEventListener('click',()=>{photoVersion++;accountPhoto='';byId('profile-avatar').src='./bird.svg';byId('profile-photo').value='';});
  byId('profile-form').addEventListener('submit',e=>{e.preventDefault();state.profile={...Object.fromEntries(new FormData(e.target)),photo:accountPhoto};try{localStorage.setItem(KEY,JSON.stringify(state));notify('Profile saved in this browser.');}catch(_){notify('Profile could not be saved. Browser storage may be full.');}});
  byId('delete-account').addEventListener('click',()=>{if(!confirm('Delete your local demo profile and reset all local listings and requests? This cannot be undone.'))return;photoVersion++;try{localStorage.removeItem(KEY);}catch(_){notify('Unable to clear browser storage.');return;}state={listings:DEMO.map(x=>({...x})),requests:[],seed14:true};loadProfile();showBrowse();notify('Local demo account and activity cleared.');});
  renderListings();
})();