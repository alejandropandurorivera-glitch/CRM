  const CONFIG={apiKey:'AIzaSyAzpjktTdrIBt-I89ZX98icGEMmhluXlo8',authDomain:'darkis-brownies.firebaseapp.com',projectId:'darkis-brownies',storageBucket:'darkis-brownies.firebasestorage.app',messagingSenderId:'66959378357',appId:'1:66959378357:web:a059509bea57560a243bfc'};
import {initializeApp} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js'
import {getAuth,onAuthStateChanged,GoogleAuthProvider,signInWithPopup} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js'
import {getFirestore,collection,getDocsFromServer} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js'
const app=initializeApp(CONFIG,'darkis-shared-v12'),auth=getAuth(app),db=getFirestore(app)
const box=collection(db,'users','tianguis-navidad-2026','cuts')
const people=['Alejandro','Juan Pablo'],days=[22,23,24,25]
const menu={
'Regalos':[['Six Pack',185,'6 brownies surtidos'],['Darkis Bites',75,'8 baby brownies'],['Baby Brownies Party Box',145,'20 baby surtidos'],['Biggie Baby Brownies Party Box',290,'48 baby surtidos'],['Frasquito navideño',155,'12 baby brownies']],
'Brownies':['Clásico','Red Velvet','Oreo','M&M’s','Chocolate Intenso'].map(n=>['Brownie '+n,30]).concat([['Protein Brownie',40],['Cake pop · Chocolate amargo',23],['Cake pop · Chocolate blanco',23]]),
'Café':[['Espresso sencillo',30],['Espresso doble',35],['Espresso cortado',40],['Americano',40],['Flat white',55],['Latte',55],['Capuchino',55]],
'Chocolate':[['Amargo Turín',48],['Semi Turín',36],['Blanco Turín',42],['M&M’s',49]].map(([n,p])=>['Chocolate '+n,p,'100 g']),
'Jerseys':[]}
const photos=["darkis-0.webp","darkis-1.webp","darkis-2.webp","darkis-3.webp","darkis-4.webp","darkis-5.png","darkis-6.webp","darkis-7.png","darkis-8.png","darkis-9.png","darkis-10.png","darkis-11.png","darkis-12.png","darkis-13.png","darkis-14.jpeg","mms.jpg","protein-brownie.jpg","cake-amargo.jpeg","cake-blanco.jpeg"]
const catalogPhotos={'Regalos':[10,11,12,13,14],'Brownies':[0,1,2,3,4,16,17,18],'Café':[5,5,5,5,5,5,5],'Chocolate':[7,8,9,15]}
const shirts=[
['Alavés',0,'2XL'],
['América amarilla 2025',7,'S M'],
['América amarilla 2026',0,'L'],
['América azul temporada pasada',12,'XL'],
['América portero gris con verde',17,'M XL'],
['Arsenal crema',0,'L'],
['Atlas local 2026',23,'L'],
['Barça dorada',0,'S M M XL XL'],
['Barcelona morada',28,'L'],
['Barcelona local Ed Sheeran',16,'XL'],
['Chelsea local',0,'XL 2XL'],
['Chelsea Total 90',27,'M'],
['Chivas local Puma 2025',19,'M L'],
['Chivas local Nike 2026',0,'XL 2XL XL XL L'],
['Chivas negra 2026',0,'L XL'],
['City negra',26,'XL XL'],
['Cruz Azul blanca temporada pasada',8,'S'],
['Cruz Azul local',6,'L'],
['Cruz Azul local temporada pasada',0,'S'],
['Madrid azul',21,'L XL 2XL 2XL'],
['Madrid local',14,'S L L XL XL 2XL 2XL'],
['México Dragon Ball',3,'L'],
['Miami menta',10,'XL'],
['Monterrey negra',1,'L'],
['Napoli local Ed. Mar',22,'S M 2XL'],
['Newcastle local',2,'S M L XL 2XL'],
['Real Madrid azul marino',11,'L'],
['Real Madrid gris temporada pasada',24,'2XL'],
['Real Madrid naranja temporada pasada',0,'L L-Mbappé XL'],
['Sudáfrica local Mundial',0,'L'],
['Toluca local',25,'2XL S L XL 2XL'],
['United azul temporada pasada',9,'L'],
['United blanca/morado',18,'S M L XL 2XL']
]
const $=id=>document.getElementById(id),money=v=>(v/100).toLocaleString('es-MX',{style:'currency',currency:'MXN'})
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const norm=v=>String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
const sum=(xs,f=x=>x.value)=>xs.reduce((n,x)=>n+f(x),0),group=(xs,f)=>{const map=new Map;for(const x of xs){const k=f(x);if(!map.has(k))map.set(k,[]);map.get(k).push(x)}return [...map].sort((a,b)=>sum(b[1])-sum(a[1]))}
const row=(a,b,c='')=>'<div class="line"><span>'+a+(c?'<small>'+c+'</small>':'')+'</span><b>'+b+'</b></div>'
const section=(a,b)=>'<section><h2>'+a+'</h2>'+b+'</section>'
const detail=(a,b,c,d,img='')=>'<details><summary>'+img+'<span>'+a+'<small>'+b+'</small></span><b>'+c+'</b></summary>'+d+'</details>'
const card=(s,n)=>'<div class="card"><small>'+s+'</small><strong>'+n+'</strong></div>'
const count=xs=>sum(xs,x=>x.qty),commission=xs=>Math.round(sum(xs,x=>x.value*(x.jersey?10:15))/100)
const tabs=['Resumen','Productos','Jerseys','Cortes','Tickets','Cortesías','Reparto']
let store={},lines=[],voids=[],tab=0
const catalog=new Map
for(const [cat,items] of Object.entries(menu))items.forEach(([name],i)=>catalog.set(name,photos[catalogPhotos[cat]?.[i]]))
function photo(x){
 const custom=store['photo-Jerseys-'+x.model]?.image
 const id=shirts.find(s=>s[0]===x.model)?.[1]
 const src=x.jersey?(/^data:image\/(jpeg|png|webp);base64,/.test(custom)?custom:id?'tribuna-'+id+'.jpg':''):catalog.get(x.model.split(' + ')[0])
 return src?'<img loading="lazy" alt="" src="'+esc(src)+'" style="object-position:center '+(x.model.startsWith('Cake pop')?'88':'50')+'%">':'<span class=pic>'+(x.jersey?'👕':'🍫')+'</span>'
}
function read(){
 lines=[];voids=[]
 for(const day of days)people.forEach((seller,i)=>{
 const shift=store[day+'-'+i]
 if(!shift)return
 shift.sales.forEach((s,j)=>{
 const ticket=day+' dic · '+seller+' · #'+(j+1)
 const list=s.items.map(t=>{
 const parts=t.name.split(' · '),jersey=!!t.jersey,model=jersey?parts.slice(0,-2).join(' · ')||parts[0]:t.name.replace(/ · 2×1$/,'')
 const variant=jersey?parts.slice(-2).join(' · '):t.name.endsWith('2×1')?'2×1':'Regular'
 return {...t,jersey,model,variant,value:t.price*t.qty,day,seller,ticket,brand:jersey?'Tribuna':'Darkis',card:s.card,edited:!!s.revision,amount:s.amount}
 })
 if(sum(list)!==s.amount||sum(list.filter(x=>x.jersey))!==s.trib)throw Error('ticket')
 ;(s.voided?voids:lines).push(...list)
 })
 })
}
const dayList=()=>$('day').value?[Number($('day').value)]:days
const persons=()=>$('seller').value?[$('seller').value]:people
const accepts=x=>dayList().includes(x.day)&&persons().includes(x.seller)&&(!brandFilter()||brandFilter()===x.brand)
const brandFilter=()=>tab===2?'Tribuna':$('brand').value
const item=x=>row(x.qty+' × '+esc(x.name),money(x.value),money(x.price)+' c/u')
function ticketRows(xs){
 return group(xs,x=>x.ticket).sort((a,b)=>b[1][0].day-a[1][0].day||b[0].localeCompare(a[0],'es',{numeric:true})).map(([id,ls])=>{
 const x=ls[0]
 return detail(id,(x.card?'Tarjeta':'Efectivo')+(x.edited?' · Editado':'')+(sum(ls)!==x.amount?' · Parte del ticket de '+money(x.amount):''),money(sum(ls)),ls.map(item).join(''))
 }).join('')
}
function products(xs){
 return group(xs,x=>x.model).map(([n,ls])=>detail(esc(n),count(ls)+' uds. · '+ls[0].brand,money(sum(ls)),group(ls,x=>x.variant+' · '+money(x.price)+' c/u').map(([v,items])=>row(esc(v),money(sum(items)),count(items)+' uds.')).join('')+ticketRows(ls),photo(ls[0]))).join('')||'<p>Sin coincidencias.</p>'
}
function overview(xs){
 const series=dayList().map(d=>xs.filter(x=>x.day===d)),peak=Math.max(1,...series.map(v=>sum(v)))
 return section('Ventas por día','<div class=legend><span>● Darkis</span><span>● Tribuna</span></div>'+series.map((v,i)=>{
 const a=sum(v.filter(x=>!x.jersey)),b=sum(v)-a,d=dayList()[i]
 return '<button class=chart data-day="'+d+'">'+row(d+' dic',money(a+b))+'<div class=bar><i style="width:'+a*100/peak+'%"></i><em style="width:'+b*100/peak+'%"></em></div></button>'
 }).join(''))+'<div class=grid>'+section('Por marca',group(xs,x=>x.brand).map(([n,v])=>row(n,money(sum(v)),count(v)+' uds.')).join('')||'Sin ventas')+section('Por vendedor',persons().map(n=>{const v=xs.filter(x=>x.seller===n);return row(n,money(sum(v)),'Comisión '+money(commission(v)))}).join(''))+'</div>'+section('Mayor venta en pesos',products(group(xs,x=>x.model).slice(0,5).flatMap(x=>x[1])))
}
function cuts(xs){
 return dayList().map(d=>section(d+' de diciembre',persons().map(n=>{
 const v=xs.filter(x=>x.seller===n&&x.day===d),cash=sum(v.filter(x=>!x.card)),shift=store[d+'-'+people.indexOf(n)]
 return detail(n,(!shift?'Sin registro':shift.closed?'Cerrado':'Sin cerrar')+' · '+new Set(v.map(x=>x.ticket)).size+' tickets',money(sum(v)),row('Efectivo',money(cash))+row('Tarjeta',money(sum(v)-cash))+row('Comisión',money(commission(v)))+row('Efectivo tras comisión',money(cash-commission(v)))+ticketRows(v))
 }).join(''))).join('')
}
function payout(){
 const fee=store.fee?.amount??Math.round(sum(lines.filter(x=>x.card))*.0406),bank=sum(lines.filter(x=>x.card))-fee,booth=store.fee?.booth||0
 const dark=sum(lines.filter(x=>!x.jersey)),trib=sum(lines)-dark,net=dark-Math.round(dark*.15)-booth
 const cash=people.map(n=>{const v=lines.filter(x=>x.seller===n);return sum(v.filter(x=>!x.card))-commission(v)})
 return section('Reparto del evento',row('Venta bruta',money(dark+trib))+row('Darkis',money(net),'Venta '+money(dark)+' · Comisión 15%')+row('Tribuna Studio',money(trib-Math.round(trib*.10)-fee+booth),'Venta '+money(trib)+' · Comisión 10%')+people.map(n=>row('Comisión de '+n,money(commission(lines.filter(x=>x.seller===n))))).join('')+row('Cargo de terminal',money(fee),'Depósitos netos '+money(bank))+row('Puesto incluido',money(booth),'De Darkis a Tribuna'))+section('Distribución al cierre',row('Alejandro → Tribuna',money(cash[0]+bank-net),'Efectivo')+row('Alejandro → Darkis',money(net-bank),'Efectivo')+row('Depósitos en Darkis',money(bank))+row('Juan Pablo → Tribuna',money(cash[1]),'Efectivo'))
}
function render(){
 $('tabs').innerHTML=tabs.map((s,i)=>'<button data-tab="'+i+'" class="'+(i===tab?'on':'')+'" aria-pressed="'+(i===tab)+'">'+s+'</button>').join('')
 $('scope').hidden=tab===6
 $('seller').parentElement.hidden=tab===5
 $('brand').parentElement.hidden=tab===2||tab===5
 $('find').hidden=![1,2,4].includes(tab)
 const q=norm($('find').value),match=x=>norm([x.name,x.ticket,x.card?'Tarjeta':'Efectivo'].join(' ')).includes(q)
 const filter=ls=>{const base=ls.filter(accepts),hits=new Set(base.filter(match).map(x=>x.ticket));return base.filter(x=>tab===4?hits.has(x.ticket):match(x))}
 const xs=filter(lines),cancel=filter(voids)
 $('label').textContent=tab===5?'Cortesías sin cobro':tab===2?'Solo jerseys':brandFilter()?'Importes de la marca seleccionada':'Ventas brutas · MXN'
 let html='<div class=stats>'+card('Ventas',money(sum(xs)))+card('Unidades',count(xs))+card('Tickets',new Set(xs.map(x=>x.ticket)).size)+'</div>'
 if(tab===0)html+=overview(xs)
 if(tab===1||tab===2)html+=products(xs)
 if(tab===3)html+=cuts(xs)
 if(tab===4)html+=(ticketRows(xs)||'<p>Sin ventas.</p>')+(cancel.length?detail('Cancelaciones','Excluidas de ventas y comisiones',new Set(cancel.map(x=>x.ticket)).size,ticketRows(cancel)):'')
 if(tab===5)html=dayList().map(d=>{const v=(store.gifts?.entries||[]).filter(x=>x.day===d).map(x=>({...x,value:x.price*x.qty}));return section(d+' dic · '+money(sum(v)),v.map(item).join('')||'Sin cortesías')}).join('')
 if(tab===6)html=payout()
 $('data').innerHTML=html
}
$('day').insertAdjacentHTML('beforeend',days.map(d=>'<option value="'+d+'">'+d+' dic</option>').join(''))
$('tabs').onclick=e=>{if(!e.target.dataset.tab)return;tab=+e.target.dataset.tab;$('find').value='';if(tab===2||tab===5)$('brand').value='';render();$('tabs').children[tab].scrollIntoView({block:'nearest',inline:'nearest'})}
$('data').onclick=e=>{const b=e.target.closest('[data-day]');if(b){$('day').value=b.dataset.day;render()}}
$('filters').onchange=render;$('find').oninput=render
$('reset').onclick=()=>{for(const id of ['day','brand','seller','find'])$(id).value='';render()}
$('login').onclick=async()=>{const provider=new GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});try{await signInWithPopup(auth,provider)}catch{$('state').textContent='No se completó el acceso. Vuelve a intentarlo.'}}
let epoch=0
onAuthStateChanged(auth,async user=>{
 const token=++epoch
 $('archive').hidden=true;$('data').replaceChildren();store={};lines=[];voids=[]
 $('login').hidden=false
 if(!user||!user.emailVerified||!['alex.pa.police@gmail.com','alejandropandurorivera@gmail.com','pandurojp@gmail.com'].includes(user.email?.toLowerCase())){
 $('state').textContent='Acceso exclusivo para Alejandro y Juan Pablo. Entra con tu cuenta Google autorizada.';return
 }
 $('login').hidden=true;$('state').textContent='Consultando el archivo…'
 try{
 const snap=await getDocsFromServer(box)
 if(token!==epoch)return
 store=Object.fromEntries(snap.docs.map(x=>[x.id,x.data()]))
 read()
 if(!lines.length)throw Error()
 tab=0;$('reset').click();$('archive').hidden=false;$('state').textContent=''
 }catch{if(token===epoch){$('state').textContent='No se pudo verificar el archivo. Revisa tu conexión y tu cuenta.';$('login').hidden=false}}
})
