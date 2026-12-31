(()=>{
const money=n=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(n/100),date=d=>new Date(d+'T12:00:00Z').toLocaleDateString('es-MX',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}),sum=(a,k)=>a.reduce((n,x)=>n+x[k],0),key='darkis-informes-ruta-2026-v1'

function ftFee(t,name){
 if(t.mode==='cash'||!window.DarkisPricing.isFT(name)||!(t.chargeCents>t.receivedCents))return 0
 if(!Number.isSafeInteger(t.darkisChargeCents))return null
 const already=t.paymentMethod==='cash'?t.receivedCents-t.cashDarkisCents:0
 return Math.max(0,t.chargeCents-t.darkisChargeCents-already)
}
function group(rows,extras){
 const byDay=new Map(),seen=new Set()
 function day(d){if(!byDay.has(d))byDay.set(d,{date:d,paid:0,received:0,due:0,spent:0,added:0,notes:[]});return byDay.get(d)}
 for(let x of rows){
 if(!x.date||x.deleted||seen.has(x.id)||!x.id)continue
 seen.add(x.id)
 let y=day(x.date),t=x.trade
 if(x.customerName)(y.shops??=[]).push({title:x.customerName,amount:t?t.chargeCents:Math.round(x.total*100)})
 y.paid+=Number(x.paid||0)
 if(t){
 y.received+=(t.paymentMethod==='cash'?Number(t.receivedCents):0)-Number(t.cashOut||0)
 const fee=ftFee(t,x.customerName);if(fee===null)y.unpriced=true;if(fee)y.ft=(y.ft||0)+fee; y.due+=Number(t.cashDarkisCents)-fee
 let pending=t.chargeCents-t.receivedCents
 if(t.mode!=='cash'&&pending>0)y.notes.push({title:x.customerName||'Sin nombre',net:pending,gross:t.grossCents||t.chargeCents,discount:t.exchangeCents||0,number:t.noteNumber||''})
 }else{y.received+=Math.round(x.total*100);y.due+=Math.round(x.darkisIncome*100)}
 }
 for(let x of extras){let y=day(x.date);y.spent+=x.spent;y.added+=x.added}
 return [...byDay.values()].filter(y=>y.paid||y.notes.length||y.received||y.spent||y.added||y.due).sort((a,b)=>a.date.localeCompare(b.date))
}
async function image(rows){
 if(rows.some(d=>d.unpriced))throw Error('Falta la tarifa de una nota FT. Revisa las fechas seleccionadas.');const notes=rows.flatMap(y=>y.notes.map(n=>({...n,date:y.date}))),due=sum(rows,'due'),received=sum(rows,'received'),spent=sum(rows,'spent'),added=sum(rows,'added'),net=due-spent+added
 if(!Number.isSafeInteger(net)||!Number.isSafeInteger(received))throw Error('Faltan datos de cobro. Revisa las visitas.')
 const c=document.createElement('canvas');c.width=1080;c.height=1360+rows.reduce((n,d)=>n+(!d.partial&&d.shops?.length?d.shops.length*50+75:0),0)+rows.length*80+notes.length*91
 const g=c.getContext('2d'),ink='#432d24',blue='#087eae',muted='#677f89',white='#ffffff'
 function rect(y,h,color){g.fillStyle=color;g.fillRect(0,y,c.width,h)}
 function label(s,x,y,size,color=ink,right=false,bold=false,max=945){g.fillStyle=color;g.font=(bold?'700 ':'500 ')+size+'px Arial,sans-serif';g.textAlign=right?'right':'left';g.fillText(s,x,y,max)}
 function line(s,v,y){label(s,64,y,32);label(money(v||0),1016,y,34,ink,true,true)}

 const credit=sum(notes,'net'),total=received+credit
 if(!Number.isSafeInteger(total))throw Error('Revisa los importes de las notas.')
 rect(0,c.height,'#fff9ef');rect(0,270,blue)
 let logo=new Image();logo.src='./logo.png'
 try{await logo.decode();let scale=Math.min(328/logo.width,150/logo.height);g.drawImage(logo,64,20,logo.width*scale,logo.height*scale)}catch{label('Darkis',64,130,82,white,false,true)}
 label('REPORTE DE RUTA',64,220,33,white,false,true)
 label('Entrega a Ana Rosa',64,340,48,'#783f29',false,true)
 label(date(rows[0].date)+(rows.length>1?'  —  '+date(rows.at(-1).date):''),64,389,27,muted)
 label('VENTAS POR DÍA',64,467,28,blue,false,true);if(rows.some(d=>d.partial))label('* Solo diferencia pendiente',1016,467,26,muted,true)
 let y=526
 for(let [i,k] of ['Fecha','Piezas','Efectivo','Crédito','Total'].entries())label(k,[64,366,575,780,1016][i],y,28,muted,i>0)
 for(let d of rows){y+=80;let cr=sum(d.notes,'net');label(date(d.date)+(d.partial?' *':''),64,y,29,ink,false,false,216);label(d.paid,366,y,30,ink,true);[d.received,cr,d.received+cr].forEach((v,i)=>label(money(v),[575,780,1016][i],y,30,ink,true,i===2,190))}
 y+=80;label('TOTAL DE RUTA',64,y,34,blue,false,true);label(money(total),1016,y,42,blue,true,true)
 y+=72;line('Cobrado en efectivo',received,y);const ft=rows.reduce((a,d)=>a+(d.ft||0),0);line('Comisión de efectivo',due+ft-received,y+=54);if(ft)line('Comisión de notas FT',-ft,y+=54);if(added)line('Otros cobros de Darkis',added,y+=54);if(spent)line('Gastos de ruta',-spent,y+=54)
 y+=80;label('NOTAS POR COBRAR ('+notes.length+')',64,y,28,blue,false,true);label(money(credit),1016,y,34,blue,true,true)
 y+=4
 for(let n of notes){y+=91;label(date(n.date)+'   ·   '+n.title+(n.number?'   #'+n.number:''),64,y-30,30,ink,false,true,706);label(money(n.net),1016,y-30,33,ink,true,true);label('Nota '+money(n.gross)+(n.discount?'   −   '+money(n.discount)+' de ajuste':'')+(n.gross-n.discount-n.net?'   ·   Abono '+money(n.gross-n.discount-n.net):''),64,y+3,25,muted)}

 for(const d of rows)if(!d.partial&&d.shops?.length){
 y+=72;label('VISITAS · '+date(d.date).toUpperCase(),64,y,28,blue,false,true)
 for(const x of d.shops){y+=50;label(x.title,64,y,28,ink,false,false,730);label(money(x.amount),1016,y,29,ink,true)}
 }
 y+=48;g.fillStyle='#ff6327';g.fillRect(52,y,976,98)
 label(net<0?'REEMBOLSO DE RUTA':'A ENTREGAR EN EFECTIVO',76,y+61,31,white,false,true)
 label(money(Math.abs(net)),997,y+64,42,white,true,true)
 label(rows.some(d=>d.provisional)?'Provisional · Incluye una venta sin sincronizar.':'Este reporte no confirma la recepción del efectivo.',64,y+162,26,muted)
 let out=document.createElement('canvas');out.width=1080;out.height=y+210;out.getContext('2d').drawImage(c,0,0);return out
}

function view(clients){
 let rows=[]
 try{rows=JSON.parse(localStorage.getItem('darkis_v12_contributions')||'[]')}catch{}
 if(!Array.isArray(rows))return clients
 const seen=new Set(clients.flatMap(c=>c.sales.map(s=>String(s.id)))),extra=new Map()
 const norm=s=>String(s||'').trim().toLowerCase()
 for(const x of rows){
 if(!x?.id||x.deleted||x.saleArea!=='route'||x.actorProfileId!=='repartidor'||!x.date||seen.has(String(x.id)))continue
 let matches=clients.filter(c=>c.id===x.customerId)
 if(!matches.length)matches=clients.filter(c=>norm(c.name)===norm(x.customerName))
 if(matches.length!==1)continue
 const c=matches[0]
 seen.add(String(x.id))
 if(!extra.has(c))extra.set(c,[])
 extra.get(c).push({...x,assignedEmployeeId:'',inventoryTracked:false})
 }
 return clients.map(c=>extra.has(c)?{...c,sales:c.sales.concat(extra.get(c)),lastAttention:[c.lastAttention,...extra.get(c).map(x=>x.date)].filter(Boolean).sort().at(-1)}:c)
}
const paidKey=key+'-entregas'
function difference(d,p){
 if(!p)return d
 const r={...d,partial:true},old=p.notes.slice()
 for(const k of ['paid','received','due','added','spent','ft'])r[k]=(d[k]||0)-(p[k]||0)
 r.notes=d.notes.filter(n=>{const i=old.findIndex(x=>x.title===n.title&&x.number===n.number&&x.net===n.net);if(i<0)return true;old.splice(i,1);return false})
 if(p.review||old.length||r.paid<0||r.received<0)r.review=true
 return r
}
function open(get){
 let days=get().filter(d=>d.date<=(typeof todayISO==='function'?todayISO():today())),history={}
 try{history=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
 
 const state=localStorage.getItem(paidKey),paid=JSON.parse(state||'{}')
 let root=document.createElement('dialog');root.style='border:0;border-radius:20px;width:min(460px,94vw);max-height:90dvh;overflow:auto;padding:20px;color:#173244;background:white;font:16px system-ui'
 root.innerHTML='<style>.rpt72 button{border:0;padding:12px;border-radius:12px;background:#087eae;color:white;margin:4px;font:600 15px system-ui}.rpt72 label{display:flex;gap:10px;align-items:center;padding:10px 2px;border-bottom:1px solid #deebef}.rpt72 input{width:21px;height:21px;accent-color:#087eae}.rpt72 summary{padding:14px 0;cursor:pointer}</style><button style="float:right" aria-label="Cerrar reporte">×</button><h2>Entrega a Ana Rosa</h2><div class="pend"></div><details><summary>Fechas anteriores o incluidas</summary><div class="old"></div></details><small>Entregas de este dispositivo. Generar una imagen no confirma el pago.</small><p class="msg"></p><button class="build">Generar imagen</button><div class="result"></div>'
 root.className='rpt72';document.body.append(root);root.onclose=()=>root.remove();root.querySelector('button').onclick=()=>root.close()
 let result=root.querySelector('.result'),msg=root.querySelector('.msg'),pending=0,inputs=[]
 
 let pairedDevice=false
 try{
 const receipts=window.DarkisDelivery.apReceipts?.()
 if(receipts){
 pairedDevice=true
 for(const d of days){
 const r=receipts[d.date]
 if(!r||paid[d.date])continue
 const p=JSON.parse(history[d.date]||'null')
 if(p&&p.due-p.spent+p.added===r[2]&&p.received-p.due===r[3])paid[d.date]=p
 else if(d.due-d.spent+d.added===r[2]&&d.received-d.due===r[3])paid[d.date]=d
 else paid[d.date]={...d,notes:[],paid:0,due:r[2],received:r[2]+r[3],added:0,spent:0,review:true}
 }
 }
 }catch{if(window.DarkisDelivery.apReceipts){alert('Conecta Repartidor a Firebase para comprobar las entregas de AP OS.');root.remove();return}}
 const previous=days.filter(d=>history[d.date]&&!paid[d.date]&&d.date>'2026-12-26').map(d=>JSON.parse(history[d.date]))
 if(previous.length&&!pairedDevice){
 const prior=document.createElement('button')
 prior.textContent='Registrar entrega anterior · '+money(sum(previous,'due')+sum(previous,'added')-sum(previous,'spent'))
 prior.onclick=()=>{
 if(state!==localStorage.getItem(paidKey)){root.close();open(get);return}
 if(!confirm('¿Ya entregaste estos importes y notas?\n'+previous.map(d=>date(d.date)+' · '+money(d.due+d.added-d.spent)+' · '+d.notes.length+' notas').join('\n')))return
 localStorage.setItem(paidKey,JSON.stringify({...paid,...Object.fromEntries(previous.map(d=>[d.date,d]))}))
 root.close();open(get)
 }
 root.querySelector('.pend').before(prior)
 }
 for(let d of days.slice().reverse()){
 
 const original=d
 d=difference(d,paid[d.date])
 const changed=d.paid||d.received||d.due||d.added||d.spent||d.ft||d.notes.length
 if(d.partial&&!changed&&!d.review){let p=document.createElement('p');p.textContent=date(d.date)+' · Entregado';root.querySelector('.old').append(p);continue}
 const fresh=!d.review&&d.date>'2026-12-26'&&(d.partial||!history[d.date]||history[d.date]!==JSON.stringify(original))
 
 let l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.disabled=!!d.review;i.checked=fresh;i.value=d.date;inputs.push(i);if(fresh)pending++
 l.append(i,document.createTextNode(date(d.date)+(d.review?' · Revisar corrección':d.partial?' · Solo diferencia':'')+' · '+d.paid+' piezas · '+money(d.due+d.added-d.spent)+(fresh?'':' · anterior')))
 root.querySelector(fresh?'.pend':'.old').append(l)
 }
 function change(){result.replaceChildren();let n=inputs.filter(x=>x.checked).length;msg.textContent=pending+' días sugeridos · '+n+' seleccionados';root.querySelector('.build').disabled=!n}
 let panel=document.createElement('details')
 panel.innerHTML='<summary>Ajustes del reporte</summary><p>Venta sin sincronizar · solo para esta imagen</p><input class="name" placeholder="Cliente" aria-label="Cliente pendiente"><input class="qty" type="number" placeholder="Piezas" aria-label="Piezas pendientes"><input class="amount" type="number" placeholder="Cobro" aria-label="Cobro pendiente"><input class="fee" type="number" placeholder="Comisión" aria-label="Comisión pendiente">'
 root.querySelector('.build').before(panel)
 if(document.body.dataset.darkisPage==='administrador'){
 const box=document.createElement('details')
 box.innerHTML='<summary>Registrar gasto de ruta</summary><input type="date" aria-label="Día del gasto"><input placeholder="Concepto" aria-label="Concepto de ruta" maxlength="95"><input type="number" step="0.01" placeholder="Importe" aria-label="Importe del gasto"><select aria-label="Categoría de ruta"><option>Sueldos</option><option>Materia prima</option><option>Ventas y logística</option><option>Otros</option></select><button type="button">Guardar gasto de ruta</button><p role="status"></p>'
 panel.before(box)
 let [day,concept,amount]=box.querySelectorAll('input'),save=box.querySelector('button'),notice=box.querySelector('p')
 day.value=days.at(-1)?.date||''
 save.onclick=async()=>{
 save.disabled=true
 try{
 const ctx=window.darkisRouteContext,category=box.querySelector('select').value
 if(ctx?.role!=='admin'||window.darkisCommercialReadState?.routeExpenses?.state!=='server')throw Error('Espera la conexión de Administración con Firebase.')
 const {sdk,db,user}=ctx,cents=Math.round(Number(amount.value)*100),date=day.value,title=concept.value.trim()
 if(!title||!date||!Number.isSafeInteger(cents)||cents<=0)throw Error('Revisa fecha, concepto e importe.')
 const id='ruta_'+date+'_'+encodeURIComponent(title.toLowerCase()).replaceAll('.','_')
 const ref=sdk.doc(db,'routeExpenses',id)
 if(!confirm('¿Registrar '+money(cents)+' de '+title+' pagados con efectivo de la ruta del '+date+'?'))return
 await sdk.runTransaction(db,async tx=>{
 if((await tx.get(ref)).exists())throw Error('Ya existe el gasto en esta fecha.')
 const stamp=new Date().toISOString()
 tx.set(ref,{ownerUid:user.uid,updatedAt:stamp,data:{id,date,category,concept:title,amount:cents/100,source:'admin-route',createdAt:stamp}})
 })
 notice.textContent='Guardado en Firebase. Reabre el reporte para actualizar los importes.'
 save.hidden=true
 }catch(e){notice.textContent=e.message}finally{save.disabled=false}
 }
 }
 for(const i of root.querySelectorAll('details input:not([type=checkbox]),details select'))i.style='display:block;width:100%;height:44px;box-sizing:border-box;padding:8px;margin:5px 0;border:1px solid #aac5d2;border-radius:9px;font:16px system-ui'
 root.onchange=change;change()
 root.querySelector('.build').onclick=async()=>{
 try{let selected=inputs.filter(x=>x.checked).map(x=>x.value),rows=get().filter(d=>selected.includes(d.date))
 if(!rows.length||rows.length!==selected.length)throw Error('Vuelve a abrir el reporte para actualizar los días.')
 const full=rows; if(pairedDevice&&rows.some(d=>paid[d.date])&&rows.some(d=>!paid[d.date]))throw Error("En AP OS confirma las diferencias por separado del corte nuevo.")
 rows=full.map(d=>difference(d,paid[d.date]))
 if(rows.some(d=>d.review)||localStorage.getItem(paidKey)!==state)throw Error('Cambió el saldo. Reabre el reporte y revisa los movimientos.')
 const [nm,q,a,f]=Array.from(panel.querySelectorAll('input'),i=>i.value.trim())
 const provisional=!!(nm||q||a||f)
 if(provisional){
 const d=rows.at(-1),amt=Math.round(+a*100),fee=Math.round(+f*100)
 if(!nm||!Number.isSafeInteger(+q)||+q<1||!a||!f||!(amt>0&&fee>=0&&fee<=amt)||d.partial)throw Error('Completa la venta pendiente en el último día sin liquidar.')
 if(d.shops?.some(x=>x.title.trim().toLowerCase()===nm.toLowerCase()))throw Error('Este cliente ya aparece en la ruta. Revisa antes de sumarlo.')
 rows=rows.slice(0,-1).concat({...d,provisional:true,paid:d.paid+(+q),received:d.received+amt,due:d.due+amt-fee,shops:[...(d.shops||[]),{title:nm+' · Sin sincronizar',amount:amt}]})
 }
 let c=await image(rows),name='Darkis-Ana-Rosa-'+rows.at(-1).date+'.png'
 c.toBlob(blob=>{
 if(!blob){msg.textContent='Selecciona menos días para generar la imagen.';return}
 let file=new File([blob],name,{type:'image/png'}),url=URL.createObjectURL(blob),pic=new Image(),save=document.createElement('a'),share=document.createElement('button')
 pic.src=url;pic.alt='Reporte de ruta para Ana Rosa';pic.style.width='100%';save.href=url;save.download=name;save.textContent='Descargar PNG';share.textContent='Compartir por WhatsApp'
 share.onclick=async()=>{if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:'Entrega de ruta'})}catch{}}else{save.click();msg.textContent='Adjunta el PNG descargado en WhatsApp.'}}
 result.replaceChildren(pic,share,save);root.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true})
 const mark=document.createElement('button')
 mark.textContent='Confirmar entrega'
 mark.onclick=()=>{
 const cash=sum(rows,'due')+sum(rows,'added')-sum(rows,'spent')
 if(!confirm('¿Ya se entregaron '+money(cash)+' y '+sum(rows.map(d=>({n:d.notes.length})),'n')+' notas? Se descontarán de futuros reportes en este dispositivo.'))return
 if(localStorage.getItem(paidKey)!==state){msg.textContent='Reabre el reporte para actualizar entregas.';return}
 try{localStorage.setItem(paidKey,JSON.stringify({...paid,...Object.fromEntries(full.map(d=>[d.date,d]))}))}catch{msg.textContent='No se pudo guardar la entrega.';return}
 root.close();open(get)
 }
 if(!provisional&&(!pairedDevice||rows.every(d=>d.partial)))result.append(mark)
 if(pairedDevice&&rows.some(d=>d.partial))mark.textContent='Confirmar solo diferencias en Darkis (sin AP OS)'
 if(!provisional)full.forEach(d=>{if(!pairedDevice||!paid[d.date])history[d.date]=JSON.stringify(d)});try{localStorage.setItem(key,JSON.stringify(history))}catch{}
 msg.textContent='Imagen lista · '+rows.length+' días';result.scrollIntoView({block:'start'})
 },'image/png')
 }catch(e){msg.textContent=e.message}
 }
 root.showModal()
}
window.DarkisDelivery={open,group,image,ftFee,view,difference}
})()


// AP OS 19. Only the paired Android device can read the route snapshot.
;(()=>{
if(self!==top)return
const linkKey='apos19:link',pending=location.hash.match(/^#ap19=([A-Za-z0-9_-]{43})$/)?.[1]
if(pending)history.replaceState(null,'',location.pathname)
if(!pending&&!localStorage.getItem(linkKey))return
const dayMX=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Mexico_City'}).format(new Date())
const fmt=n=>(n/100).toLocaleString('es-MX',{style:'currency',currency:'MXN'})
const account=()=>{
 const a=window.darkisSharedSync?.accountState
 if(!a?.uid||a.state!=='authorized'||a.role!=='route'||document.body.classList.contains('route-locked'))throw Error('Entra en Repartidor con tu cuenta autorizada.')
 if(!navigator.onLine||!['routeClients','routeContributions','tradeEvents','routeReceipts','routeSchedules'].every(n=>window.darkisCommercialReadState?.[n]?.state==='server'))throw Error('Espera a que se sincronice la ruta.')
 return a.uid
}
const load=()=>JSON.parse(localStorage.getItem(linkKey)||'null')
function paired(){
 const uid=account(),link=load()
 if(link?.uid!==uid)throw Error('Vincula este perfil desde AP OS.')
 return link
}
const historyKey=uid=>'apos19:paid:'+uid
const receipts=uid=>JSON.parse(localStorage.getItem(historyKey(uid))||'{}')
if(location.pathname.endsWith('/index.html')||location.pathname.endsWith('/')||location.pathname.endsWith('/repartidor.html'))window.DarkisDelivery.apReceipts=()=>receipts(paired().uid)
function collect(w,today){
 const clients=w.DarkisDelivery.view(w.DarkisRouteSales.clients())
 const shops=[],rows=[]
 for(const c of clients){
  if(c.deleted)continue
  if(!['retirado','pausado'].includes(c.status)){
   const expiry=w.DarkisSalesModel.effectiveExpiry(c)??c.stockExpiry
   const urgent=!!expiry&&expiry<today
   const visit=w.DarkisRouteSchedule.isGdl(c)?['warning','overdue'].includes(w.DarkisRouteSchedule.attention(c,clients,today).level):c.lastAttention&&Math.round((Date.parse(today)-Date.parse(c.lastAttention))/86400000)>=15
   if(urgent||visit)shops.push([String(c.id),String(c.name),urgent])
  }
  for(const x of c.sales||[]){
   if(x.deleted||x.externalEmployeeSale||(x.assignedEmployeeId&&x.assignedEmployeeId!=='repartidor')||x.date>today||Date.parse(today)-Date.parse(x.date)>=31*86400000)continue
   const m=w.saleMetrics(x)
   rows.push({...x,customerName:c.name,paid:m.paid,darkisIncome:m.darkisDue,total:m.revenue})
  }
 }
 const extras=Array.from({length:31},(_,i)=>{
  const date=new Date(Date.parse(today)-86400000*i).toISOString().slice(0,10),x=w.routeSettlement(date,0)
  return {date,spent:Math.round(x.expenseTotal*100),added:Math.round(x.receiptTotal*100)}
 })
 const cuts=w.DarkisDelivery.group(rows,extras).map(y=>[y.date,y.due-y.spent+y.added,y.received-y.due,!!y.unpriced])
 return {shops,cuts}
}
async function packet(link,data){
 const raw=Uint8Array.from(atob(link.secret.replaceAll('-','+').replaceAll('_','/')+'='),c=>c.charCodeAt(0))
 const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt'])
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const paid=Object.values(receipts(link.uid)).sort((a,b)=>a[0].localeCompare(b[0])).slice(-400)
 const bytes=new TextEncoder().encode(JSON.stringify({...data,owner:'repartidor',at:Date.now(),paid}))
 const body=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes))
 if(body.length>67000)throw Error('Demasiados registros. Revisa la ruta.')
 let binary=''
 for(const n of [...iv,...body])binary+=String.fromCharCode(n)
 return btoa(binary).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
function deliver(payload){location.href='intent://sync/v19/'+payload+'#Intent;scheme=aposroute18;package=mx.apos.personal.fresh;end'}
let linked=false,last=''
async function send(){
 const link=paired(),data=collect(window,dayMX())
 const payload=await packet(link,data)
 if(paired().uid!==link.uid)throw Error('Cambió el perfil.')
 deliver(payload)
}
function install(root){
 if(!root.querySelector('.build')||root.querySelector('.ap19'))return
 const b=document.createElement('button'),again=document.createElement('button'),msg=root.querySelector('.msg')
 b.className='ap19';b.textContent='Confirmar entrega a Ana Rosa'
 again.textContent='Reenviar a AP OS'
 root.querySelector('.build').after(b,again)
 function info(list){
  const link=paired(),old=receipts(link.uid),now=dayMX(),rows=collect(window,now).cuts.filter(x=>list.includes(x[0]))
  if(!list.length||rows.length!==list.length||new Set(list).size!==list.length)throw Error('Selecciona días de los últimos 31 días.')
  for(const [d,due,fee,bad] of rows){
   if(old[d])throw Error(d+' ya se confirmó. Puedes reenviar el corte.')
   if(bad||![due,fee].every(n=>Number.isSafeInteger(n)&&n>=0&&n<1e11))throw Error('Revisa el corte de '+d+' antes de confirmar.')
  }
  return {uid:link.uid,rows,now}
 }
 b.onclick=async()=>{
  b.disabled=true
  try{
   const list=[...root.querySelectorAll('input:checked')].map(i=>i.value)
   const before=info(list)
   const total=i=>fmt(before.rows.reduce((n,r)=>n+r[i],0))
   if(!confirm('¿Ana Rosa ya recibió '+total(1)+' y conservaste '+total(2)+' de comisión en efectivo?\n'+list.join(', ')+'\nSe sumará a tus ingresos de hoy en AP OS.'))return
   await navigator.locks.request('apos19-confirm',()=>{
    const current=info(list)
    if(JSON.stringify(current)!==JSON.stringify(before))throw Error('El corte cambió. Revísalo de nuevo.')
    const old=receipts(current.uid)
    for(const [date,due,fee] of current.rows)old[date]=[date,current.now,due,fee]
    localStorage.setItem(historyKey(current.uid),JSON.stringify(old))
   })
   msg.textContent='Entrega confirmada en este dispositivo. Si AP OS no abre, pulsa Reenviar.'
   await send()
  }catch(e){msg.textContent=e.message}finally{b.disabled=false}
 }
 again.onclick=()=>send().catch(e=>msg.textContent=e.message)
 try{
  const old=receipts(paired().uid)
  for(const input of root.querySelectorAll('input'))if(old[input.value]&&!input.parentElement.textContent.includes("Solo diferencia")){
   input.checked=false;input.parentElement.append(' · Entrega confirmada')
  }
  root.dispatchEvent(new Event('change'))
 }catch{}
}
function watch(){
 document.querySelectorAll('dialog.rpt72').forEach(install)
}
addEventListener('DOMContentLoaded',()=>{
 if(!document.querySelector('[data-darkis-page="repartidor"]'))return
 new MutationObserver(watch).observe(document.body,{childList:true})
 if(pending){
  const b=document.createElement('button')
  b.style='position:fixed;top:8px;right:10px;z-index:2147483645;background:#251619;color:white;border:0;padding:12px;border-radius:24px'
  b.textContent='Vincular AP OS'
  b.onclick=async()=>{
   try{
    const uid=account()
    if(!confirm('¿Vincular este perfil de Repartidor con AP OS en este teléfono? Se compartirán clientes por atender, cortes y entregas confirmadas.'))return
    localStorage.setItem(linkKey,JSON.stringify({uid,secret:pending}))
    linked=true;b.textContent='Volver a AP OS';await send()
   }catch(e){alert(e.message)}
  }
  document.body.append(b)
 }
 // Optional background notices contain only encrypted snapshots in the tag.
 setInterval(async()=>{
  try{
   if(document.hidden||pending&&!linked||Notification.permission!=='granted'||!navigator.serviceWorker.controller)return
   const link=paired(),data=collect(window,dayMX())
   const signature=JSON.stringify(data)
   if(last===signature)return
   const payload=await packet(link,data)
   if(payload.length>16000)return
   const reg=await navigator.serviceWorker.ready
   if(paired().uid!==link.uid)return
   await reg.showNotification('Darkis · Ruta actualizada',{body:'Resumen disponible para AP OS',silent:true,tag:'apos19_'+payload})
   last=signature
  }catch{}
 },60000)
})
})()
