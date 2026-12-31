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
 const c=document.createElement('canvas');c.width=1080;c.height=1300+rows.length*80+notes.length*91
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
 label('VENTAS POR DÍA',64,467,28,blue,false,true)
 let y=526
 for(let [i,k] of ['Fecha','Piezas','Efectivo','Crédito','Total'].entries())label(k,[64,366,575,780,1016][i],y,28,muted,i>0)
 for(let d of rows){y+=80;let cr=sum(d.notes,'net');label(date(d.date),64,y,29);label(d.paid,366,y,30,ink,true);[d.received,cr,d.received+cr].forEach((v,i)=>label(money(v),[575,780,1016][i],y,30,ink,true,i===2,190))}
 y+=80;label('TOTAL DE RUTA',64,y,34,blue,false,true);label(money(total),1016,y,42,blue,true,true)
 y+=72;line('Cobrado en efectivo',received,y);const ft=rows.reduce((a,d)=>a+(d.ft||0),0);line('Comisión de efectivo',due+ft-received,y+=54);if(ft)line('Comisión de notas FT',-ft,y+=54);if(added)line('Otros cobros de Darkis',added,y+=54);if(spent)line('Gastos de ruta',-spent,y+=54)
 y+=80;label('NOTAS POR COBRAR ('+notes.length+')',64,y,28,blue,false,true);label(money(credit),1016,y,34,blue,true,true)
 y+=4
 for(let n of notes){y+=91;label(date(n.date)+'   ·   '+n.title+(n.number?'   #'+n.number:''),64,y-30,30,ink,false,true,706);label(money(n.net),1016,y-30,33,ink,true,true);label('Nota '+money(n.gross)+(n.discount?'   −   '+money(n.discount)+' de ajuste':'')+(n.gross-n.discount-n.net?'   ·   Abono '+money(n.gross-n.discount-n.net):''),64,y+3,25,muted)}

 y+=48;g.fillStyle='#ff6327';g.fillRect(52,y,976,98)
 label(net<0?'REEMBOLSO DE RUTA':'A ENTREGAR EN EFECTIVO',76,y+61,31,white,false,true)
 label(money(Math.abs(net)),997,y+64,42,white,true,true)
 label('Este reporte no confirma la recepción del efectivo.',64,y+162,26,muted)
 let out=document.createElement('canvas');out.width=1080;out.height=y+210;out.getContext('2d').drawImage(c,0,0);return out
}
function open(get){
 let days=get().filter(d=>d.date<=(typeof todayISO==='function'?todayISO():today())),history={}
 try{history=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
 let root=document.createElement('dialog');root.style='border:0;border-radius:20px;width:min(460px,94vw);max-height:90dvh;overflow:auto;padding:20px;color:#173244;background:white;font:16px system-ui'
 root.innerHTML='<style>.rpt72 button{border:0;padding:12px;border-radius:12px;background:#087eae;color:white;margin:4px;font:600 15px system-ui}.rpt72 label{display:flex;gap:10px;align-items:center;padding:10px 2px;border-bottom:1px solid #deebef}.rpt72 input{width:21px;height:21px;accent-color:#087eae}.rpt72 summary{padding:14px 0;cursor:pointer}</style><button style="float:right" aria-label="Cerrar reporte">×</button><h2>Entrega a Ana Rosa</h2><div class="pend"></div><details><summary>Fechas anteriores o incluidas</summary><div class="old"></div></details><small>Historial de este dispositivo. Generar no registra una entrega.</small><p class="msg"></p><button class="build">Generar imagen</button><div class="result"></div>'
 root.className='rpt72';document.body.append(root);root.onclose=()=>root.remove();root.querySelector('button').onclick=()=>root.close()
 let result=root.querySelector('.result'),msg=root.querySelector('.msg'),pending=0,inputs=[]
 for(let d of days.slice().reverse()){
 const fresh=d.date>'2026-12-26'&&history[d.date]!==JSON.stringify(d)
 let l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.checked=fresh;i.value=d.date;inputs.push(i);if(fresh)pending++
 l.append(i,document.createTextNode(date(d.date)+' · '+d.paid+' piezas · '+money(d.due+d.added-d.spent)+(fresh?'':' · anterior')))
 root.querySelector(fresh?'.pend':'.old').append(l)
 }
 function change(){result.replaceChildren();let n=inputs.filter(x=>x.checked).length;msg.textContent=pending+' días sugeridos · '+n+' seleccionados';root.querySelector('.build').disabled=!n}
 root.onchange=change;change()
 root.querySelector('.build').onclick=async()=>{
 try{let selected=inputs.filter(x=>x.checked).map(x=>x.value),rows=get().filter(d=>selected.includes(d.date))
 if(!rows.length||rows.length!==selected.length)throw Error('Vuelve a abrir el reporte para actualizar los días.')
 let c=await image(rows),name='Darkis-Ana-Rosa-'+rows.at(-1).date+'.png'
 c.toBlob(blob=>{
 if(!blob){msg.textContent='Selecciona menos días para generar la imagen.';return}
 let file=new File([blob],name,{type:'image/png'}),url=URL.createObjectURL(blob),pic=new Image(),save=document.createElement('a'),share=document.createElement('button')
 pic.src=url;pic.alt='Reporte de ruta para Ana Rosa';pic.style.width='100%';save.href=url;save.download=name;save.textContent='Descargar PNG';share.textContent='Compartir por WhatsApp'
 share.onclick=async()=>{if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:'Entrega de ruta'})}catch{}}else{save.click();msg.textContent='Adjunta el PNG descargado en WhatsApp.'}}
 result.replaceChildren(pic,share,save);root.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true})
 rows.forEach(d=>history[d.date]=JSON.stringify(d));try{localStorage.setItem(key,JSON.stringify(history))}catch{}
 msg.textContent='Imagen lista · '+rows.length+' días';result.scrollIntoView({block:'start'})
 },'image/png')
 }catch(e){msg.textContent=e.message}
 }
 root.showModal()
}
window.DarkisDelivery={open,group,image,ftFee}
})()

