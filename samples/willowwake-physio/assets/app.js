const room=`<svg viewBox="0 0 520 440" role="img" aria-label="A sunny treatment room overlooking the harbour">
<path fill="#fff2d8" d="M65 390V195a195 195 0 0 1 390 0v195Z"/>
<path fill="#9bd5d6" d="M89 354V195a171 171 0 0 1 342 0v159Z"/>
<circle cx="301" cy="129" r="51" fill="#ffbc72"/>
<path fill="#559999" d="M89 217Q175 141 255 213T431 187V354H89Z"/>
<path fill="#25768b" d="M89 258Q160 215 257 243T431 213V354H89Z"/>
<path d="M90 179H430M241 23V330" fill="none" stroke="#fff2d8" stroke-width="10"/>
<path fill="#fff" d="M354 216h44l-42-64ZM350 175l-24 41h24Z"/>
<path fill="#e0b386" d="M0 353h520v87H0Z"/>
<path stroke="#915438" stroke-width="14" d="m108 312 27 106m212-105-19 105M120 376h212"/>
<rect x="44" y="290" width="356" height="49" rx="23" fill="#0e5064"/>
<rect x="44" y="282" width="356" height="39" rx="20" fill="#32929a"/>
<rect x="79" y="255" width="107" height="27" rx="13" fill="#fff"/>
<path d="M274 282h79v90h-79z" fill="#fa976b"/><path d="M274 348h79m-79 9h79" stroke="#fff2d8" stroke-width="4"/>
<g fill="#256150"><ellipse cx="439" cy="253" rx="17" ry="66" transform="rotate(-28 439 253)"/><ellipse cx="474" cy="266" rx="18" ry="62" transform="rotate(25 474 266)"/></g><path fill="#c36c45" d="M417 301h82l-16 97h-50Z"/></svg>`
function home(){
 main.innerHTML=`<div class="hero"><article>Willowwake Quay, Toronto<h1>Physiotherapy by the waterfront.</h1><p>Start with a one-hour assessment. We’ll talk through your injury, check how you move and plan your next steps.</p><a class="btn" href="book.html" data-testid="book-visit">Book an assessment</a></article><div class="clinic" role="img" aria-label="Treatment room with a blue therapy bed and exercise bands"></div></div>
 <div class="hours"><div><b>Hours</b><br>Daily 8 am – 6 pm</div><div><b>Visit</b><br>28 Willowwake Quay, Suite 4</div><div><b>Call</b><br>416-555-0148</div></div>
 <section class="fees"><h2>Services & fees</h2><div>${services.map(([name,min,cost,,desc])=>`<div class="fee"><b>${name}</b><span>${desc}</span><span>${min} min</span><strong>CAD ${cost}</strong></div>`).join('')}<a href="services.html">Explore services</a></div></section>
 <section><div class="box map"><svg role="img" viewBox="0 0 180 125"><rect width="180" height="125" rx="16" fill="#b8d8bd"/><path fill="#82c7d5" d="M0 100Q55 60 180 94V125H0Z"/><path d="M21 0l50 90M0 75l180-58M110 0l32 90" stroke="white" stroke-width="10"/><path fill="#074f5e" d="M100 77q-42-51 0-55 42 4 0 55"/><circle cx="100" cy="42" r="8" fill="white"/></svg><h2>Find us</h2><p>28 Willowwake Quay<br>Toronto, ON</p><small id="location">East entrance · Suite 4</small></div></section>
 <h2>Meet your care team</h2><div class="tri people">${staff.map(([n,focus,col],i)=>`<article class="box"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#f8e2bd"/><path d="M10 80q40-45 80 0Q50 120 10 80" fill="${col}"/><circle cx="50" cy="39" r="24" fill="#392b30"/><ellipse cx="50" cy="46" rx="19" ry="22" fill="${['#edab82','#ad6f4d','#cb8152'][i]}"/><path d="M29 44q0-30 22-25t20 23L49 29Z" fill="#392b30"/><path stroke="#38262a" stroke-width="3" d="M42 43v4m16-4v4M44 54q6 6 12 0" fill="none"/></svg><h3>${n}</h3><p>${focus}</p><a href="book.html?therapist=${i}">Book a visit</a></article>`).join('')}</div>`
}
function serviceList(){
 main.innerHTML=openPage('Services & fees','Choose a first assessment if you are new to the clinic.')+'<div class="tabs" id="tabs"></div><div id="services" class="split"></div>'
 function list(k){const group=t=>services.filter(x=>t==='All'||x[3]===t)
 tabs(['All','In clinic','Online','Massage'].map(t=>[t,t+' ('+group(t).length+')']),k,list)
 $('#services').innerHTML=group(k).map(s=>`<article class="box"><small>${s[3]}</small><h2>${s[0]}</h2><p>${s[4]}</p><div class="between"><b>${s[1]} min · $${s[2]}</b><a class="btn" href="book.html?service=${services.indexOf(s)}" aria-label="Book ${s[0]}">Book →</a></div></article>`).join('')||empty('No matching services.')}
 list('All')
}
const when=v=>new Date(v.date+'T'+v.time)
function slots(who,date,strict=false){
 return Array.from({length:10},(_,j)=>String(j+8).padStart(2,'0')+':00').filter(t=>date>=day()&&(!strict||when({date,time:t})>new Date())&&!db.visits.some(v=>!v.cancel&&v.who===who&&v.date===date&&Math.abs(when(v)-when({date,time:t}))<3600000))
}
function book(){
 const param=k=>Number(new URLSearchParams(location.search).get(k))
 let s=services[param('service')]?param('service'):0,w=staff[param('therapist')]?param('therapist'):0,d=day(),month=d.slice(0,7),time='',step=0,info={},id=uid()
 function paint(){
 main.innerHTML=`<div id="booking"><h1 tabindex="-1">Book a visit</h1><div class="steps">${['Service','Time','Details','Review'].map((a,i)=>`<span ${step===i?'aria-current="step"':''}>${i+1}. ${a}</span>`).join('')}</div><form novalidate class="box"><div id="inside"></div><div class="between space"><button type="button" id="back" class="soft" ${step?'':'hidden'}>Back</button><button data-testid="${step===3?'confirm-booking':'next-step'}">${step===3?'Confirm booking':'Next →'}</button></div></form></div>`
 const body=$('#inside')
 if(!step)body.innerHTML='<h2>What brings you in?</h2>'+services.map(([n,d,p],i)=>`<label class="choice"><input type="radio" data-testid="choose-service-${i}" name="service" value="${i}" ${i===s?'checked':''}>${n} · ${d} min · $${p}</label>`).join('')
 if(step===1){
 body.innerHTML=select('who','Therapist',staff.map(([n],i)=>[i,n]),w)+'<div id="cal"></div><div id="slots" tabindex="-1" aria-live="polite"></div>'
 $('#who').onchange=()=>{w=+val('who');time='';calendar()}
 function calendar(){
 const start=new Date(month+'-01T12:00'),days=new Date(start.getFullYear(),start.getMonth()+1,0).getDate()
 $('#cal').innerHTML=`<div class="between space"><button class="soft" type="button" aria-label="Previous month" id="prev" ${month===day().slice(0,7)?'disabled':''}>‹</button><b>${start.toLocaleDateString('en-CA',{month:'long',year:'numeric'})}</b><button class="soft" type="button" id="later" aria-label="Next month">›</button></div><div class="calendar">${['Su','Mo','Tu','We','Th','Fr','Sa'].map(n=>'<b>'+n+'</b>').join('')}${'<span></span>'.repeat(start.getDay())}${Array.from({length:days},(_,j)=>{let k=day(j,start);return `<button type="button" class="${k===d?'':'soft'}" data-date="${k}" aria-pressed="${k===d}" aria-label="${date(k)}" ${k<day()?'disabled':''}>${j+1}</button>`}).join('')}</div>`
 for(let n of ['prev','later'])$('#'+n).onclick=()=>{start.setMonth(start.getMonth()+(n==='prev'?-1:1));month=day(0,start).slice(0,7);d=day(0,start)<day()?day():day(0,start);time='';calendar();$('#later').focus()}
 all('[data-date]').forEach(b=>b.onclick=()=>{d=b.dataset.date;time='';calendar();$('.calendar [aria-pressed=true]').focus()})
 const opts=slots(w,d)
 $('#slots').innerHTML=`<h3 class="space">${date(d)} · Local time</h3><div class="row">${opts.map(t=>`<button type="button" class="${time===t?'':'soft'}" aria-pressed="${time===t}" data-testid="slot-${t.replace(":","-")}" data-time="${t}">${t}</button>`).join('')||empty('No openings. Choose another date.')}</div>`
 all('[data-time]').forEach(b=>b.onclick=()=>{time=b.dataset.time;calendar();$('[data-time][aria-pressed=true]').focus()})
 }calendar()
 }
 if(step===2)body.innerHTML='<h2>Your details</h2><p>Use fictional information. Appointment details are stored locally.</p>'+field('name','Full name','text',info.name,'required data-testid="patient-name"')+field('email','Email','email',info.email,'required')+field('phone','Phone','tel',info.phone,'required placeholder="416-555-0145"')+field('dob','Date of birth','date',info.dob,'required max="'+day(-1)+'"')+`<label for="notes">Notes (optional)</label><textarea id="notes">${esc(info.notes)}</textarea><label class="space"><input type="checkbox" required id="consent" ${info.consent?'checked':''}>I agree to the 24-hour cancellation policy. Late cancellations cost $35.</label>`
 if(step===3)body.innerHTML=`<h2>Review your visit</h2><p>${services[s][0]} · ${services[s][1]} minutes · $${services[s][2]}</p><p>${staff[w][0]}<br>${date(d)} at ${time}</p><p>${[info.name,info.email,info.phone,date(info.dob),info.notes].map(esc).join('<br>')}</p><p>Cancel at least 24 hours ahead to avoid a $35 fee.</p>`
 function capture(){if(step===0)s=+$('input:checked').value;if(step===2)info={name:val('name'),email:val('email'),phone:val('phone'),dob:val('dob'),notes:$('#notes').value,consent:$('#consent').checked}}
 $('#back').onclick=()=>{capture();step--;paint()}
 $('form').onsubmit=e=>{e.preventDefault();capture();valid()
 if(step===1&&(!time||!slots(w,d).includes(time)))problem('slots','Choose an available time.')
 if(step===2&&!/^1?\d{10}$/.test(info.phone.replace(/[ ()+.-]/g,'')))problem('phone','Enter a ten-digit Canadian phone number.')
 if(!check())return
 if(step<3){step++;paint();return}
 if(!online())return
 modal('Confirm this visit?',`<p>${staff[w][0]} · ${date(d)} at ${time}<br>${services[s][0]} · $${services[s][2]}</p>`,'Confirm visit',()=>commit(data=>{if(!data.visits.some(v=>v.id===id))data.visits.unshift({...info,id,service:s,who:w,date:d,time})},'Visit booked.',()=>{main.innerHTML=`<section class="box"><h1>Visit booked</h1><p>${date(d)} at ${time} with ${staff[w][0]}.</p><a href="appointments.html">My appointments</a></section>`;main.focus()}),'book-visit-final')
 }
 if(step||document.activeElement===document.body&&location.hash)$('#booking h1').focus()
 }paint()
}
function appointments(){
 let tab='Upcoming'
 main.innerHTML='<div class="between"><h1>Appointments</h1><a class="btn" href="book.html">Book a visit</a></div><div id="tabs" class="tabs"></div><div id="visits" aria-live="polite"></div>'
 function list(k){
 tab=k;const group=t=>db.visits.filter(v=>(!v.cancel&&when(v)>new Date())===(t==='Upcoming')).sort((a,b)=>(when(a)-when(b))*(t==='Upcoming'?1:-1))
 tabs(['Upcoming','Past'].map(t=>[t,t+' ('+group(t).length+')']),tab,list)
 $('#visits').innerHTML=group(tab).map(v=>`<article class="box space"><div class="between"><h2>${services[v.service][0]}</h2><span class="chip">${v.cancel?'Cancelled · fee '+money(v.fee):tab}</span></div><p>${staff[v.who][0]} · ${date(v.date)} at ${v.time} · $${services[v.service][2]}</p>${tab==='Upcoming'?`<div class="row"><button data-change="${v.id}">Reschedule</button><button class="danger" data-testid="cancel-appointment" data-cancel="${v.id}">Cancel appointment</button></div>`:''}</article>`).join('')||empty('No appointments in this view.')
 all('[data-cancel]').forEach(b=>b.onclick=()=>{const v=db.visits.find(x=>x.id===b.dataset.cancel),fee=when(v)-Date.now()<86400000?3500:0
 modal('Cancel appointment?',`<p>${date(v.date)} at ${v.time}. Cancellations within 24 hours incur a $35 fee.</p><p>Fee for this visit: <b>${money(fee)}</b></p>`,'Cancel appointment',()=>commit(d=>Object.assign(d.visits.find(x=>x.id===v.id),{cancel:true,fee}),'Appointment cancelled.',()=>list(tab)),'confirm-cancellation',true)})
 all('[data-change]').forEach(b=>b.onclick=()=>{const v=db.visits.find(x=>x.id===b.dataset.change)
 modal('Reschedule visit',field('newday','New date','date',day(1),'required min="'+day()+'"')+'<div id="options"></div>','Save new time',()=>{if(!slots(v.who,val('newday'),true).includes(val('slot')))return problem('slot','Choose another time.');commit(d=>Object.assign(d.visits.find(x=>x.id===v.id),{date:val('newday'),time:val('slot')}),'Visit rescheduled.',()=>list(tab))},'save-reschedule')
 function update(){let a=slots(v.who,val('newday'),true);$('#options').innerHTML=select('slot','Available times',a.length?a:[['','No openings on this date']]);$('#slot').required=true}
 $('#newday').onchange=update;update()})
 }list(tab)
}
function render(){({index:home,services:serviceList,book,appointments,forms:()=>uploadPage(true)})[page]()}
start()
