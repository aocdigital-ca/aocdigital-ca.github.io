const hour=3600000,addons={Helmet:300,Lock:200,'Child seat':600}
function art(i,big=false){
 if(i<4)return `<svg viewBox="${[10,407,805,1235][i]} 748 ${[384,385,429,350][i]} 210" role="img" aria-label="${bikes[i][1]} bike" style="overflow:hidden"><image href="assets/fleet.webp" width="1586" height="992"/></svg>`
 const [n,type,,,,c]=bikes[i],cargo=i===2,electric=i===1||i===5
 const wheel=x=>`<g transform="translate(${x} 177)"><circle r="62" fill="#fff" fill-opacity=".36" stroke="#162d26" stroke-width="11"/><circle r="54" fill="none" stroke="#fdf7de" stroke-width="3"/>${Array.from({length:12},(_,j)=>`<path d="M0 0V54" stroke="#65756b" transform="rotate(${30*j})"/>`).join('')}<circle r="8" fill="#19332a"/></g>`
 return `<svg viewBox="${big?'0 0 480 428':'0 0 480 280'}" role="img" aria-label="${n} · ${type} bike">
 <rect width="480" height="440" fill="${['#e9ddc7','#cbded6','#eee0b6','#d8dfeb','#d4e1ba','#edd9d2'][i]}"/>
 ${big?'<circle cx="342" cy="108" r="83" fill="#ff7638"/><path fill="#92ae8d" d="M0 124 55 63l105 107L252 90l146 134 82-86v290H0Z"/><path fill="#437961" d="M0 201l140-95 143 128 135-98 62 28v264H0Z"/><path fill="#b6d8cb" d="M0 239h480v190H0z"/><path fill="#eee3c5" d="M0 316l480-31v144H0Z"/>':''}
 <g transform="translate(0 ${big?113:0})"><ellipse cx="240" cy="243" rx="199" ry="9" fill="#14251a" opacity=".12"/>
 <g transform="${i===3?'translate(47 49) scale(.8)':'translate(0 0)'}">${wheel(115)+wheel(367)}
 <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M168 51 212 179M302 37l66 142" stroke="#24372c" stroke-width="8"/>
 <path d="M143 48h46M302 43l12-15h28" stroke="#382c22" stroke-width="12"/>
 <path d="M115 177l67-83 131-20-101 109-97-6m97 6-35-109m135-117" stroke="${c}" stroke-width="10"/>
 <path d="M313 71l54 106" stroke="${c}" stroke-width="10"/>
 ${electric?'<path d="M288 101l-53 55" stroke="#20312a" stroke-width="20"/>':''}
 <circle cx="212" cy="183" r="19" fill="#ebe7d4" stroke="#21372b" stroke-width="6"/><path d="M211 182l19 19h15" stroke="#283029" stroke-width="6"/>
 ${cargo?'<path d="M45 35h120l-12 57H57Z" fill="#97633f" stroke="#382d23" stroke-width="4"/><path d="M50 52h108M55 70h100" stroke="#e6ba78" stroke-width="4"/>':'<path d="M56 94h102M86 96l29 81" stroke="#264237" stroke-width="4"/>'}
 </g></g></g></svg>`
}
const end=r=>r.start+r.hours*hour
function openBike(i,start=Date.now(),finish=Date.now()+hour,except=''){return !db.rentals.some(r=>r.id!==except&&!r.ended&&r.ids.includes(i)&&r.start<finish&&end(r)>start)}
function price(r){
 const base=r.ids.reduce((s,i)=>s+(r.full?bikes[i][4]+(r.hours-8)*bikes[i][3]:r.hours*bikes[i][3])*100,0)
 const extras=r.extras.reduce((n,x)=>n+addons[x],0),net=Math.round(base*r.promo)+extras,tax=Math.round(net*.13)
 return {base,extras,save:base+extras-net,tax,total:net+tax}
}
function breakdown(r){let a=price(r);return [['Bikes',a.base],['Equipment',a.extras],['Promo',-a.save],['HST · 13%',a.tax],['Total CAD',a.total]].map(([n,v])=>`<div class="between line"><span>${n}</span><b>${money(v)}</b></div>`).join('')}
function countBag(){$('a[href="checkout.html"]').textContent='Checkout ('+db.bag.length+')'}
function plan(){return db.plan&&db.plan.start>Date.now()?db.plan:null}
function free(i){let r=plan();return r?openBike(i,r.start,r.start+r.hours*hour):openBike(i)}
function draw(group){
 $('#grid').innerHTML=group.map(i=>{
 const [n,type,size,rate,full]=bikes[i],ok=free(i),inBag=db.bag.includes(i)
 return `<article class="bike box">${art(i)}<div><div class="between"><small>${type} · Size ${size}</small><span class="chip">${ok?(plan()?'Available':'Available now'):'Unavailable'}</span></div><h3>${n}</h3><p>$${rate}/hr · $${full} full day</p>${inBag?'<a class="btn" href="checkout.html">Review booking →</a>':`<button data-bike="${i}" ${i!==5?'data-testid="add-bike-'+i+'"':''}>Add to booking</button>`}</div></article>`}).join('')||empty('No bikes match both filters. Try a different size.')
 all('[data-bike]').forEach(b=>b.onclick=()=>commit(d=>{if(!d.bag.includes(+b.dataset.bike))d.bag.push(+b.dataset.bike)},'Bike added.',()=>{draw(group);countBag()}))
}
function home(){
 main.innerHTML=`<div class="pier" role="img" aria-label="Orange rental bikes by the Toronto waterfront"></div>
 <div class="row"><h1>Rent a bike</h1>Toronto waterfront · Pickup daily 8 am – 6 pm</div>
 <form id="find" novalidate>${select('place','Pickup location',['Lanternwheel Pier'])+field('date','Rental date','date',plan()?.date||day(1),'required min="'+day()+'"')+select('start','Pickup',Array.from({length:11},(_,j)=>String(8+j).padStart(2,'0')+':00'),plan()?.time||'10:00')+select('finish','Return',[])+select('riders','Riders',[1,2,3,4,5,6],plan()?.riders||1)}<button data-testid="browse-bikes">Check availability</button></form>
 <div class="between"><h2>Our bikes</h2><a href="bikes.html">View all six</a></div><div id="grid" class="tri"></div>
 <section class="tri steps"><article><h3>Choose your ride</h3>From $6 per hour for kids and $9 for city bikes.</article><article><h3>Set a pickup time</h3>Choose one to four hours or an eight-hour day. Pickup runs from 8 a.m. to 6 p.m.</article><article><h3>Sign & ride</h3>Bring your <a href="waiver.html">signed waiver</a>. Helmets are $3 per booking.</article></section>
 `;draw([0,1,2,3])
 function times(){let h=parseInt(val('start'));$('#finish').innerHTML=[1,2,3,4,8].map(k=>`<option value="${k}">${String(k+h).padStart(2,'0')}:00</option>`).join('')}
 times();$('#finish').value=plan()?.hours||4;$('#start').onchange=times
 $('#find').onsubmit=e=>{e.preventDefault();if(!valid())return
 let date=val('date'),time=val('start'),start=+new Date(date+'T'+time),hours=+val('finish'),riders=+val('riders')
 if(!(start>Date.now()))return problem('start','Choose a future pickup.')
 commit(d=>{d.plan={date,time,start,hours,riders}},'Times selected.',()=>location.href='bikes.html')}
}
function fleet(){
 main.innerHTML=openPage('Find your ride',plan()?date(plan().date)+' · '+plan().time+' · '+plan().hours+' h · '+bikes.filter((_,i)=>free(i)).length+' available for '+plan().riders+' rider(s). Add one bike per rider.':'Availability shows the next hour. We check your full rental window at checkout.')+'<div class="filter">'+select('type','Bike type',['All','City','E-bike','Cargo','Kids'])+select('size','Frame size',['All','S','M','L'])+'</div><p id="hint">Full day = 8 hours</p><p id="found" role="status"></p><div class="tri" id="grid"></div>'
 function run(){const group=bikes.map((b,i)=>i).filter(i=>(val('type')==='All'||val('type')===bikes[i][1])&&(val('size')==='All'||val('size')===bikes[i][2]));$('#found').textContent=group.length+' bikes';draw(group)}
 $('#type').onchange=$('#size').onchange=run;run()
}
function checkout(){
 if(!db.bag.length){main.innerHTML='<h1>Checkout</h1>'+empty('Your booking is empty. <a href="bikes.html">Choose bikes</a>');return}
 const id='R-'+uid();let promo=1
 main.innerHTML=`<h1>Reserve your ride</h1><form novalidate autocomplete="off" id="payment" class="split"><div><section class="box"><h2>Pickup</h2>${field('date','Rental date','date',day(1),'required min="'+day()+'" data-testid="rental-date"')}<div class="split">${select('time','Start time',Array.from({length:11},(_,j)=>String(8+j).padStart(2,'0')+':00'))+select('hours','Duration',[[1,'1 hour'],[2,'2 hours'],[3,'3 hours'],[4,'4 hours'],[8,'Full day · 8 hours']])}</div>
 <h3 class="space">Extras · one each</h3>${Object.entries(addons).map(([k,c])=>`<label class="line"><input type="checkbox" data-testid="extra-${k.toLowerCase().replace(" ","-")}" value="${k}">${k} · ${money(c)}</label>`).join('')}</section>
 <section class="box"><h2>Order summary</h2><div id="selected"></div><div class="row space"><div><span>Promo code · Try RIDE10</span><input id="promo" data-testid="promo-code"></div><button type="button" id="apply">Apply</button></div><p role="status" id="promoResult"></p><div id="sum" aria-live="polite"></div></section></div>
 <section class="box" id="paybox"><h2>Simulated payment</h2><p>Only the sample card below works. Never use real card details. Payment data stays out of storage.</p><button type="button" id="fill" class="soft">Fill sample details</button>
 ${field('holder','Name on card','text','','required autocomplete="off"')+field('number','Demo card number','text','','inputmode="numeric" required placeholder="4242 4242 4242 4242" autocomplete="off"')+field('expiry','Expiry (MM/YY)','text','','required placeholder="12/35" autocomplete="off"')+field('cvc','CVC','password','','inputmode="numeric" required pattern="[0-9]{3}" autocomplete="off"')+field('postal','Postal code','text','','required placeholder="A1A 1A1" autocomplete="off"')}
 <button data-testid="pay-reserve">Pay and reserve</button><p class="space small">No charge will be made.</p></section></form>`
 if(plan()){$('#date').value=plan().date;$('#time').value=plan().time;$('#hours').value=plan().hours}
 const booking=()=>({id,ids:[...db.bag],start:+new Date(val('date')+'T'+val('time')),hours:+val('hours'),full:val('hours')==='8',extras:all('input:checked').map(x=>x.value),promo})
 function update(){
 $('#selected').innerHTML=db.bag.map(i=>`<div class="between line"><b>${bikes[i][0]}</b><button type="button" class="link" data-testid="remove-bike-${i}" data-remove="${i}" aria-label="Remove ${bikes[i][0]}">Remove</button></div>`).join('')
 all('[data-remove]').forEach(b=>b.onclick=()=>commit(d=>d.bag=d.bag.filter(i=>i!==+b.dataset.remove),'Bike removed.',()=>{countBag();db.bag.length?update():checkout()}))
 $('#sum').innerHTML=breakdown(booking())
 }
 $('#fill').onclick=()=>{for(let [k,v] of Object.entries({holder:'Rowan Elm',number:'4242 4242 4242 4242',expiry:'12/35',cvc:'123',postal:'A1A 1A1'}))$('#'+k).value=v;valid()}
 $('#apply').onclick=()=>{let p=$('#promo');p.removeAttribute('aria-invalid');if($('#promo-error'))$('#promo-error').textContent='';if(val('promo').toUpperCase()!=='RIDE10')return problem('promo','Unknown code. Try RIDE10.');promo*=.9;$('#promoResult').textContent='RIDE10 applied · 10% off bike hire';update()}
 $('#hours').onchange=update;all('input[type=checkbox]').forEach(x=>x.onchange=update);update()
 $('#payment').onsubmit=e=>{e.preventDefault();valid();const r=booking()
 if(r.start<=Date.now())problem('time','Choose a future pickup.')
 else if(!r.ids.every(i=>openBike(i,r.start,end(r))))problem('time','A bike is booked during this window. Change the time or date.')
 if(val('number').replaceAll(' ','')!=='4242424242424242')problem('number','Use only 4242 4242 4242 4242.')
 const ex=val('expiry');if(!/^(0[1-9]|1[012])\/\d\d$/.test(ex)||new Date(2000+Number(ex.slice(3)),Number(ex.slice(0,2)),1)<=new Date())problem('expiry','Enter a future expiry as MM/YY.')
 if(!/^[a-z]\d[a-z] ?\d[a-z]\d$/i.test(val('postal')))problem('postal','Use A1A 1A1 format.')
 if(!check()||!online())return
 modal('Confirm reservation?',`<p>${r.ids.map(i=>bikes[i][0]).join(', ')} · ${r.hours} h<br>${date(val('date'))} at ${val('time')}</p><h2>${money(price(r).total)} CAD</h2><p>Simulated payment only.</p>`,'Pay and reserve',()=>commit(d=>{if(!d.rentals.some(x=>x.id===r.id))d.rentals.unshift(r);d.plan=null;d.bag=[]},'Reservation confirmed.',()=>{countBag();main.innerHTML='<h1>Ride reserved</h1><p>Reference '+id+'. Nothing was charged.</p><a class="btn" href="rentals.html">See rentals</a>';main.focus()}),'confirm-reservation')
 }
}
function rentals(){
 let tab='Active'
 main.innerHTML='<h1>My rentals</h1><div class="tabs" id="tabs"></div><div id="list"></div><section><button id="delete" class="danger">Delete account</button></section>'
 const group=k=>db.rentals.filter(r=>(!r.ended&&end(r)>Date.now())===(k==='Active'))
 function list(k){
 tab=k;tabs(['Active','Past'].map(t=>[t,t+' ('+group(t).length+')']),k,list)
 $('#list').innerHTML=group(k).map(r=>`<section class="box"><div class="between"><b>${r.id}</b><span class="chip">${r.refund?'Refund requested':tab==='Past'?'Ended':r.start>Date.now()?'Reserved':'Riding'}</span></div><h2>${r.ids.map(i=>bikes[i][0]).join(', ')}</h2><p>${new Date(r.start).toLocaleString('en-CA')} · ${r.hours} h · ${money(price(r).total)}</p><div class="row">${tab==='Active'?`<button data-testid="extend-rental" data-extend="${r.id}">Extend rental +1 hour</button><button class="soft" data-end="${r.id}">End rental</button>`:''}${!r.refund?`<button class="link" data-testid="request-refund" data-refund="${r.id}">Request refund</button>`:''}</div></section>`).join('')||empty('No rentals in this view.')
 for(let action of ['extend','end','refund'])all('[data-'+action+']').forEach(b=>b.onclick=()=>{
 let r=db.rentals.find(x=>x.id===b.dataset[action]),next={...r,hours:r.hours+1}
 const save=(changes,msg)=>commit(d=>Object.assign(d.rentals.find(x=>x.id===r.id),changes),msg,()=>list(tab))
 if(action==='extend'){
 if(!r.ids.every(i=>openBike(i,end(r),end(next),r.id)))return modal('Extension unavailable','<p>The next hour is already reserved.</p>')
 modal('Extend by one hour?',`<p>New total including HST: ${money(price(next).total)}.</p>`,'Extend rental',()=>save({hours:next.hours},'Rental extended.'),'confirm-extension')
 }else if(action==='end')modal('End this rental?','<p>This closes '+r.id+' and returns the bikes to the fleet.</p>','End rental',()=>save({ended:true},'Rental ended.'),'confirm-end',true)
 else modal('Request a refund?',field('reason','Reason for refund','text','','required maxlength="300"'),'Request refund',()=>save({refund:val('reason')},'Refund requested.'),'confirm-refund',true)
 })
 }
 list(tab)
 $('#delete').onclick=()=>modal('Delete account?','<p>All bookings, rental history and waiver details will be erased from this browser.</p>','Delete account',()=>commit(d=>{d.deleted=true;d.rentals=[];d.plan=null;d.bag=[];d.files=[]},'Account deleted.'),'',true)
}
function render(){countBag();if(db.deleted){main.innerHTML=empty('Account deleted. Reset demo data to restore the sample.');return}
 ;({index:home,bikes:fleet,checkout,rentals,waiver:()=>uploadPage(false)})[page]()}
start()
