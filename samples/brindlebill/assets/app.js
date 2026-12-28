const status=i=>i.status==='Sent'&&i.due<day()?'Overdue':i.status
function amounts(i){
 const sub=i.lines.reduce((s,l)=>s+l.qty*l.price,0),tax=Math.round(sub*.13),off=Math.round(sub*i.discount/100)
 return {sub,tax,off,total:sub+tax-off}
}
const total=i=>amounts(i).total
function sums(i){let a=amounts(i);return [['Subtotal',a.sub],['HST · 13%',a.tax],['Discount · '+i.discount+'%',-a.off],['Total CAD',a.total]].map(([l,v])=>`<div class="between line"><span>${l}</span><b>${money(v)}</b></div>`).join('')}
function pdf(i){
 const a=amounts(i),rows=[db.profile.name,db.profile.email,db.profile.address,'Invoice '+i.id+'    '+status(i),'Issued '+date(i.issue)+'   Due '+date(i.due),'Bill to '+i.client.name,i.client.email,i.client.address+' '+i.client.province,'','Description / quantity x unit price (CAD)',...i.lines.map(l=>l.desc+'   '+l.qty+' x '+money(l.price)),'','Subtotal '+money(a.sub),'HST 13% '+money(a.tax),'Discount '+money(a.off),'Total CAD '+money(a.total)]
 const lines=rows.flatMap(r=>r.normalize('NFKD').replace(/[^\x20-\x7e]/g,'').match(/.{1,75}/g)||[''])
 let objects=['<< /Type /Catalog /Pages 2 0 R >>','','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'],kids=[]
 while(lines.length){
 let id=objects.length+1;kids.push(id+' 0 R')
 let stream='BT /F1 12 Tf 50 745 Td 17 TL '+['Brindlebill   /   Fictional sample',...lines.splice(0,39)].map(s=>'('+s.replace(/[\\()]/g,'\\$&')+') Tj T*').join(' ')+' ET\n'
 objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${id+1} 0 R >>`,`<< /Length ${stream.length} >>\nstream\n${stream}endstream`)
 }
 objects[1]='<< /Type /Pages /Count '+kids.length+' /Kids ['+kids.join(' ')+'] >>'
 let file='%PDF-1.4\n',xref='xref\n0 '+(objects.length+1)+'\n0000000000 65535 f \n'
 objects.forEach((o,n)=>{xref+=String(file.length).padStart(10,'0')+' 00000 n \n';file+=(n+1)+' 0 obj\n'+o+'\nendobj\n'})
 file+=xref+'trailer\n<< /Size '+(objects.length+1)+' /Root 1 0 R >>\nstartxref\n'+file.length+'\n%%EOF\n'
 download('invoice-'+i.id+'.pdf',file,'application/pdf')
}
let filter='All',query='',sort='newest',shown=[]
function table(){
 const arr=db.invoices.filter(i=>(i.client.name+' '+i.id).toLowerCase().includes(query.toLowerCase()))
 if(page==='invoices')tabs(['All','Draft','Sent','Paid','Overdue','Void'].map(k=>[k,k+' ('+arr.filter(i=>k==='All'||status(i)===k).length+')']),filter,k=>{filter=k;table()})
 shown=arr.filter(i=>filter==='All'||status(i)===filter).sort((a,b)=>sort==='amount'?total(b)-total(a):sort==='low'?total(a)-total(b):b.issue.localeCompare(a.issue)*(sort==='oldest'?-1:1))
 if(page==='index')shown=shown.slice(0,5)
 const heads=['Invoice','Client','Issued','Amount','Status','Actions']
 $('#list').innerHTML=shown.length?`<table><thead><tr>${heads.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${shown.map(i=>'<tr>'+[i.id,esc(i.client.name),date(i.issue),money(total(i)),`<span class="chip ${status(i)}">${status(i)}</span>`,`<div class="row"><button class="link" data-testid="view-${i.id.toLowerCase()}" data-view="${i.id}" aria-label="View ${i.id}">View</button><button class="link" data-pdf="${i.id}" aria-label="Download PDF ${i.id}">PDF</button></div>`].map((v,n)=>`<td data-key="${heads[n]}">${v}</td>`).join('')+'</tr>').join('')}</tbody></table>`:empty('No matching invoices. Try another filter or create an invoice.')
 all('[data-view]').forEach(b=>b.onclick=()=>view(shown.find(i=>i.id===b.dataset.view)))
 all('[data-pdf]').forEach(b=>b.onclick=()=>pdf(shown.find(i=>i.id===b.dataset.pdf)))
 if($('#csv'))$('#csv').disabled=!shown.length
}
function view(i){
 modal(i.id,`<p>${esc(i.client.name)} · ${status(i)}<br>Due ${date(i.due)}</p>${i.lines.map(l=>`<div class="line">${esc(l.desc)} — ${l.qty} × ${money(l.price)}</div>`).join('')}${sums(i)}
 <div class="row space"><button type="button" id="pdf">Download PDF</button>${i.status==='Sent'?'<button type="button" id="remind">Send reminder</button><button type="button" id="paid">Mark as paid</button>':''}${i.status==='Draft'?'<button type="button" id="send">Send invoice</button>':''}${['Sent','Draft'].includes(i.status)?'<button type="button" class="danger" id="void">Void</button>':''}</div>${i.reminded?'Last reminder '+date(i.reminded):''}`)
 dlg.querySelector('button.soft').textContent='Close'
 $('#pdf').onclick=()=>pdf(i)
 for(const [id,t,change] of [['paid','Mark as paid',x=>{x.status='Paid';x.paid=day()}],['remind','Send reminder',x=>x.reminded=day()],['send','Send invoice',x=>x.status='Sent'],['void','Void',x=>x.status='Void']]){
 if($('#'+id))$('#'+id).onclick=()=>{dlg.close();modal(t+' '+i.id+'?',`<p>${esc(i.client.name)} · ${money(total(i))}<br>${esc(i.client.email)}</p><p>${id==='void'?'This cannot be reversed.':'Local simulation. No money or email will be sent.'}</p>`,t,()=>commit(d=>change(d.invoices.find(x=>x.id===i.id)),id==='remind'?'Reminder recorded.':'Invoice updated.',table),id==='void'?'':'confirm-'+id,id==='void')}
 }
}
function dash(){
 const sum=f=>db.invoices.filter(f).reduce((s,i)=>s+total(i),0)
 const month=day().slice(0,7),values=Array.from({length:6},(_,j)=>{const dt=new Date();dt.setDate(1);dt.setMonth(dt.getMonth()-5+j);return [dt.toLocaleDateString('en-CA',{month:'short'}),sum(i=>i.paid.startsWith(day(0,dt).slice(0,7)))]})
 const max=Math.max(1,...values.map(v=>v[1]))
 return `<section class="tri kpis">${[['Outstanding',sum(i=>i.status==='Sent')],['Overdue',sum(i=>status(i)==='Overdue')],['Paid this month',sum(i=>i.paid.startsWith(month))]].map(([k,v])=>`<div class="box"><span>${k}</span><strong>${money(v)}</strong></div>`).join('')}</section>
 <div class="metrics"><section><div class="between"><h2>Revenue</h2><small id="chartnote">Last six months · CAD</small></div>
 <svg viewBox="0 0 840 176" width="100%" role="img" aria-label="${values.map(([m,v])=>m+' '+money(v)).join(', ')}">${[35,85,135].map(y=>`<path d="M0 ${y}h840" stroke="#e4ecef"/>`).join('')}${values.map(([m,v],i)=>`<g transform="translate(${i*140+70} 0)" text-anchor="middle" fill="#163657"><rect x="-32" y="${135-v/max*104}" width="64" height="${v/max*104}" rx="6" fill="${i===5?'#117965':'#79dec1'}"/><text y="${127-v/max*104}" font-size="19">${money(v)}</text><text y="160">${m}</text></g>`).join('')}</svg></section><section><h2>Overdue invoices</h2>${db.invoices.filter(x=>status(x)==='Overdue').sort((a,b)=>a.due.localeCompare(b.due)).map(x=>`<div class="late"><span>${x.id}<br>${esc(x.client.name)}</span><span>${Math.round((Date.parse(day())-Date.parse(x.due))/86400000)} days</span><b>${money(total(x))}</b><button class="link" data-late="${x.id}">Send reminder</button></div>`).join('')||'<p>No overdue invoices.</p>'}</section></div><div class="between"><h2>Recent invoices</h2><a href="invoices.html">All invoices →</a></div>`
}
function records(){
 main.innerHTML=`<div class="between"><div><div class="eyebrow">${esc(db.profile.name)} / CAD</div><h1>${page==='index'?'Dashboard':'Invoices'}</h1></div><div class="row">${page==='invoices'?'<button class="soft" id="csv" data-testid="export-csv">Export CSV</button>':''}<a class="btn" href="new-invoice.html">+ New invoice</a></div></div>`+(page==='index'?dash():`<div class="row"><div class="filter"><input id="search" data-testid="search-invoices" placeholder="Search by client or invoice"></div>${select('sort','Sort by',[['newest','Newest first'],['oldest','Oldest first'],['amount','Highest amount'],['low','Lowest amount']])}</div><div id="tabs" class="tabs"></div>`)+'<section class="box" id="list" aria-live="polite"></section>'
 if($('#search')){
 $('#search').oninput=e=>{query=e.target.value;table()}
 $('#sort').onchange=e=>{sort=e.target.value;table()}
 $('#csv').onclick=()=>{const rows=[['Invoice','Client','Issued','Due','CAD','Status'],...shown.map(i=>[i.id,i.client.name,i.issue,i.due,(total(i)/100).toFixed(2),status(i)])];download('brindlebill-invoices.csv','\uFEFF'+rows.map(r=>r.map(v=>'"'+(/^[=+@-]/.test(v)?"'":'')+v.replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv;charset=utf-8');toast('CSV prepared.')}
 }table()
 all('[data-late]').forEach(b=>b.onclick=()=>{view(db.invoices.find(x=>x.id===b.dataset.late));$('#remind').click()})
}
function create(){
 main.innerHTML=`<a href="invoices.html">← Invoices</a><h1 class="space">New invoice</h1><form class="box" novalidate><div class="tri">${select('client','Bill to',[['','Select a client'],...db.clients.map(c=>[c.id,c.name])])}${field('issue','Issue date','date',day(),'required')+field('due','Due date','date',day(30),'required')}</div><a href="clients.html">Manage clients</a><h2 class="space">Line items</h2><div id="lines"></div><button type="button" class="soft" id="add" data-testid="add-line">+ Add line</button><div class="totals">${field('discount','Discount (%)','number',0,'required min="0" max="100" step="0.01"')}<div aria-live="polite" id="summary"></div></div><div class="row space"><button class="soft" data-testid="save-draft">Save draft</button><button id="send" data-testid="send-invoice">Send invoice</button></div></form>`
 $('#client').required=true
 let counter=0
 function read(){return {discount:+val('discount'),lines:all('.edit').map(row=>{const [desc,q,p]=row.querySelectorAll('input');return {desc:desc.value.trim(),qty:+q.value,price:Math.round(+p.value*100)}})}}
 const calc=()=>$('#summary').innerHTML=sums(read())
 function add(){let n=++counter,block=document.createElement('div');block.className='edit line';block.innerHTML=field('desc'+n,'Description','text','','required maxlength="180"')+field('qty'+n,'Quantity','number',1,'required min="1" max="999"')+field('rate'+n,'Unit price (CAD)','number','','required step=".01" min="0" max="999999"')+`<button type="button" class="link" aria-label="Remove line ${n}">Remove</button>`;$('#lines').append(block);block.querySelector('button').onclick=()=>{block.remove();calc();$('#add').focus()};calc()}
 add();$('#add').onclick=()=>{add();$('#desc'+counter).focus()};$('form').oninput=calc
 $('form').onsubmit=e=>{e.preventDefault();valid()
 if(!$('.edit'))problem('add','Add at least one line.')
 if(val('due')<val('issue'))problem('due','Use the issue date or a later date.')
 if(!check())return
 const send=e.submitter===$('#send'),i={...read(),client:db.clients.find(c=>c.id===val('client')),issue:val('issue'),due:val('due'),paid:'',id:'INV-'+db.next,status:send?'Sent':'Draft'}
 const save=()=>commit(d=>{d.next++;d.invoices.unshift(i)},'Invoice saved.',()=>{main.innerHTML=`<div class="box"><h1>${i.id} · ${i.status}</h1><p>${money(total(i))} for ${esc(i.client.name)}. No email was sent.</p><a href="invoices.html">View invoices</a></div>`;main.focus()})
 if(send)modal('Send invoice?',`<p>${money(total(i))} to ${esc(i.client.email)}. This simulates delivery.</p>`,'Send invoice',save,'confirm-send');else save()
 }
}
function clients(){
 main.innerHTML='<h1>Clients</h1><div class="split"><div><label for="search">Search clients</label><input type="search" id="search"><div id="clients" aria-live="polite"></div></div><form novalidate class="box"><h2>Add client</h2>'+field('name','Client name','text','','required')+field('email','Email','email','','required')+field('address','Address','text','','required')+select('province','Province or territory','AB BC MB NB NL NS NT NU ON PE QC SK YT'.split(' '),'ON')+'<button data-testid="add-client">Add client</button></form></div>'
 function list(){
 $('#clients').innerHTML=db.clients.filter(c=>(c.name+' '+c.email).toLowerCase().includes(val('search').toLowerCase())).map(c=>`<div class="line"><b>${esc(c.name)}</b><p>${esc(c.email)}<br>${esc(c.address)} · ${c.province}</p><button class="link" data-testid="delete-client-${c.id}" data-client="${c.id}" aria-label="Delete client ${esc(c.name)}">Delete client</button></div>`).join('')||empty('No clients found.')
 all('[data-client]').forEach(b=>b.onclick=()=>{let id=b.dataset.client,c=db.clients.find(x=>x.id===id),blocked=db.invoices.filter(i=>i.client.id===id&&['Draft','Sent'].includes(i.status))
 if(blocked.length)return modal('Client still in use','<p>Cannot delete this client. Resolve unpaid or draft invoices first: '+blocked.map(i=>i.id).join(', ')+'.</p>')
 modal('Delete client?',`<p>${esc(c.name)} will be removed. Past invoices keep their billing details.</p>`,'Delete client',()=>commit(d=>d.clients=d.clients.filter(x=>x.id!==id),'Client deleted.'),'confirm-delete-client',true)})
 }list();$('#search').oninput=list
 $('form').onsubmit=e=>{e.preventDefault();valid();if(db.clients.some(c=>c.email.toLowerCase()===val('email').toLowerCase()))problem('email','A client already uses this address.');if(check())commit(d=>d.clients.push({id:uid(),name:val('name'),email:val('email'),address:val('address'),province:val('province')}),'Client added.')}
}
function settings(){
 const p=db.profile;let logo=p.logo,loading=false
 main.innerHTML=`<h1>Settings</h1><div class="split"><form class="box" novalidate><h2>Business profile</h2>${field('name','Business name','text',p.name,'required')+field('email','Email','email',p.email,'required')+field('address','Business address','text',p.address,'required')+field('logo','Workspace logo · PNG or SVG, up to 1 MB','file','','accept=".png,.svg"')}<div id="previewBox"></div><button data-testid="save-profile">Save profile</button></form><div><div class="box"><h2>Invoice template</h2><a href="assets/invoice-INV-1042.pdf" download>Download sample invoice PDF</a></div><section class="box"><h2>Danger zone</h2><p>Erase all local invoices, clients and business details.</p><button class="danger" id="delete" data-testid="delete-workspace">Delete workspace</button></section></div></div>`
 function preview(){$('#previewBox').innerHTML=logo?`<img id="preview" alt="Business logo preview" src="${esc(logo)}"><button class="link" type="button">Remove logo</button>`:'';if(logo)$('#previewBox button').onclick=()=>{logo='';$('#logo').value='';preview()}}
 preview()
 $('#logo').onchange=async e=>{
 let f=e.target.files[0];valid();if(!f)return
 if(!f.size)return problem('logo','The file is empty.')
 if(f.size>1048576)return problem('logo','Logo exceeds 1 MB.')
 if(!/\.(svg|png)$/i.test(f.name))return problem('logo','Choose PNG or SVG.')
 loading=true;$('#logo').disabled=true
 try{
 const svg=/\.svg$/i.test(f.name)
 if(svg){const root=new DOMParser().parseFromString(await f.text(),'image/svg+xml').documentElement;if(root.localName!=='svg'||root.querySelector('script,foreignObject'))throw Error()}
 else if(new Uint8Array(await f.slice(0,8).arrayBuffer()).join()!= '137,80,78,71,13,10,26,10')throw Error()
 const data=await new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(new Blob([f],{type:svg?'image/svg+xml':'image/png'}))})
 const img=new Image();img.src=data;await img.decode();logo=data;preview()
 }catch{problem('logo','The image is unreadable. Select a valid PNG or SVG.')}finally{loading=false;$('#logo').disabled=false}
 }
 $('form').onsubmit=e=>{e.preventDefault();if(loading||$('#logo').getAttribute('aria-invalid')==='true')return;if(valid())commit(d=>d.profile={name:val('name'),address:val('address'),email:val('email'),logo},'Profile saved.',()=>location.reload());else check()}
 $('#delete').onclick=()=>modal('Delete workspace?',field('phrase','Type DELETE to erase this workspace','text','','required'),'Delete workspace',()=>{if(val('phrase')!=='DELETE')return problem('phrase','Enter DELETE exactly.');commit(d=>{for(let k of Object.keys(d))delete d[k];d.deleted=true},'Workspace deleted.')},'confirm-delete-workspace',true)
}
function render(){
 if(db.deleted){main.innerHTML=empty('Workspace deleted. Use Reset demo data in the footer to begin again.');return}
 $('.logo img')?.remove();if(db.profile.logo){$('.logo svg')?.remove();if(!$('.logo img'))$('.logo').insertAdjacentHTML('afterbegin',`<img src="${esc(db.profile.logo)}" alt="" width="40" height="40">`)}
 ;({'index':records,invoices:records,'new-invoice':create,clients,settings})[page]()
}
start()
