'use strict';
const $=id=>document.getElementById(id), money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100);
let b;
function start(price,seats,fee){b={gross:Math.round(price*100)*seats,fee,stage:'Unverified',guest:false,host:false,held:0,cash:0,payable:0,revenue:0,review:null,journal:[]};render();}
function post(label,lines){if(lines.reduce((n,l)=>n+l[1]-l[2],0)!==0)throw Error('Unbalanced journal');b.journal.push({label,lines});}
function action(label,fn){const x=document.createElement('button');x.className='primary-button';x.textContent=label;x.onclick=()=>{fn();render();};$('actions').append(x);}
function render(){
$('status').textContent=b.stage;$('balances').textContent='Booking: '+money(b.gross)+' | Cash: '+money(b.cash)+' | Booking liability: '+money(b.held)+' | Host payable: '+money(b.payable)+' | Commission: '+money(b.revenue);
$('actions').replaceChildren();
if(b.stage==='Unverified'){if(!b.guest)action('Simulate guest verification',()=>{b.guest=true;if(b.host)b.stage='Verified';});if(!b.host)action('Simulate host verification',()=>{b.host=true;if(b.guest)b.stage='Verified';});}
if(b.stage==='Verified')action('Request invitation',()=>b.stage='Requested');
if(b.stage==='Requested'){action('Host approves',()=>b.stage='Approved');action('Host declines',()=>b.stage='Declined');}
if(b.stage==='Approved')action('Simulate guest payment',()=>{b.cash=b.held=b.gross;post('Collect booking funds',[['Cash',b.gross,0],['Booking funds liability',0,b.gross]]);b.stage='Paid';});
if(b.stage==='Paid'){action('Simulate wedding completed',()=>b.stage='Completed');action('Refund cancelled wedding',refund);}
if(b.stage==='Completed'){action('Confirm attendance',()=>b.stage='Attendance confirmed');action('Open dispute',()=>b.stage='Disputed');}
if(b.stage==='Attendance confirmed'){if(b.review===null)action('Rate guest',()=>{const v=prompt('Guest rating (1–5)');if(v!==null&&/^[1-5]$/.test(v))b.review=Number(v);});action('Approve settlement',()=>{b.revenue=Math.round(b.gross*b.fee/100);b.payable=b.gross-b.revenue;b.held=0;post('Recognize commission and host payable',[['Booking funds liability',b.gross,0],['Host payable',0,b.payable],['Commission revenue',0,b.revenue]]);b.stage='Ready for payout';});action('Open dispute',()=>b.stage='Disputed');}
if(b.stage==='Disputed'){action('Resolve: confirm attendance',()=>b.stage='Attendance confirmed');action('Resolve: full refund',refund);}
if(b.stage==='Ready for payout')action('Simulate host payout',()=>{post('Pay host',[['Host payable',b.payable,0],['Cash',0,b.payable]]);b.cash-=b.payable;b.payable=0;b.stage='Settled';});
if(b.review!==null){const p=document.createElement('span');p.textContent='Guest rating: '+b.review+'/5';$('actions').append(p);}
$('journal').replaceChildren();for(const entry of b.journal){const div=document.createElement('div');div.className='request-item';const h=document.createElement('h3');h.textContent=entry.label;div.append(h);for(const [account,debit,credit] of entry.lines){const p=document.createElement('p');p.textContent=account+' | Debit '+money(debit)+' | Credit '+money(credit);div.append(p);}$('journal').append(div);}
}
function refund(){post('Refund guest',[['Booking funds liability',b.held,0],['Cash',0,b.held]]);b.cash-=b.held;b.held=0;b.stage='Refunded';}
$('setup').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);if(b&&b.held+b.payable>0&&!confirm('Discard this simulated booking?'))return;start(Number(f.get('price')),Number(f.get('seats')),Number(f.get('fee')));};start(200,1,15);