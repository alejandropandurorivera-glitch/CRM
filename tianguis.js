  const CONFIG={apiKey:'AIzaSyAzpjktTdrIBt-I89ZX98icGEMmhluXlo8',authDomain:'darkis-brownies.firebaseapp.com',projectId:'darkis-brownies',storageBucket:'darkis-brownies.firebasestorage.app',messagingSenderId:'66959378357',appId:'1:66959378357:web:a059509bea57560a243bfc'};
import {initializeApp} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js'
import {getAuth,onAuthStateChanged,GoogleAuthProvider,signInWithPopup} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js'
import {getFirestore,collection,doc,onSnapshot,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js'
const app=initializeApp(CONFIG,'darkis-shared-v12'),auth=getAuth(app),db=getFirestore(app)
const box=collection(db,'users','tianguis-navidad-2026','cuts')
const people=['Alejandro','Juan Pablo'],days=[22,23,24,25]
const menu={
'Regalos':[['Six Pack',185,'6 brownies surtidos'],['Darkis Bites',75,'8 baby brownies'],['Baby Brownies Party Box',145,'20 baby surtidos'],['Biggie Baby Brownies Party Box',290,'48 baby surtidos'],['Frasquito navideño',155,'12 baby brownies'],['Brownie pop',23,'Sabor a elegir']],
'Brownies':['Clásico','Red Velvet','Oreo','M&M’s','Chocolate Intenso'].map(n=>['Brownie '+n,30]),
'Café':[['Espresso sencillo',30],['Espresso doble',35],['Espresso cortado',40],['Americano',40],['Flat white',55],['Latte',55],['Capuchino',55]],
'Chocolate':[['Amargo Turín',48],['Semi Turín',36],['Blanco Turín',42],['M&M’s',49]].map(([n,p])=>['Chocolate '+n,p,'100 g']),
'Jerseys':[['Aficionado',450,'Escudo bordado','bordado.png'],['Jugador',500,'Escudo termosellado','termosellado.png']]}
const $=id=>document.getElementById(id),main=document.querySelector('main')
const money=c=>(c/100).toLocaleString('es-MX',{style:'currency',currency:'MXN'})
const date=()=>Number(new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Mexico_City'}).format(new Date()).replaceAll('-',''))-20261200
const sum=(xs,f)=>xs.reduce((a,x)=>a+f(x),0)
const row=(a,b)=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const practice=date()<22
const localKey='darkis.tianguis.ensayo.2026'
function readPractice(){return JSON.parse(sessionStorage.getItem(localKey)||'{}')}
function writePractice(d,close,fee,sale){
 const next=readPractice(),prev=next[key(d)]||{sales:[]}
 if(fee!=null)next.fee={amount:fee}
 else{
 if(prev.closed)throw Error()
 next[key(d)]={sales:close?prev.sales:[...prev.sales,sale],closed:close}
 }
 sessionStorage.setItem(localKey,JSON.stringify(next))
 store=next
}
let day=Math.min(25,Math.max(22,date())),seller,store={},busy=false,cart=[],category='Regalos',card=false,stop,uid
const key=(d=day,s=seller)=>d+'-'+s
const shift=(d,s)=>store[key(d,s)]||{sales:[]}
function buttons(id,items,active,fn){
 $(id).replaceChildren(...items.map((x,i)=>{
 const b=document.createElement('button');b.innerHTML=x;b.className=i===active?'on':''
 b.onclick=()=>{if(!busy)fn(i)};return b
 }))
}
function art(i,img,h){
 if(img)return '<img src="'+img+'" alt="'+h+'">'
 if(category==='Regalos'){
 const [x,w]=[[24,117],[170,116],[331,162],[539,155],[770,143],[946,109]][i]
 return '<svg class="art" aria-hidden="true" style="width:100%;overflow:hidden" viewBox="0 0 160 124"><svg x="'+((160-w)/2)+'" width="'+w+'" height="124" overflow="hidden"><image href="menu-tianguis.jpeg" x="-'+x+'" width="1069" height="356"/></svg></svg>'
 }
 if(category==='Brownies')return '<svg aria-hidden="true" class="art" style="width:100%" viewBox="0 0 120 100"><path fill="#532817" d="M15 46L60 25 105 44V66L58 86 15 65Z"/><path fill="#813f25" d="M15 46L58 64V86L15 65Z"/><path fill="#ac633c" d="M15 46L60 25 105 44 58 64Z"/><path stroke="#61311e" fill="none" stroke-width="3" d="M33 38L52 44 48 50 66 60M72 30L65 39 80 42 85 52"/><path fill="#442014" d="M32 45l8-2 5 5-8 2M55 32l6 3-5 4-6-4M65 48l8-2 4 5-8 2"/></svg>'
 const icon={'Café':'☕','Chocolate':'🍫'}[category]
 return '<span aria-hidden="true" class="art">'+icon+'</span>'
}
function catalog(){
 const cats=Object.keys(menu)
 buttons('tabs',cats,cats.indexOf(category),i=>{category=cats[i];catalog()})
 $('extra').innerHTML=category==='Café'?'<label>Jarabe por bebida <select id="syrup"><option value="">Sin jarabe</option>'+['Vainilla','Rompope','Caramelo','Avellana','Crema Irlandesa'].map(x=>'<option value="'+x+'">'+x+' +$15</option>').join('')+'</select></label>': ''
 const list=menu[category]
 buttons('products',list.map(([n,p,h,img],i)=>art(i,img,h)+n+'<small>'+(h||'')+'</small><b>$'+p+'</b>'),-1,i=>{
 const [name,p]=list[i],extra=$('syrup')?.value
 if(name==='Brownie pop'){
 const flavor=prompt('Sabor del brownie pop')?.trim()
 if(!flavor)return
 add(name+' · '+flavor.slice(0,40),p)
 }else add(name+(extra?' + '+extra:''),p+(extra?15:0))
 if(extra)$('syrup').value=''
 })
 if($('syrup'))$('products').before($('extra'))
}
function add(name,p){
 const item=cart.find(x=>x.name===name)
 if(item)item.qty++
 else cart.push({name,price:p*100,qty:1,jersey:category==='Jerseys'})
 ticket()
}
const total=xs=>sum(xs,x=>x.price*x.qty)
function ticket(){
 $('lines').innerHTML=cart.map(x=>'<div class="row"><span>'+esc(x.name)+'<small>'+money(x.price*x.qty)+'</small></span><button>−</button>'+x.qty+'<button>+</button></div>').join('')||'Elige un producto'
 $('lines').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{if(!busy){cart[i>>1].qty+=i%2?1:-1;cart=cart.filter(x=>x.qty);ticket()}})
 buttons('methods',['Efectivo','Tarjeta'],+card,i=>{card=!!i;ticket()})
 $('charge').textContent='Registrar '+money(total(cart))
 $('charge').disabled=busy||!cart.length
 $('jump').textContent=cart.length?'Ver ticket · '+money(total(cart)):''
}
function balance(sales,actual){
 const gross=sum(sales,x=>x.amount),cards=sales.filter(x=>x.card),credit=sum(cards,x=>x.amount)
 const trib=sum(sales,x=>x.trib),fee=actual??Math.round(credit*.0406)
 const tribFee=credit?Math.round(fee*sum(cards,x=>x.trib)/credit):0
 return {gross,credit,count:cards.length,fee,trib:trib*.9-tribFee,dark:(gross-trib)*.9-fee+tribFee}
}
function render(){
 const today=date(),mine=shift(day,seller),daily=people.flatMap((_,i)=>shift(day,i).sales)
 buttons('days',days.map(d=>d+' dic'),day-22,i=>{day=days[i];render()})
 $('sale').hidden=(!practice&&day!==today)||!!mine.closed
 ticket()
 const b=balance(mine.sales)
 $('cut').innerHTML='<h2>'+people[seller]+' · '+day+' dic</h2>'+(mine.closed?'✓ Corte guardado':practice?"Práctica · turno abierto":day!==today?'Consulta · ventas solo el día correspondiente':'Turno abierto')+
 row('Efectivo a dejar en caja','<strong>'+money(b.gross-b.credit)+'</strong>')+row(b.count+' vouchers a guardar',money(b.credit))+row('Mis ventas',money(b.gross))+row('Mi comisión al cierre · 10%',money(b.gross/10))+
 (!mine.closed&&(practice||day<=today)?'<button class="pay" id="close">Generar corte del día</button>':'')+
 '<details><summary>Ventas del día · ambos vendedores · '+money(balance(daily).gross)+'</summary>'+people.map((name,i)=>'<h3>'+name+' · '+money(balance(shift(day,i).sales).gross)+(shift(day,i).closed?' ✓':'')+'</h3>'+shift(day,i).sales.map((x,j)=>row('#'+(j+1)+' · '+(x.card?'Tarjeta':'Efectivo')+'<small>'+x.items.map(t=>t.qty+' × '+esc(t.name)).join(', ')+'</small>',money(x.amount))).join('')).join('')+'</details>'
 if($('close'))$('close').onclick=()=>save(true)
 const all=days.flatMap(d=>people.flatMap((_,i)=>shift(d,i).sales)),full=balance(all,store.fee?.amount)
 const done=practice||today>25||today===25&&people.every((_,i)=>shift(25,i).closed)
 $('summary').innerHTML='<h2>Reparto '+(done?'del evento':'provisional')+' · 22–25 dic</h2>'+row('Venta total',money(full.gross))+row('Darkis',money(full.dark))+row('Tribuna Studio',money(full.trib))+people.map((n,i)=>row(n+' · 10% personal',money(sum(days,d=>balance(shift(d,i).sales).gross)/10))).join('')+row(store.fee?'Terminal · real':'Terminal · estimada 4.06%',money(full.fee))+'<small>La comisión de cada vendedor se descuenta al repartir. El cargo de la terminal se divide según las ventas con tarjeta de cada marca.</small>'+(done&&full.credit?'<button id="fee">Confirmar cargo total de terminal</button>':'')
 if($('fee'))$('fee').onclick=()=>{
 const v=prompt('Cargo real de la terminal en pesos por los cuatro días')
 if(v===null)return
 if(!/^\d+(\.\d{1,2})?$/.test(v)||Number(v)*100>full.credit)return alert('Revisa el importe')
 save(false,Math.round(Number(v)*100))
 }
}
async function save(close,fee){
 if(busy)return
 const d=day,ref=doc(box,fee!=null?'fee':key()),expected=shift(d,seller).sales.length
 const sale={items:cart,amount:total(cart),trib:total(cart.filter(x=>x.jersey)),card,uid,at:Date.now()}
 if(practice!==(date()<22))return location.reload()
 if(!confirm((practice?'PRÁCTICA · ':'')+(fee!=null?'¿Guardar cargo de '+money(fee)+'?':close?'¿Cerrar tu turno del '+d+'? Ya no podrás agregar ventas.':'¿Registrar '+money(sale.amount)+(card?' con tarjeta? Guarda el voucher.':' en efectivo?'))))return
 busy=true;main.inert=true
 try{
 if(practice)writePractice(d,close,fee,sale)
 else await runTransaction(db,async tx=>{
 const prev=(await tx.get(ref)).data()||{sales:[]}
 if(auth.currentUser?.uid!==uid)throw Error()
 if(fee!=null){tx.set(ref,{amount:fee,uid,updated:serverTimestamp()});return}
 if(prev.closed||prev.sales.length!==expected||(!close&&(date()!==d||!sale.amount))||date()<d)throw Error()
 tx.set(ref,{sales:close?prev.sales:[...prev.sales,sale],closed:close,uid,updated:serverTimestamp()})
 })
 if(fee==null){cart=[];card=false}
 $('msg').textContent=close?'Corte guardado':fee!=null?'Cargo actualizado':'Venta registrada · '+money(sale.amount)
 }catch{alert('No se confirmó el registro. Revisa las ventas, la fecha y tu conexión antes de reintentar.')}
 finally{busy=false;main.inert=false;render()}
}
$('charge').onclick=()=>save(false)

const requested=new URLSearchParams(location.search).get('vendedor')
const choice=['0','1'].includes(requested)?Number(requested):null
document.querySelectorAll('[data-person]').forEach(b=>b.onclick=()=>location.href='tianguis.html?v=48&vendedor='+b.dataset.person)
$('switch').onclick=()=>location.href='tianguis.html?v=48'
$('reset').onclick=()=>{if(practice&&confirm('¿Borrar las ventas y cortes de práctica de ambos vendedores en esta pestaña?')){sessionStorage.removeItem(localKey);location.reload()}}
$('google').onclick=async()=>{
 const provider=new GoogleAuthProvider()
 provider.setCustomParameters({prompt:'select_account'})
 try{await signInWithPopup(auth,provider)}catch{$('msg').textContent='No se completó el inicio de sesión.'}
}
function openSeller(){
 $('choose').hidden=true;$('mode').hidden=false;$('reset').hidden=!practice
 $('notice').textContent=practice?'🎄 Práctica · Solo en esta pestaña. Los tickets y cortes no afectan la caja real.':'Caja real · '+people[seller]
 $('msg').textContent=''
 $('who').textContent=people[seller]
 catalog()
}
if(choice===null){
 $('choose').hidden=false
 $('msg').textContent=practice?'Práctica disponible para ambos perfiles. La caja real abre el 22 de diciembre.':'Selecciona tu perfil y usa tu cuenta Google.'
}else if(practice){
 seller=choice;uid='practica';store=readPractice();openSeller();main.hidden=false;render()
}else onAuthStateChanged(auth,user=>{
 stop?.();main.hidden=true;cart=[];store={}
 uid=user?.uid
 seller=['alex.pa.police@gmail.com','alejandropandurorivera@gmail.com'].includes(user?.email?.toLowerCase())?0:user?.email?.toLowerCase()==='pandurojp@gmail.com'?1:-1
 $('mode').hidden=true;$('choose').hidden=false;$('google').hidden=false; if(seller!==choice||!user.emailVerified){$('msg').textContent='Entra desde Administración con la cuenta de Alejandro o Juan Pablo.';return}
 openSeller()
 stop=onSnapshot(box,{includeMetadataChanges:true},snap=>{
 if(snap.metadata.hasPendingWrites)return
 main.hidden=snap.metadata.fromCache
 if(main.hidden){$('msg').textContent='Esperando conexión…';return}
 if(!busy)$('msg').textContent=''
 store=Object.fromEntries(snap.docs.map(x=>[x.id,x.data()]))
 render()
 },()=>{main.hidden=true;$('msg').textContent='No se pudo verificar el acceso. Vuelve a Administración.'})
})
let last=date()
setInterval(()=>{if(practice!==(date()<22))return location.reload();if(date()!==last&&!busy&&!main.hidden){last=date();day=Math.max(22,Math.min(25,last));render()}},15000)
