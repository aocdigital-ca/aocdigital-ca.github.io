'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),main=$('main'),dlg=$('dialog'),{page,app}=document.body.dataset,key=app+':data-v1';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD'}).format(n/100);
function day(delta=0,from=new Date()){let t=new Date(from);t.setDate(t.getDate()+delta);return [t.getFullYear(),t.getMonth()+1,t.getDate()].map(x=>String(x).padStart(2,'0')).join('-')}
const date=x=>new Date(x+'T12:00').toLocaleDateString('en-CA',{month:'short',day:'numeric',year:'numeric'});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8)
const field=(id,title,type='text',value='',attrs='')=>`<div class="field"><label for="${id}">${title}</label><input id="${id}" type="${type}" value="${esc(value)}" ${attrs}></div>`
const select=(id,title,items,val='')=>`<div class="field"><label for="${id}">${title}</label><select id="${id}">${items.map(it=>{let [v,t]=Array.isArray(it)?it:[it,it];return `<option value="${esc(v)}" ${String(val)===String(v)?'selected':''}>${esc(t)}</option>`}).join('')}</select></div>`
const val=id=>$('#'+id).value.trim(),empty=s=>'<div class="empty">'+s+'</div>';
let db,busy=false,toastTimer,snapshot;
function toast(msg){clearTimeout(toastTimer);$('#toast').textContent=msg;toastTimer=setTimeout(()=>$('#toast').textContent='',3800)}
function fail(msg){const box=dlg.open?$('#dialog-error'):$('#failure');box.textContent=msg;box.scrollIntoView({block:'nearest'})}
function problem(el,msg){
 if(typeof el==='string')el=$('#'+el)
 let err=document.getElementById(el.id+'-error')
 if(!err){err=document.createElement('span');err.id=el.id+'-error';err.className='err';err.setAttribute('role','alert');el.after(err)}
 err.textContent=msg;el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby',err.id)
}
function valid(area=main){
 area.querySelectorAll('.err').forEach(e=>e.textContent='')
 let bad=false
 for(let x of area.querySelectorAll('input,select,textarea')){
 x.removeAttribute('aria-invalid');x.removeAttribute('aria-describedby')
 if(!x.validity.valid||(x.required&&!x.value.trim())){problem(x,x.validationMessage||'Enter a value.');bad=true}
 }
 return !bad
}
function check(area=main){let x=area.querySelector('[aria-invalid=true]');if(x)x.focus();return !x}
function modal(title,html,go,fn,id='',critical=false){
 dlg.innerHTML=`<h2 id="question">${esc(title)}</h2><form novalidate>${html}<p role="alert" class="err" id="dialog-error"></p><div class="row"><button type="button" class="soft" autofocus>No, go back</button>${go?`<button type="submit" ${id?'data-testid="'+id+'"':''} class="${critical?'danger':''}">${go}</button>`:''}</div></form>`
 dlg.querySelector('button').onclick=()=>dlg.close()
 dlg.onsubmit=e=>{e.preventDefault();if(!busy&&go){valid(dlg);if(check(dlg))fn()}}
 dlg.showModal()
}
function online(){if(navigator.onLine)return true;fail('You are offline. Nothing was saved. Reconnect and retry with the same details.');return false}
async function commit(change,msg,done=render){
 if(busy||!online())return
 busy=true;const root=dlg.open?dlg:main,buttons=all('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled)')
 buttons.forEach(b=>b.disabled=true);root.setAttribute('aria-busy','true');let label=document.createElement('p');label.role='status';label.textContent='Saving…';root.prepend(label)
 let ok=false
 try{
 await new Promise(r=>setTimeout(r,290))
 if(!online())return
 if(localStorage.getItem(key)!==snapshot){fail('Your data changed in another tab. Reload before continuing.');return}
 let next=structuredClone(db);change(next)
 const json=JSON.stringify(next);localStorage.setItem(key,json);snapshot=json;db=next;ok=true
 }catch(e){fail('Could not save. Check available browser storage and retry.')}
 finally{buttons.forEach(b=>b.disabled=false);busy=false;label.remove();root.removeAttribute('aria-busy')}
 if(ok){if(dlg.open && !dlg.querySelector('button:focus'))dlg.querySelector('button')?.focus();$('#failure').textContent='';if(dlg.open)dlg.close();done();if(document.activeElement===document.body)main.focus({preventScroll:true});toast(msg)}
}
function download(filename,data,type){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function tabs(names,active,fn){
 $('#tabs').innerHTML=names.map(([k,n])=>`<button aria-pressed="${active===k}" data-testid="filter-${k.toLowerCase().replaceAll(" ","-")}" data-tab="${k}">${n}</button>`).join('')
 all('[data-tab]').forEach(b=>b.onclick=()=>{fn(b.dataset.tab);$('#tabs [aria-pressed=true]')?.focus()})
}
const openPage=(heading,desc)=>`<h1>${heading}</h1><p>${desc}</p>`
function uploadPage(clinic){
 const title=clinic?'Pre-visit forms':'Rental waiver',pdf=clinic?'willowwake-intake.pdf':'pedal-waiver.pdf',max=clinic?5:4,types=clinic?'PDF':'PDF or JPG'
 main.innerHTML=openPage(title,clinic?'Complete your intake before your first appointment. Use fictional details only.':'Each rider needs a signed waiver before pickup. Use fictional details only.')+`<div class="split"><section class="box"><h2>1. Get the form</h2><a data-testid="download-form" href="assets/${pdf}" download>Download ${title} (PDF)</a><h2 class="space">2. Submit a copy</h2><p>Use a sample file. Only the file name, size and date stay in this browser.</p>
 <label for="upload">Completed form · ${types} · up to ${max} MB</label><input type="file" id="upload" data-testid="upload-document" accept="${clinic?'.pdf':'.pdf,.jpg,.jpeg'}">
 <button class="space" id="submitFile" data-testid="submit-document">${clinic?'Upload form':'Submit waiver'}</button></section>
 <section class="box"><h2>${clinic?'Uploaded forms':db.files.length?'Waiver received':'Waiver pending'}</h2>${db.files.length?db.files.map((f,i)=>`<div class="line"><b>${esc(f.name)}</b><br>${date(f.date)} · ${Math.ceil(f.size/1024)} KB<br><button class="link" data-file="${i}" aria-label="Remove ${esc(f.name)}">Remove</button></div>`).join(''):empty('No files submitted yet.')}</section></div>`
 all('[data-file]').forEach(b=>b.onclick=()=>modal('Remove this file?',`<p>${esc(db.files[b.dataset.file].name)}</p>`,'Remove',()=>commit(d=>d.files.splice(+b.dataset.file,1),'File removed.'),'remove-document',true))
 $('#submitFile').onclick=async e=>{
 let btn=e.currentTarget,input=$('#upload'),f=input.files[0];valid()
 const reject=m=>{problem(input,m);input.focus()}
 if(!f)return reject('Choose a file first.')
 if(!f.size)return reject('This file is empty.')
 if(f.size>max*1048576)return reject('File exceeds '+max+' MB.')
 btn.disabled=true;btn.textContent='Checking…';input.disabled=true
 try{
 if(/\.pdf$/i.test(f.name)){
 let txt=new TextDecoder('latin1').decode(await f.arrayBuffer())
 const x=txt.match(/startxref\s+(\d+)\s+%%EOF\s*$/)
 if(!/^%PDF-\d\.\d/.test(txt)||!x||!/(?:^|\s)\d+\s+\d+\s+obj\b/.test(txt)||!txt.includes('endobj')||!(/^(xref|\d+\s+\d+\s+obj)/.test(txt.slice(+x[1])))||!(/\/Root\b/.test(txt)))throw Error()
 }else if(!clinic&&/\.jpe?g$/i.test(f.name)){
 const sig=new Uint8Array(await f.slice(0,2).arrayBuffer());if(sig[0]!==255||sig[1]!==216)throw Error()
 const img=await createImageBitmap(f);img.close()
 }else return reject('Choose a '+types+' file.')
 }catch{return reject('This file appears damaged. Export a fresh '+types+' and retry.')}
 finally{btn.disabled=false;input.disabled=false;btn.textContent=clinic?'Upload form':'Submit waiver'}
 commit(d=>{if(!clinic)d.files=[];d.files.push({name:f.name,size:f.size,date:day()})},'File received.')
 }
}
function start(){
 const identifiers={issue:'issue-date',due:'due-date',client:'invoice-client',discount:'invoice-discount',sort:'sort-invoices',logo:'business-logo',email:'contact-email',name:'full-name',who:'therapist',consent:'booking-consent',phone:'mobile-number',hours:'rental-duration',time:'pickup-time',type:'bike-type',size:'frame-size',apply:'apply-promo',number:'demo-card-number',expiry:'expiry-date',reason:'refund-reason',newday:'reschedule-date',slot:'reschedule-slot',phrase:'delete-phrase',remind:'send-reminder',paid:'mark-paid',back:'previous-step',later:'next-month',prev:'previous-month'}
 const identify=()=>{for(const x of all('input,select,button'))if(identifiers[x.id]&&!x.dataset.testid)x.dataset.testid=identifiers[x.id]}
 new MutationObserver(identify).observe(document.body,{childList:true,subtree:true})

 const sync=()=>{$('#offline').textContent=navigator.onLine?'':'Offline · You can keep typing. Reconnect before saving.';if(navigator.onLine)$('#failure').textContent=''}
 addEventListener('offline',sync);addEventListener('online',sync);sync()
 dlg.oncancel=e=>{if(busy)e.preventDefault()}
 $('#reset').onclick=()=>modal('Reset demo data?','<p>Replace all local changes in this sample with the original records.</p>','Reset demo data',()=>commit(d=>{for(let k of Object.keys(d))delete d[k];Object.assign(d,seed())},'Demo data reset.',()=>location.reload()),'reset-data',true)
 document.addEventListener('click',e=>{if(!e.target.closest('details'))$('.profile').open=false})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')$('.profile').open=false})
 setTimeout(()=>{
 try{snapshot=localStorage.getItem(key);db=snapshot?JSON.parse(snapshot):seed();if(!snapshot){snapshot=JSON.stringify(db);localStorage.setItem(key,snapshot)}}
 catch{main.innerHTML=empty('Local data is unavailable. Enable browser storage or reset demo data.');db={};return}
 render()
 },180)
}
