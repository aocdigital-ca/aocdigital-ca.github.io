(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],params=new URLSearchParams(location.search),page=document.body.dataset.page;
const get=k=>{try{return sessionStorage.getItem('mb-'+k)}catch{return null}},save=(k,v)=>{try{sessionStorage.setItem('mb-'+k,v)}catch{}};
const mode=params.get('mode')==='fixed'?'fixed':params.get('mode')==='buggy'?'buggy':get('mode')||'buggy',fixed=mode==='fixed';
save('mode',mode);
for(let [id,m] of [['bug','buggy'],['fix','fixed']]){
 $('#'+id).setAttribute('aria-pressed',m===mode);
 $('#'+id).onclick=()=>{let u=new URL(location);u.searchParams.set('mode',m);u.hash='';location.assign(u)}
}
all('nav a').forEach(a=>{if(a.getAttribute('href')===page+'.html')a.setAttribute('aria-current','page')})
const data=window.reportData;
all('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('#tips').onclick=e=>{e.preventDefault();$('#guide').showModal()};
$('#results').onclick=e=>{e.preventDefault();$('#compare').showModal()};
if(data){
 $('#cases').innerHTML=data.tests.map(([area,title,step])=>'<p><a href="'+area+'.html">'+title+'</a><br>'+step+'</p>').join('');
 $('#report').innerHTML='<p>Recorded Chromium runs · Five pages per version · '+data.date+' UTC</p><div class="split">'+data.runs.map((r,i)=>'<div class="box"><b>'+(i?'Fixed':'Buggy')+'</b><div class="score">'+r.checks.filter(Boolean).length+' / '+data.tests.length+'</div>scenario checks passed<br>'+r.issues.length+' accessibility findings</div>').join('')+'</div><table><thead><tr><th>Expected behaviour</th><th>Buggy</th><th>Fixed</th></tr></thead><tbody>'+data.tests.map(([a,title],i)=>'<tr><td><a href="'+a+'.html">'+title+'</a></td>'+data.runs.map(r=>r.checks[i]?'<td class="pass">Pass</td>':'<td class="fail">Fail</td>').join('')+'</tr>').join('')+'</tbody></table><details><summary>Accessibility findings</summary><p>axe-core '+data.axe+' · WCAG 2.0/2.1 A and AA. Each rule is counted once per page. Manual checks still required.</p>'+data.runs.map((r,i)=>'<h3>'+(i?'Fixed':'Buggy')+'</h3>'+ (r.issues.map(s=>'<p>'+s+'</p>').join('')||'No violations detected in this scan.')).join('')+'</details><p>These are saved results, not a live scan. Fixed refers to the scenarios listed here.</p>'
}
const items=[['Maple Latte',525,'Espresso, steamed milk & Ontario maple','Maple latte in a ceramic cup'],['Ethiopia beans',1900,'Single origin · Whole beans · 340 g','Green bag of Ethiopian coffee beans'],['Butter croissant',375,'Flaky pastry · Baked this morning','Golden butter croissant']];
const cash=n=>'$'+(n/100).toFixed(2);
let bag=JSON.parse(get('bag')||'[0,0,0]'),discount=get('discount')==='yes',off=false;
function update(){save('bag',JSON.stringify(bag));$('#cart-count').textContent=bag.reduce((a,b)=>a+b,0)}
update()
if($('#products')){
 let q=params.get('q')||'';$('#q').value=q;
 items.forEach(([name,price,desc,alt],i)=>{
 if(!name.toLowerCase().includes(q.toLowerCase().trim()))return;
 let tag=!fixed&&i===2?'div':'button',card=document.createElement('article');card.className='card';
 card.innerHTML='<img src="p'+(i+1)+'.webp" '+(fixed||i!==1?'alt="'+alt+'"':'')+'><div class="row"><h3>'+name+'</h3><span class="price">'+cash(price)+'</span></div><p>'+desc+'</p><'+tag+' class="fake-btn" data-add="'+name+'" '+(fixed?'aria-label="Add to cart: '+name+'"':'')+'>'+(tag==='div'?'Add':'Add to cart')+'</'+tag+'>';
 const btn=card.lastElementChild;if(fixed||i===0)btn.dataset.testid=['add-maple-latte','add-beans','add-croissant'][i]
 btn.onclick=()=>{bag[i]++;update();$('#cart-status').textContent=name+' added to your cart.';$('#cart-status').classList.remove('hidden')};$('#products').append(card)
 })
 if(!$('#products').children.length)$('#products').textContent='No matches. Try latte, beans or croissant.'
}
const banner=document.createElement('div');banner.className='status warn';banner.setAttribute('role','status');document.querySelector('main').prepend(banner);
function sync(){banner.hidden=!off&&navigator.onLine;banner.textContent='Offline · Orders cannot be sent.'}
sync();for(let e of ['online','offline'])addEventListener(e,sync)
if(fixed){
 for(let [sel,title] of [['#postal','Postal code'],['#card','Payment simulation'],['[name=avatar]','Profile picture']]){
 let el=$(sel);if(el){el.id=el.id||'avatar';let label=document.createElement('label');label.htmlFor=el.id;label.textContent=title;el.before(label);if(el.id==='avatar')el.accept='image/jpeg,image/png'}}
 all('[data-action],.ghost').forEach(el=>el.dataset.testid=el.dataset.testid||el.dataset.action||'publish')
 if($('.ghost'))$('.ghost').className='publish'
}
const pub=$('.ghost,.publish');if(pub)pub.onclick=()=>pub.textContent='Published (demo)'
const checkout=$('#checkout');
if(checkout){
 function render(){
 let amount=0;$('#bag').replaceChildren();
 items.forEach(([name,c],i)=>{if(!bag[i])return;amount+=c*bag[i];let row=document.createElement('div');row.className='row line';row.innerHTML='<b>'+name+'</b><div class="qty"><button aria-label="Decrease '+name+'">−</button>'+bag[i]+'<button aria-label="Increase '+name+'">+</button></div>'+cash(bag[i]*c);row.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{bag[i]+=j?1:-1;update();render()});$('#bag').append(row)})
 if(!amount)$('#bag').innerHTML='<p>Your bag is empty. <a href="menu.html">Browse menu</a></p>';
 let saving=discount?Math.round(amount*(fixed?.10:.05)):0;
 $('#total').textContent='Total '+cash(amount-saving);$('#discount').textContent=discount?'MAPLE10 · You save '+cash(saving):'';
 }
 render();$('#apply').onclick=()=>{discount=$('#coupon').value.toUpperCase().trim()==='MAPLE10';save('discount',discount?'yes':'no');render();if(!discount)$('#discount').textContent='Invalid code.'}
 $('#simulate').onclick=()=>{off=!off;sync();$('#simulate').textContent=off?'Reconnect':'Simulate offline'}
 let busy=false,placed=0;
 checkout.onsubmit=e=>{e.preventDefault();let out=$('#checkout-status');out.className='status';if(busy)return;
 if(off||!navigator.onLine){if(!fixed)checkout.reset();out.textContent='You are offline. Your order was not sent.';return}
 if(!checkout.reportValidity())return;
 if(!bag.some(Boolean)){out.textContent='Add an item first.';return}
 if($('#card').selectedIndex){out.textContent='Demo payment declined. Nothing was charged.';return}
 busy=fixed;out.textContent='Processing…';setTimeout(()=>{placed++;out.textContent='Order placed. Demo orders: '+placed+'. Nothing was charged.';if(fixed){bag=[0,0,0];update();render();busy=false}},350)}
}
const dlg=$('#confirm');
function confirmAction(text){return new Promise(res=>{dlg.querySelector('[data-confirm-text]').textContent=text;dlg.oncancel=()=>res(false);dlg.showModal();for(let k of ['yes','no'])dlg.querySelector('[data-'+k+']').onclick=()=>{dlg.close();res(k==='yes')}})}
  // Orders: refund / cancel / delete with confirmation
  document.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', async () => {
    const row = b.closest('tr');
    const order = row.dataset.order;
    const [verb, done] = { refund: ['Start a refund for order ' + order + '?', 'Refund started'], cancel: ['Cancel order ' + order + '?', 'Order cancelled'], delete: ['Delete order ' + order + '? This cannot be undone.', 'Order deleted'] }[b.dataset.action];
    if ((fixed || b.dataset.action !== 'delete') && !(await confirmAction(verb))) return;
    row.querySelector('[data-status]').textContent = done + ' (demo)';
    const s = $('#orders-status'); s.textContent = done + ' for order ' + order + '.'; s.classList.remove('hidden');
  }));

  // Documents: client-side validation, list and delete
  const up = $('#upload-form');
  if (up) {
    const list = $('#uploaded');
    const MAX = 5 * 1024 * 1024;
    up.addEventListener('submit', async e => {
      e.preventDefault();
      const out = $('#upload-status');
      out.classList.remove('hidden', 'ok', 'err');
      const f = $('#doc').files[0];
      const fail = msg => { out.classList.add('err'); out.textContent = msg; };
      if (!f) return fail('Choose a file first.');
      if (!navigator.onLine) return fail('You are offline. The file was not uploaded; try again when you are back online.');
      if (fixed && !/\.(pdf|docx)$/i.test(f.name)) return fail('File type not allowed. Upload a PDF or DOCX file.');
      if (f.size === 0) return fail('The file is empty.');
      if (f.size > MAX) return fail('The file is larger than 5 MB.');
      if (/\.pdf$/i.test(f.name)) {
        const head = new TextDecoder().decode(await f.slice(0, 5).arrayBuffer());
        if (head !== '%PDF-') return fail('This PDF could not be read.');
        const text = await f.text();
        if (!/%%EOF\s*$/.test(text.slice(-64))) return fail('This PDF could not be read.');
      }
      const id = 'doc-' + Date.now().toString(36);
      const li = document.createElement('li'); li.dataset.id = id;
      const name = document.createElement('span'); name.textContent = f.name;
      const del = document.createElement('button'); del.type = 'button'; del.className = 'secondary'; del.textContent = 'Remove';
      del.setAttribute('aria-label', 'Remove ' + f.name);
      del.onclick = () => li.remove();
      li.append(name, del); list.append(li);
      out.classList.add('ok'); out.textContent = f.name + ' uploaded.';
      up.reset();
    });
  }
})();
