  const CONFIG={apiKey:'AIzaSyAzpjktTdrIBt-I89ZX98icGEMmhluXlo8',authDomain:'darkis-brownies.firebaseapp.com',projectId:'darkis-brownies',storageBucket:'darkis-brownies.firebasestorage.app',messagingSenderId:'66959378357',appId:'1:66959378357:web:a059509bea57560a243bfc'};
import {initializeApp} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js'
import {getAuth,onAuthStateChanged,GoogleAuthProvider,signInWithPopup} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js'
import {getFirestore,collection,doc,onSnapshot,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js'
const app=initializeApp(CONFIG,'darkis-shared-v12'),auth=getAuth(app),db=getFirestore(app)
const box=collection(db,'users','tianguis-navidad-2026','cuts')
const people=['Alejandro','Juan Pablo'],days=[22,23,24,25]
const menu={
'Regalos':[['Six Pack',185,'6 brownies surtidos'],['Darkis Bites',75,'8 baby brownies'],['Baby Brownies Party Box',145,'20 baby surtidos'],['Biggie Baby Brownies Party Box',290,'48 baby surtidos'],['Frasquito navideño',155,'12 baby brownies']],
'Brownies':['Clásico','Red Velvet','Oreo','M&M’s','Chocolate Intenso'].map(n=>['Brownie '+n,30]).concat([['Protein Brownie',40],['Cake pop · Chocolate amargo',23],['Cake pop · Chocolate blanco',23]]),
'Café':[['Espresso sencillo',30],['Espresso doble',35],['Espresso cortado',40],['Americano',40],['Flat white',55],['Latte',55],['Capuchino',55]],
'Chocolate':[['Amargo Turín',48],['Semi Turín',36],['Blanco Turín',42],['M&M’s',49]].map(([n,p])=>['Chocolate '+n,p,'100 g']),
'Jerseys':[]}
const $=id=>document.getElementById(id),main=document.querySelector('main')
const money=c=>(c/100).toLocaleString('es-MX',{style:'currency',currency:'MXN'})
const date=(ms=Date.now())=>Number(new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Mexico_City'}).format(new Date(ms-6*3600000)).replaceAll('-',''))-20261200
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
const photos=["darkis-0.webp","darkis-1.webp","darkis-2.webp","darkis-3.webp","darkis-4.webp","darkis-5.png","darkis-6.webp","darkis-7.png","darkis-8.png","darkis-9.png","darkis-10.png","darkis-11.png","darkis-12.png","darkis-13.png","darkis-14.jpeg","mms.jpg","protein-brownie.jpg","cake-amargo.jpeg","cake-blanco.jpeg"]
const catalogPhotos={'Regalos':[10,11,12,13,14],'Brownies':[0,1,2,3,4,16,17,18],'Café':[5,5,5,5,5,5,5],'Chocolate':[7,8,9,15]}
function art(i,img,h){
 if(img)return '<img src="'+img+'" alt="'+h+'">'
 const id=catalogPhotos[category]?.[i]
 if(id==null)return '<span class="art" aria-hidden="true">🍫</span>'
 return '<img class="product-photo photo-'+id+'" src="'+photos[id]+'" decoding="async" alt="">'
}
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
const stock={}
shirts.forEach(([name,img,sizes])=>sizes.split(' ').forEach(size=>{
 const id=name+' · '+size
 stock[id]=(stock[id]||0)+1
}))
let correction=null
const historyRow=(x,j,i)=>{
 const title=(x.voided?'Cancelada · ':x.revision?'Editada · ':'')+(x.additional?'Adicional · ':'')+'#'+(j+1)+' · '+(x.card?'Tarjeta':'Efectivo')
 const items=x.items.map(t=>t.qty+' × '+esc(t.name)).join(', ')
 const actions=i===seller&&!x.voided&&!correction?'<nav><button data-edit="'+j+'">Editar</button><button class="danger" data-void="'+j+'">Cancelar venta</button></nav>':''
 return '<div class="'+(x.voided?'voided':'')+'">'+row(title+'<small>'+items+'</small>',money(x.amount))+actions+'</div>'
}
function begin(j,cancel){
 const original=shift(day,seller).sales[j]
 if(busy||correction||!original||original.voided)return
 const target={j,original,day,owner:uid,seller}
 if(cancel)return correct(target,true)
 correction={...target,draft:{cart,card,cash:$('received').value}}
 cart=original.items.map(x=>({...x}));card=original.card;$('received').value=''
 $('msg').textContent=''
 category=cart.some(x=>x.jersey)?'Jerseys':'Regalos'
 catalog();render();$('sale').scrollIntoView()
}
function finishEdit(){
 const draft=correction.draft
 correction=null;cart=draft.cart;card=draft.card;$('received').value=draft.cash
 category='Regalos';catalog()
}
function corrected(data,target,replacement){
 const k=key(target.day,target.seller),prev=data[k],old=prev?.sales[target.j]
 if(!old||old.voided||old.at!==target.original.at||old.uid!==target.original.uid||(old.revision||0)!==(target.original.revision||0))throw Error('La venta cambió. Vuelve a abrirla.')
 const sales=prev.sales.slice()
 sales[target.j]=replacement
 const result={...prev,sales}
 if(!replacement.voided&&replacement.trib&&Object.values(available({...data,[k]:result})).some(n=>n<0))throw Error('Ya no hay suficientes piezas de esa talla.')
 return result
}
async function correct(target,cancel){
 if(busy||!target||(!cancel&&!cart.length))return
 const {original:x,j,day:d,owner,seller:person}=target
 const sale={...x,revision:(x.revision||0)+1,modifiedAt:Date.now(),modifiedBy:owner}
 if(cancel)sale.voided=true
 else Object.assign(sale,{items:cart.map(a=>({...a})),amount:total(cart),trib:total(cart.filter(a=>a.jersey)),card})
 const describe=a=>money(a.amount)+(a.card?' tarjeta':' efectivo')
 const label='Venta #'+(j+1)+' del '+d+' dic · '+describe(x)
 const cardChange=(x.card?x.amount:0)!==(sale.card&&!cancel?sale.amount:0)
 if(!confirm(label+'\n'+x.items.map(a=>a.qty+' × '+a.name).join(', ')+'\n'+(cancel?'¿Cancelar esta venta?':'¿Guardar cambios por '+describe(sale)+'?')+(cardChange?'\nRevisa el cobro o devolución en la terminal.':'')+(shift(d,person).closed?'\nSe actualizará el corte cerrado.':'')))return
 busy=true;main.inert=true
 const k=key(d,person)
 try{
 if(practice){
 const records=readPractice()
 records[k]=corrected(records,target,sale)
 if(cardChange)delete records.fee
 sessionStorage.setItem(localKey,JSON.stringify(records));store=records
 }else{
 const log=doc(collection(db,'users','tianguis-navidad-2026','tasks'))
 await runTransaction(db,async tx=>{
 if(auth.currentUser?.uid!==owner||uid!==owner||seller!==person)throw Error('Verifica tu sesión.')
 const records={}
 for(const dateId of days)for(const who of [0,1]){
 const id=key(dateId,who)
 records[id]=(await tx.get(doc(box,id))).data()
 }
 const result=corrected(records,target,sale)
 const feeRef=doc(box,'fee')
 if(cardChange&&(await tx.get(feeRef)).data()?.amount!=null)tx.update(feeRef,{amount:null,updated:serverTimestamp(),review:true})
 tx.set(log,{shift:k,index:j,before:x,after:sale,uid:owner,updated:serverTimestamp()})
 tx.set(doc(box,k),{...result,updated:serverTimestamp()})
 })
 }
 if(!cancel)finishEdit()
 $('msg').textContent=label+(cancel?' cancelada':' actualizada')+(cardChange?' · Revisa la terminal.':'')
 }catch(e){alert(e.message||'No se confirmó el cambio. Revisa el historial.')}
 finally{busy=false;main.inert=false;render()}
}
$('discard').onclick=()=>{finishEdit();render()}

function available(data,basket=[]){
 const left={...stock}
 function subtract(item){if(item.sku in left)left[item.sku]-=item.qty}
 for(const d of days)for(const i of [0,1])for(const sale of data[key(d,i)]?.sales||[])if(!sale.voided&&!(correction&&data===store&&d===correction.day&&i===seller&&sale===shift(d,i).sales[correction.j]))sale.items.forEach(subtract)
 basket.forEach(subtract)
 return left
}
let editing='',pendingImage='',photoRevision=0
function photoButtons(){
 if(practice)return
 const group=category
 Array.from($('products').children).forEach((b,i)=>{
 const name=(group==='Jerseys'?shirts:menu[group])[i][0]
 const id='photo-'+group+'-'+name
 const src=store[id]?.image
 if(src?.startsWith('data:image/jpeg;base64,')){
 const img=new Image()
 img.alt='';img.src=src;img.className='product-photo'
 b.firstElementChild.replaceWith(img)
 }
 const wrap=document.createElement('div'),edit=document.createElement('button')
 wrap.className='product-wrap'
 b.replaceWith(wrap);wrap.append(b,edit)
 edit.className='photo-btn'
 edit.textContent=b.querySelector('img')?'📷':'📷 Añadir foto'
 edit.setAttribute('aria-label','Actualizar foto de '+name)
 edit.onclick=()=>{
 editing=id;pendingImage='';photoRevision++
 $('photoName').textContent=name
 $('preview').hidden=!b.querySelector('img')
 if(b.querySelector('img'))$('preview').src=b.querySelector('img').src
 $('photoNote').textContent=''
 $('uploadPhoto').disabled=true
 $('photoEditor').showModal()
 }
 })
}
for(const id of ['camera','gallery'])$(id).onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 e.target.value=''
 const rev=++photoRevision
 $('uploadPhoto').disabled=true
 $('photoNote').textContent='Preparando foto…'
 const url=URL.createObjectURL(file)
 try{
 const img=new Image();img.src=url;await img.decode()
 if(rev!==photoRevision)return
 const canvas=document.createElement('canvas'),size=Math.min(img.naturalWidth,img.naturalHeight)
 canvas.width=canvas.height=Math.min(720,size)
 canvas.getContext('2d').drawImage(img,(img.naturalWidth-size)/2,(img.naturalHeight-size)/2,size,size,0,0,canvas.width,canvas.height)
 pendingImage=canvas.toDataURL('image/jpeg',.82)
 if(pendingImage.length>850000)pendingImage=canvas.toDataURL('image/jpeg',.58)
 $('preview').src=pendingImage;$('preview').hidden=false
 $('uploadPhoto').disabled=false;$('photoNote').textContent=''
 }catch{if(rev===photoRevision)$('photoNote').textContent='No se pudo abrir la imagen. Prueba con JPG o PNG.'}
 finally{URL.revokeObjectURL(url)}
}
$('uploadPhoto').onclick=async()=>{
 const id=editing,image=pendingImage,owner=uid
 if(!image||!owner||main.hidden)return
 $('photoEditor').inert=true;$('photoNote').textContent='Guardando…'
 try{
 await runTransaction(db,async tx=>{
 if(auth.currentUser?.uid!==owner)throw Error()
 tx.set(doc(box,id),{image,uid:owner,updated:serverTimestamp()})
 })
 $('photoEditor').close()
 $('msg').textContent='Foto actualizada'
 }catch{$('photoNote').textContent='No se guardó. Revisa tu conexión e inténtalo otra vez.'}
 finally{$('photoEditor').inert=false}
}
function dateBar(today){
 const normal=day===today
 $('dateLabel').textContent=(normal?'Hoy · ':'Venta del ')+day+' de diciembre'
 $('dateLabel').style.color=normal?'':'#ad392a'
 buttons('days',days.map(d=>d+' dic'),day-22,i=>{
 day=days[i];$('dates').open=false;render()
 })
}

function jerseyList(){
 const left=available(store,cart)
 const qty=i=>[...new Set(shirts[i][2].split(' '))].map(size=>[size,left[shirts[i][0]+' · '+size]])
 $('extra').innerHTML='<strong>'+sum(Object.values(left),v=>v)+' disponibles</strong> · 33 modelos<br><input id="searchShirt" type="search" placeholder="Buscar equipo o modelo" aria-label="Buscar modelo">'
 $('products').before($('extra'))
 const norm=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 buttons('products',shirts.map(([name,img],i)=>{
 const sizes=qty(i).filter(x=>x[1]>0)
 return (img?'<img class="shirt" src="tribuna-'+img+'.jpg" alt="">':'<span class="art">👕</span>')+name+'<small>'+ (sizes.map(([s,n])=>s+' × '+n).join(' · ')||'Agotada')+'</small><b>$450 / $500</b>'
 }),-1,i=>{
 const name=shirts[i][0],dialog=$('chooseSize')
 $('model').textContent=name
 $('sizes').innerHTML=qty(i).filter(x=>x[1]>0).map(([s,n])=>'<option value="'+s+'">'+s+' · '+n+' disponibles</option>').join('')
 if(!$('sizes').value)return
 dialog.querySelectorAll('[data-price]').forEach(b=>b.onclick=()=>{
 const sku=name+' · '+$('sizes').value
 dialog.close()
 if(!(available(store,cart)[sku]>0))return alert('Talla agotada')
 add(sku+' · '+b.dataset.type,Number(b.dataset.price),sku)
 })
 dialog.showModal()
 })
 photoButtons()
 const filter=()=>Array.from($('products').children).forEach((b,i)=>{
 ;(b.querySelector('button')||b).disabled=!qty(i).some(x=>x[1]>0)
 b.style.display=norm(shirts[i][0]).includes(norm($('searchShirt').value))?'':'none'
 })
 $('searchShirt').oninput=filter;filter()
}

function catalog(){
 const cats=Object.keys(menu)
 buttons('tabs',cats,cats.indexOf(category),i=>{category=cats[i];catalog()})
 $('extra').innerHTML=category==='Café'?'<label>Jarabe por bebida <select id="syrup"><option value="">Sin jarabe</option>'+['Vainilla','Rompope','Caramelo','Avellana','Crema Irlandesa'].map(x=>'<option value="'+x+'">'+x+' +$15</option>').join('')+'</select></label>': ''
 if(category==='Jerseys')return jerseyList()
 const list=menu[category]
 buttons('products',list.map(([n,p,h,img],i)=>art(i,img,h)+n+'<small>'+(h||'')+'</small><b>$'+p+'</b>'),-1,i=>{
 const [name,p]=list[i],extra=$('syrup')?.value
 add(name+(extra?' + '+extra:''),p+(extra?15:0))
 if(extra)$('syrup').value=''
 })
 if($('syrup'))$('products').before($('extra'))
}
function add(name,p,sku=''){
 const item=cart.find(x=>x.name===name)
 if(item)item.qty++
 else cart.push({sku,name,price:p*100,qty:1,jersey:category==='Jerseys'})
 ticket()
}
const total=xs=>sum(xs,x=>x.price*x.qty)
function updateChange(){
 const raw=$('received').value.trim().replace(',','.')
 const paid=/^\d{1,8}(\.\d{1,2})?$/.test(raw)?Math.round(Number(raw)*100):null
 const diff=paid-total(cart)
 const active=!card&&!!raw
 $('change').textContent=!active?'':paid===null?'Revisa la cantidad':diff<0?'Faltan '+money(-diff):'Cambio '+money(diff)
 $('change').style.color=active&&(paid===null||diff<0)?'#a03525':'#10523f'
 $('charge').disabled=busy||!cart.length||(active&&(paid===null||diff<0))
 return active&&diff>=0?money(diff):''
}
$('received').oninput=updateChange
buttons('bills',['$500','$200','$100','$50','Otra cantidad'],-1,i=>{
 $('received').value=['500','200','100','50',''][i]
 if(i===4)$('received').focus()
 updateChange()
})
function ticket(){
 if(category==='Jerseys')jerseyList()
 $('lines').innerHTML=cart.map(x=>'<div class="row"><span>'+esc(x.name)+'<small>'+money(x.price*x.qty)+'</small></span><button>−</button>'+x.qty+'<button>+</button></div>').join('')||'Elige un producto'
 $('lines').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{if(!busy){const sku=cart[i>>1].sku;if(i%2&&sku&&available(store,cart)[sku]<=0)return alert("Talla agotada");cart[i>>1].qty+=i%2?1:-1;cart=cart.filter(x=>x.qty);ticket()}})
 buttons('methods',['Efectivo','Tarjeta'],+card,i=>{card=!!i;ticket()})
 $('charge').textContent=(correction?'Guardar cambios · ':'Registrar ')+money(total(cart))

 $('cash').hidden=card||!cart.length
 if(card||!cart.length)$('received').value=''
 updateChange()
 $('jump').textContent=cart.length?'Ver ticket · '+money(total(cart)):''
}
function balance(sales,actual){
 sales=sales.filter(x=>!x.voided)
 const gross=sum(sales,x=>x.amount),cards=sales.filter(x=>x.card),credit=sum(cards,x=>x.amount)
 const trib=sum(sales,x=>x.trib),fee=actual??Math.round(credit*406/10000)
 const tribFee=credit?Math.round(fee*sum(cards,x=>x.trib)/credit):0
 return {gross,credit,count:cards.length,fee,commission:trib/10+(gross-trib)*.15,trib:trib*.9-tribFee,dark:(gross-trib)*.85-fee+tribFee}
}
async function reopenShift(){
 if(busy||correction)return
 const d=day,person=seller,owner=uid,id=key(d,person),before=shift(d,person)
 if(!before.closed||!days.includes(d))return
 if(!confirm('¿Deshacer el corte de '+people[person]+' del '+d+' de diciembre? Se conservarán todas las ventas y podrás volver a cerrar el turno.'))return
 busy=true;main.inert=true
 try{
 if(practice){
 const records=readPractice()
 records[id]={...records[id],closed:false}
 sessionStorage.setItem(localKey,JSON.stringify(records));store=records
 }else{
 const ref=doc(box,id)
 await runTransaction(db,async tx=>{
 const current=(await tx.get(ref)).data()
 if(!owner||owner!==auth.currentUser?.uid||person!==seller||!current?.closed||!current.updated?.isEqual(before.updated))throw Error('El corte cambió. Revisa el turno.')
 tx.update(ref,{closed:false,updated:serverTimestamp(),reopenHistory:[...(current.reopenHistory||[]),{by:owner,at:Date.now(),previousUpdate:current.updated,salesCount:current.sales.length}]})
 })
 }
 $('msg').textContent='Turno del '+d+' de diciembre reabierto.'
 }catch(e){alert('No se pudo reabrir el turno. '+e.message)}
 finally{busy=false;main.inert=false;render()}
}

const giftMenu=[...Object.values(menu).flat(),['Vaso de leche',30]]
function renderGifts(){
 const entries=(store.gifts?.entries||[]).filter(x=>x.day===day)
 const open=$('giftList')?.open, prior=$('giftItem')?.value,qty=$('giftQty')?.value
 $('gifts').innerHTML='<details id="giftList"><summary>Cortesías · '+day+' dic · '+money(total(entries))+'</summary>'+
 entries.map(x=>row(x.qty+' × '+esc(x.name),money(x.qty*x.price))).join('')+
 '<p>Sin cobro ni comisión</p><select aria-label="Producto de cortesía" id="giftItem">'+giftMenu.map(([n,p],i)=>'<option value="'+i+'">'+esc(n)+' · $'+p+'</option>').join('')+'</select><p><input aria-label="Cantidad" id="giftQty" type="number" min="1" max="99" value="1"> <button id="giftAdd">Agregar cortesía</button></p></details>'
 $('giftList').open=!!open
 if(prior!=null){$('giftItem').value=prior;$('giftQty').value=qty}
 $('giftAdd').onclick=async()=>{
 const [name,p]=giftMenu[+$('giftItem').value],qty=+$('giftQty').value
 if(!Number.isInteger(qty)||qty<1||qty>99)return alert('Revisa la cantidad')
 if(busy||!confirm('¿Dar '+qty+' × '+name+' de cortesía el '+day+' dic?'))return
 const item={name,price:p*100,qty,day,uid,at:Date.now(),seller}
 busy=true;main.inert=true
 try{
 if(practice){store.gifts={entries:[...(store.gifts?.entries||[]),item]};sessionStorage.setItem(localKey,JSON.stringify(store))}
 else await runTransaction(db,async tx=>{
 const ref=doc(box,'gifts'),prev=(await tx.get(ref)).data()||{entries:[]}
 if(auth.currentUser?.uid!==item.uid)throw Error()
 tx.set(ref,{...prev,entries:[...prev.entries,item],uid,updated:serverTimestamp()})
 })
 $('giftQty').value=1
 }catch{alert('No se confirmó la cortesía. Revisa el listado.')}
 finally{busy=false;main.inert=false;render()}
 }
}
function renderFinal(full){
 const settled=store.fee?.booth===50000
 if(!settled){
 if(seller===0&&!practice&&date()>25){
 const b=document.createElement('button')
 b.textContent='Conciliar cortes · 2×1 $173, terminal $38.57 y puesto $500'
 b.onclick=finishEvent
 $('summary').append(b)
 }
 return
 }
 const split=(d,i)=>balance((d?[d]:days).flatMap(x=>shift(x,i).sales))
 const report=d=>'<h3>'+(d?d+' dic':'Todo el tianguis')+' · '+money(sum([0,1],i=>split(d,i).gross))+'</h3>'+people.map((n,i)=>{
 const x=split(d,i)
 return row(n,money(x.gross))+row('Comisión',money(x.commission))+row('Efectivo tras comisión',money(x.gross-x.credit-x.commission))
 }).join('')
 $('summary').insertAdjacentHTML('beforeend',row('Puesto incluido · Darkis a Tribuna',money(50000))+row('Depósitos netos',money(full.credit-full.fee))+'<details><summary>Ventas y comisiones por día</summary>'+days.map(report).join('')+report(null)+'</details>')
 const a=split(null,0),j=split(null,1)
 const caja=full.dark-50000,bank=full.credit-full.fee
 const net=a.gross-a.credit-a.commission+bank-caja
 $('summary').insertAdjacentHTML('beforeend','<h3>Liquidación · depósitos en Darkis</h3>'+row('Alejandro → caja Darkis',money(caja))+row('Juan Pablo → caja Tribuna',money(j.gross-j.credit-j.commission))+row(net>=0?'Alejandro → Tribuna':'Tribuna → Alejandro',money(Math.abs(net)))+'<small>El cruce incluye los depósitos y el puesto. Importes antes de realizar entregas.</small>')
}
async function finishEvent(){
 if(busy||seller!==0||practice||date()<=25||!confirm('¿Cerrar los turnos restantes, agregar $173 en efectivo a Alejandro el 25 y aplicar $38.57 de terminal y $500 del puesto al reparto?'))return
 const owner=uid,at=Date.now()
 busy=true;main.inert=true
 try{
 await runTransaction(db,async tx=>{
 const feeRef=doc(box,'fee'),prev=(await tx.get(feeRef)).data()||{}
 if(prev.booth!=null||prev.amount!=null&&prev.amount!==3857)throw Error('Revisa el reparto anterior')
 const cuts=[],cards=[],expected=[[242000,232000],[328600,269000],[477900,423300],[0,0]]
 for(const d of days)for(const i of [0,1]){
 const ref=doc(box,key(d,i)),old=(await tx.get(ref)).data()
 if(!old&&d!==25)throw Error('Falta un turno')
 const data=old||{sales:[],uid:owner,seller:i}
 if(balance(data.sales).gross!==expected[d-22][i]||data.sales.some(x=>x.promo58))throw Error('El corte cambió')
 for(const x of data.sales)if(!x.voided&&x.card)cards.push([d,i,x.amount,x.trib].join('-'))
 if(d===25&&i===0){
 const add=items=>data.sales.push({items,amount:total(items),card:false,trib:0,saleDay:25,at:at+data.sales.length,uid:owner,additional:!!data.closed,promo58:true})
 const line=(name,price,qty=1)=>({sku:'',name:name+' · 2×1',price,qty,jersey:false})
 add([line('Cake pop · Chocolate amargo',1150),line('Cake pop · Chocolate blanco',1150)])
 add([line('Darkis Bites',3750,4)])
 }
 if(!data.closed||d===25&&i===0)cuts.push([ref,data])
 }
 if(cards.join()!=='23-1-45000-45000,24-0-50000-50000'||!owner||auth.currentUser?.uid!==owner||seller!==0)throw Error('Revisa los vouchers y la sesión')
 for(const [ref,data] of cuts)tx.set(ref,{...data,closed:true,closedBy:owner,updated:serverTimestamp()})
 tx.set(feeRef,{...prev,amount:3857,booth:50000,netDeposits:[43173,47970],uid:owner,updated:serverTimestamp()})
 })
 }catch(e){$('msg').textContent='No se completó el cierre. '+e.message}
 finally{busy=false;main.inert=false;render()}
}

function render(){
 renderGifts()
 const today=date(),mine=shift(day,seller),daily=people.flatMap((_,i)=>shift(day,i).sales)
 dateBar(today)
 $('dates').hidden=!!correction
 $('discard').hidden=!correction
 $('saleTitle').textContent=correction?'Editar venta #'+(correction.j+1)+' · '+day+' dic':'Nueva venta'
 $('sale').hidden=!correction&&((!practice&&today>25)||!!mine.closed&&day>=today)
 const expanded=$('history')?.open

 ticket()
 const b=balance(mine.sales)
 $('cut').innerHTML='<h2>'+people[seller]+' · '+day+' dic</h2>'+(mine.closed?'✓ Corte guardado'+(day<today&&today<=25?' · Las ventas adicionales actualizan el total.':''):practice?"Práctica · turno abierto":day!==today?'Fecha seleccionada':'Turno abierto')+
 row('Efectivo a dejar en caja','<strong>'+money(b.gross-b.credit)+'</strong>')+row(b.count+' vouchers a guardar',money(b.credit))+row('Mis ventas',money(b.gross))+row('Mi comisión · Darkis 15% · Tribuna 10%',money(b.commission))+
 (!correction&&mine.closed&&(practice||today<=25)?'<button class="pay" id="reopen">Deshacer corte</button>':'')+
 (!correction&&!mine.closed&&(practice||day<=today)?'<button class="pay" id="close">Generar corte del día</button>':'')+
 '<details id="history"><summary>Ventas del día · ambos vendedores · '+money(balance(daily).gross)+'</summary>'+people.map((name,i)=>'<h3>'+name+' · '+money(balance(shift(day,i).sales).gross)+(shift(day,i).closed?' ✓':'')+'</h3>'+shift(day,i).sales.map((x,j)=>historyRow(x,j,i)).join('')).join('')+'</details>'
 if(expanded)$('history').open=true
 $('history').querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>begin(+b.dataset.edit,false))
 $('history').querySelectorAll('[data-void]').forEach(b=>b.onclick=()=>begin(+b.dataset.void,true))
 if($('reopen'))$('reopen').onclick=reopenShift
 if($('close'))$('close').onclick=()=>save(true)
 const all=days.flatMap(d=>people.flatMap((_,i)=>shift(d,i).sales)),full=balance(all,store.fee?.amount)
 const done=practice||today>25||today===25&&people.every((_,i)=>shift(25,i).closed)
 $('summary').innerHTML='<h2>Reparto '+(done?'del evento':'provisional')+' · 22–25 dic</h2>'+row('Venta total',money(full.gross))+row('Cortesías · sin cobro',money(total(store.gifts?.entries||[])))+row('Darkis',money(full.dark-(store.fee?.booth||0)))+row('Tribuna Studio',money(full.trib+(store.fee?.booth||0)))+people.map((n,i)=>row(n+' · comisión',money(sum(days,d=>balance(shift(d,i).sales).commission)))).join('')+row(store.fee?.amount!=null?'Terminal · real':store.fee?.review?'Terminal · reconfirmar':'Terminal · 4.06%',money(full.fee))+(done&&full.credit&&store.fee?.amount==null?'<button id="fee">Confirmar cargo total de terminal</button>':'')
 renderFinal(full)
 if($('fee'))$('fee').onclick=()=>{
 const v=prompt('Cargo real de la terminal en pesos por los cuatro días')
 if(v===null)return
 if(!/^\d+(\.\d{1,2})?$/.test(v)||Number(v)*100>full.credit)return alert('Revisa el importe')
 save(false,Math.round(Number(v)*100))
 }
}
async function save(close,fee){
 if(busy)return
 if(day===last&&last!==date()&&days.includes(date())){day=last=date();render();return alert("Cambió el día a las 6 a. m. Revisa la fecha y vuelve a confirmar.")}
 const d=day,ref=doc(box,fee!=null?'fee':key()),expected=shift(d,seller).sales.length
 const sale={saleDay:d,additional:!!shift(d,seller).closed,items:cart,amount:total(cart),trib:total(cart.filter(x=>x.jersey)),card,uid,at:Date.now()}
 if(!close&&fee==null&&Object.values(available(store,cart)).some(n=>n<0))return alert('Revisa las tallas agotadas')
 if(practice!==(date()<22))return location.reload()
 if(!confirm((practice?'PRÁCTICA · ':'')+(fee!=null?'¿Guardar cargo de '+money(fee)+'?':close?'¿Cerrar tu turno del '+d+'? Podrás reabrirlo con Deshacer corte.':'¿Registrar '+money(sale.amount)+' el '+d+' de diciembre'+(sale.additional?' como adicional al corte cerrado':'')+(card?' con tarjeta? Guarda el voucher.':' en efectivo?'))))return
 busy=true;main.inert=true
 try{
 if(practice)writePractice(d,close,fee,sale)
 else await runTransaction(db,async tx=>{
 const prev=(await tx.get(ref)).data()||{sales:[]}
 if(auth.currentUser?.uid!==uid)throw Error()
 if(fee!=null){tx.set(ref,{...(store.fee||{}),amount:fee,uid,updated:serverTimestamp()});return}
 if((prev.closed&&(close||d>=date()))||!!prev.closed!==sale.additional||prev.sales.length!==expected||(!close&&(date()>25||!sale.amount))||!days.includes(d))throw Error()
 if(!close&&sale.trib){
 const records={}
 for(const dayId of days)for(const person of [0,1]){
 const id=key(dayId,person)
 records[id]=(await tx.get(doc(box,id))).data()
 }
 if(Object.values(available(records,sale.items)).some(n=>n<0))throw Error('Stock agotado')
 }
 tx.set(ref,{...prev,...(prev.closed?{originalCount:prev.originalCount??prev.sales.length}:{}),sales:close?prev.sales:[...prev.sales,sale],closed:close||!!prev.closed,uid,updated:serverTimestamp()})
 })
 const change=fee==null&&!close?updateChange():'';if(fee==null){cart=[];card=false;if(!close&&days.includes(date()))day=date()}
 $('msg').textContent=close?'Corte guardado':fee!=null?'Cargo actualizado':'Venta del '+d+' dic registrada · '+money(sale.amount)+(change?' · Cambio '+change:'')
 }catch{alert('No se confirmó el registro. Revisa las ventas, la fecha y tu conexión antes de reintentar.')}
 finally{busy=false;main.inert=false;render()}
}
$('charge').onclick=()=>correction?correct(correction,false):save(false)

const requested=new URLSearchParams(location.search).get('vendedor')
const choice=['0','1'].includes(requested)?Number(requested):null
document.querySelectorAll('[data-person]').forEach(b=>b.onclick=()=>location.href='tianguis.html?v=58&vendedor='+b.dataset.person)
$('switch').onclick=()=>location.href='tianguis.html?v=58'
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
 stop?.();correction=null;main.hidden=true;cart=[];store={}
 uid=user?.uid
 seller=['alex.pa.police@gmail.com','alejandropandurorivera@gmail.com'].includes(user?.email?.toLowerCase())?0:user?.email?.toLowerCase()==='pandurojp@gmail.com'?1:-1
 $('mode').hidden=true;$('choose').hidden=false;$('google').hidden=false; if(seller!==choice||!user.emailVerified){$('msg').textContent='Entra desde Administración con la cuenta de Alejandro o Juan Pablo.';return}
 openSeller()
 stop=onSnapshot(box,{includeMetadataChanges:true},snap=>{
 if(snap.metadata.hasPendingWrites)return
 main.hidden=snap.metadata.fromCache
 if(main.hidden){$('msg').textContent='Esperando conexión…';return}
 if(!busy)$('msg').textContent=''
 const changed=snap.docChanges({includeMetadataChanges:true}).some(c=>c.doc.id.startsWith("photo-"))
 store=Object.fromEntries(snap.docs.map(x=>[x.id,x.data()]))
 if(changed&&category!=="Jerseys")catalog()
 render()
 },()=>{main.hidden=true;$('msg').textContent='No se pudo verificar el acceso. Vuelve a Administración.'})
})
let last=date()
setInterval(()=>{if(practice!==(date()<22))return location.reload();if(date()!==last&&!correction&&!busy&&!main.hidden){last=date();day=Math.max(22,Math.min(25,last));render()}},15000)

