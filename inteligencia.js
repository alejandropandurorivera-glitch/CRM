(()=>{
'use strict'
const realSkuSale=x=>!['Ajuste de conciliación','Venta por identificar'].includes(x.product)&&x.saleClass!=='Ajuste'
const D=document,el=id=>D.getElementById(id),sync=()=>window.darkisSharedSync?.accountState
function allowed(){let a=sync();return window.darkisAdminAuthorized&&a?.state==='authorized'&&a.uid&&a.grant?.enabled===true&&a.grant.role==='admin'&&["alex.pa.police@gmail.com","alejandropandurorivera@gmail.com"].includes(String(a.email).toLowerCase())}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),num=x=>Number.isFinite(+x)?+x:0,sum=(a,f)=>a.reduce((n,x)=>n+num(f(x)),0),money=x=>x==null?'Sin dato':x.toLocaleString('es-MX',{style:'currency',currency:'MXN'}),move=(d,n)=>new Date(Date.parse(d+'T12:00Z')+n*86400000).toISOString().slice(0,10),days=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/86400000),group=(a,f)=>{let m=new Map;for(let x of a){let k=f(x)||'Sin identificar';if(!m.has(k))m.set(k,[]);m.get(k).push(x)}return [...m]},valid=x=>x&&!x.deleted&&!/tianguis/i.test([x.source,x.channel,x.route,x.category,x.saleArea,x.customerName,x.concept].join(' ')),qty=(x,k)=>num(x[k+'Total']??sum(x[k]||[],y=>y.qty)),units=x=>realSkuSale(x)&&x.saleClass!=='Cortesía'?num(x.qty):0
let fair=null,fairLoading=false,fairError=''
async function getFair(){
 if(fair||fairLoading||!allowed())return
 fairLoading=true
 try{
 const root='https://www.gstatic.com/firebasejs/12.19.0/',app=(await import(root+'firebase-app.js')).getApp('darkis-shared-v12'),sdk=await import(root+'firebase-firestore.js'),store=sdk.getFirestore(app)
 const shifts=await Promise.all([22,23,24,25].flatMap(d=>[0,1].map(async i=>{
 const key=d+'-'+i,doc=await sdk.getDoc(sdk.doc(store,'users','tianguis-navidad-2026','cuts',key))
 return {d,i,key,value:doc.data()}
 })))
 const saleRows=[],charges=[]
 for(const {d,i,key,value} of shifts){
 if(!value)continue
 const date='2026-12-'+d,responsible=['Alejandro','Juan Pablo'][i],base={date,responsible,source:'Tianguis 2026 · Darkis',payment:'Efectivo',fair:true}
 let cents=0
 value.sales.forEach((s,j)=>{
 if(s.voided)return
 const items=s.items.filter(x=>!x.jersey),gross=sum(items,x=>x.price*x.qty)
 if(gross!==s.amount-s.trib||!Number.isSafeInteger(gross))throw Error('ticket')
 cents+=gross
 const ticketId='tn26-'+key+'-'+j
 items.forEach((x,k)=>saleRows.push({...base,id:ticketId+'-'+k,ticketId,route:'Tianguis 2026',channel:'Tianguis',product:x.name,qty:x.qty,unitPrice:x.price/100,total:x.price*x.qty/100,publicTotal:x.price*x.qty/100,saleClass:'Venta'}))
 })
 if(cents)charges.push({...base,id:'tn26-fee-'+key,category:'Comisiones del Tianguis',concept:'Comisión '+responsible,amount:Math.round(cents*.15)/100})
 }
 if(Math.round(sum(saleRows,x=>x.total)*100)!==660100||Math.round(sum(charges,x=>x.amount)*100)!==99015)throw Error('corte')
 charges.push({fair:true,id:'tn26-puesto',date:'2026-12-25',category:'Puesto del Tianguis',concept:'Participación de Darkis',source:'Tianguis 2026',amount:500})
 if(allowed()){fair={saleRows,charges};fairError=''}
 }catch{fairError='No se pudo validar el cierre del Tianguis. Totales sin el evento.'}
 finally{fairLoading=false;schedule()}
}


function batches(){
 let lookup=new Map
 for(let x of [...(window.DarkisProduction?.snapshot?.()||[]),...(cache['production-data']||[])]){
 let old=lookup.get(x.id)
 if(!old||x.updatedAt>=old.updatedAt)lookup.set(x.id,x)}
 return [...lookup.values()].filter(valid)
}
const labels=['Dirección','Rutas','Producción','Equipo','Auditoría'],cache={},f={};let page=0,horizon=7,dlg,launch,timer
function schedule(){if(dlg?.open){clearTimeout(timer);timer=setTimeout(draw,220)}}
for(let k of ['clock-records-data','production-data','route-clients-data','route-contributions-data','trade-data','payroll-requests','payroll-payments','inventory-changed','finance-data','data-updated','inventory-updated','trade-events-data'])addEventListener('darkis-'+k,e=>{if(Array.isArray(e.detail))cache[k]=e.detail;schedule()})
function boot(){
 if(!allowed()){fair=null;dlg?.close();dlg?.remove();launch?.remove();dlg=launch=null;return}
 if(launch)return
 launch=D.createElement('button');launch.type='button';launch.id='intelLaunch';launch.innerHTML='◈ <span>Inteligencia Darkis</span>';el('nav').prepend(launch)
 dlg=D.createElement('dialog');dlg.id='darkisIQ';D.body.append(dlg)
 launch.onclick=e=>{e.stopPropagation();if(!allowed())return;f.from=today().slice(0,4)+'-01-01';f.to=today();dlg.showModal();draw();getFair()}
 dlg.onclose=e=>{e.target.innerHTML=''}
 dlg.onchange=e=>{if(e.target.name==='horizon')horizon=+e.target.value;else f[e.target.name]=e.target.value;draw()}
 dlg.onclick=e=>{let t=e.target.closest('button');if(!t)return;if(t.hasAttribute('data-delivery')){
 if(allowed())DarkisDelivery.open(()=>{
 const rows=DarkisHistoryTools.contributions().filter(x=>valid(x)&&(!x.actorProfileId||x.actorProfileId==='repartidor'||x.actorName==='Repartidor')).map(x=>DarkisPricing.repriceContribution(x,window.DarkisAdminPricing?.matchClient(x)||{name:x.customerName}))
 const extras=[...db.expenses.filter(x=>x.source==='Gasto de ruta').map(x=>({date:x.date,spent:Math.round(x.amount*100),added:0})),...(db.cashMoves||[]).filter(x=>['Pago recibido en ruta','Cobro de crédito o consignación'].includes(x.source)&&(!x.payment||/efectivo|cash/i.test(x.payment))).map(x=>({date:x.date,spent:0,added:Math.round(x.amount*100)}))]
 return DarkisDelivery.group(rows,extras)
 });return}
 if(t.hasAttribute('data-closeiq'))dlg.close();else if(t.dataset.tab!=null){page=+t.dataset.tab;draw();dlg.scrollTop=0}else if(t.dataset.filter){if(t.dataset.filter==='month'){f.from=t.dataset.value+'-01';f.to=new Date(Date.parse(f.from+'T12:00Z')+31*864e5);f.to=new Date(Date.UTC(f.to.getUTCFullYear(),f.to.getUTCMonth(),0)).toISOString().slice(0,10);if(f.to>today())f.to=today()}else f[t.dataset.filter]=t.dataset.value;draw()}else if(t.dataset.goIQ||t.dataset.goiq){dlg.close();el('nav').querySelector('[data-page="'+t.dataset.goiq+'"]')?.click()}else if(t.dataset.reset){for(let k in f)delete f[k];f.from='2000-01-01';f.to=today();draw()}}
}
addEventListener('darkis-admin-ready',boot);addEventListener('darkis-access-state',boot);addEventListener('offline',()=>dlg?.close());addEventListener('pagehide',()=>dlg?.close());boot()
const box=(title,value,sub='')=>'<article><small>'+esc(title)+'</small><b>'+esc(value)+'</b><small>'+esc(sub)+'</small></article>',panel=(title,content)=>'<section><h3>'+esc(title)+'</h3>'+content+'</section>',note=s=>'<p>'+esc(s)+'</p>',grid=(...a)=>'<div class="iqGrid">'+a.join('')+'</div>',table=(head,rows)=>rows.length?'<div class="iqScroll"><table><thead><tr>'+head.split('|').map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':note('Sin registros para esta selección.'),select=(k,label,a)=>'<label>'+label+'<select name="'+k+'">'+(k==='horizon'?'':'<option value="">Todos</option>')+a.map(v=>'<option '+(String(k==='horizon'?horizon:f[k])===String(v)?'selected':'')+' value="'+esc(v)+'">'+esc(v)+'</option>').join('')+'</select></label>'
function bars(a,k,format=money){let max=Math.max(1,...a.map(x=>Math.abs(x[1])));return a.length?a.map(([l,n])=>'<button type="button" class="iqBar" data-filter="'+k+'" data-value="'+esc(l)+'"><span>'+esc(l)+'</span><strong>'+esc(format(n))+'</strong><i><em style="width:'+100*Math.abs(n)/max+'%;background:'+(n<0?'#ad4627':'#087eae')+'"></em></i></button>').join(''):note('Sin datos')}
function draw(){
 if(!allowed()){boot();return}
 const flavor=p=>{let M=window.DarkisInventoryModel,i=/prote[ií]n/i.test(p)?12:M?.productIndex(p);return M&&i>=0?M.flavors[i]:p}
 const day=today(),all=db.sales.filter(valid).filter(x=>!String(x.id).startsWith('tn26-')).concat(fair?.saleRows||[]),expenses=db.expenses.filter(valid).filter(x=>!String(x.id).startsWith('tn26-')).concat(fair?.charges||[]),clients=cache['route-clients-data']||[],visits=(window.DarkisHistoryTools?.contributions()||[]).filter(valid),byId=new Map(clients.map(c=>[c.id,c])),city=x=>byId.get(x.customerId)?.city||x.city||'Sin ciudad',route=x=>x.customerName||x.route||'Sin punto',person=x=>x.actorName||x.responsible||x.employeeName||'Sin responsable',prod=x=>flavor(x.product)||'Sin producto',distinct=(a,fn)=>[...new Set(a.map(fn))].filter(Boolean).sort(),inDate=x=>x.date>=f.from&&x.date<=f.to,match=x=>(!f.city||city(x)===f.city)&&(!f.route||route(x)===f.route)&&(!f.person||person(x)===f.person),scope=all.filter(x=>match(x)&&(!f.product||prod(x)===f.product)),sales=scope.filter(inDate),routes=visits.filter(x=>inDate(x)&&match(x)&&(!f.product||[...x.items||[],...x.delivered||[],...x.removed||[]].some(i=>flavor(i.product)===f.product)||sales.some(y=>y.ticketId==="ext_"+x.id))),costs=expenses.filter(inDate),full=!f.product&&!f.city&&!f.route&&!f.person,amount=a=>sum(a,x=>x.total),net=amount(sales),spend=sum(costs,x=>x.amount),catalog=new Map(db.catalogs.products.map(p=>[p.name,p])),unit=x=>{let p=catalog.get(x.product),c=p?.unitCost;return c!=null&&+c>0?+c:null},costOf=a=>a.length&&a.every(x=>units(x)>0&&unit(x)!=null)?sum(a,x=>units(x)*unit(x)):null
 let html='<header><div><small>DARKIS / ALEJANDRO</small><h2>Inteligencia Darkis</h2></div><button data-closeiq aria-label="Cerrar">Cerrar ×</button></header><nav>'+labels.map((l,i)=>'<button aria-pressed="'+(page===i)+'" data-tab="'+i+'">'+l+'</button>').join('')+'</nav><div class="iqFilters">'+['from','to'].map((k,i)=>'<label>'+(i?'Hasta':'Desde')+'<input type="date" name="'+k+'" value="'+esc(f[k])+'" max="'+day+'"></label>').join('')+'<button data-reset="1">Todo el historial</button></div>'
 if(page!==3)html+='<details '+(full?'':'open')+'><summary>Filtros · '+(full?'Todos':[f.city,f.route,f.product,f.person].filter(Boolean).map(esc).join(' / '))+'</summary><div class="iqFilters">'+select('city','Ciudad',distinct([...all,...visits],city))+select('route','Punto',distinct([...all,...visits],route))+select('product','Producto',distinct(all,prod))+select('person','Responsable',distinct([...all,...visits],person))+'</div></details>'
 html+=note('Datos cargados en Administración · '+new Date().toLocaleTimeString('es-MX')+(f.to<'2026-12-22'||f.from>'2026-12-25'?'':fair?' · Incluye solo Darkis del Tianguis':fairError||' · Validando Tianguis…'))
 if(!f.from||!f.to||f.from>f.to){dlg.innerHTML=html+note('Revisa el intervalo de fechas.');return}
 if(page===0){
 const gross=sum(sales,x=>x.publicTotal!=null?Math.max(0,num(x.publicTotal)):Math.max(0,num(x.total))),cost=costOf(sales),cash=sum(sales.filter(x=>!x.fair),x=>x.cashAmount??(/efectivo/i.test(x.payment)?x.total:0)),cashSpent=sum(costs.filter(x=>!x.fair&&/efectivo/i.test(x.payment)),x=>x.amount)
 html+=grid(box('Ventas registradas · Darkis',money(net),sum(sales,units)+' unidades vendidas'),box('Bruto al público',money(gross),'Antes de reparto y ajustes de ruta'),box('Margen bruto estimado',cost==null?'Costo incompleto':money(net-cost),'A costo de catálogo actual'))
 if(full)html+=grid(box('Gastos registrados',money(spend)),box('Ventas menos gastos',money(net-spend),'No equivale a utilidad neta'),box('Efectivo parcial',money(cash-cashSpent),'Ventas en efectivo menos gastos en efectivo. Excluye Tianguis, abonos y aportaciones.'))
 if(fair&&full&&f.from<='2026-12-25'&&f.to>='2026-12-22'){
 const ev=sales.filter(x=>x.fair),fees=costs.filter(x=>x.fair)
 html+=panel('Tianguis · solo Darkis',table('Día|Venta bruta|Comisiones|Puesto',[22,23,24,25].map(n=>'2026-12-'+n).filter(date=>inDate({date})).map(d=>[d,money(amount(ev.filter(x=>x.date===d))),money(sum(fees.filter(x=>x.date===d&&x.responsible),x=>x.amount)),money(sum(fees.filter(x=>x.date===d&&!x.responsible),x=>x.amount))]))+note('Incluido una vez · '+money(amount(ev))+' de ventas y '+money(sum(fees,x=>x.amount))+' de gastos. Sin jerseys ni terminal.'))
 }
 if(full&&clients.length&&window.DarkisTradeModel){let ns=DarkisTradeModel.dashboard(window.DarkisAliases?.clients(clients)||clients,window.DarkisTrade?.events()||[]).notes.filter(x=>x.outstandingCents>0);html+=panel('Crédito vigente · todas las fechas','<details><summary>'+money(sum(ns,x=>x.outstandingCents)/100)+' por cobrar · '+ns.length+' notas</summary>'+table('Cliente|Fecha|Saldo',ns.map(x=>[x.clientName,x.date,money(x.outstandingCents/100)]))+'</details>')}
 if(full){
 let cuts=(db.cashCuts||[]).filter(valid).filter(inDate)
 let paidIds=new Set((window.darkisPayrollRemotePayments||[]).map(x=>x.requestId)),pay=(window.darkisPayrollRemoteRequests||[]).filter(x=>valid(x)&&x.status==='pending'&&!paidIds.has(x.id))
 html+=panel('Resumen ejecutivo',note(sales.filter(x=>['Revisar','Por identificar'].includes(x.priceStatus)).length+' precios para revisar · '+cuts.length+' cortes de caja · '+pay.length+' solicitudes de nómina sin pago vinculado · '+money(sum(pay,p=>p.amount))+' por comprobar.')+(costs.length?note('Mayor gasto por categoría: '+group(costs,x=>x.category).sort((a,b)=>sum(b[1],x=>x.amount)-sum(a[1],x=>x.amount))[0][0]):'')+'<button data-tab="4">Ver señales de auditoría</button>')
}
html+=panel('Ventas por mes · toca para filtrar',group(sales,x=>x.date.slice(0,7)).sort(([a],[b])=>a.localeCompare(b)).map(([m,a])=>[m,amount(a)]).length?bars(group(sales,x=>x.date.slice(0,7)).sort(([a],[b])=>a.localeCompare(b)).map(([m,a])=>[m,amount(a)]),'month'):note('Sin ventas'))
 let cut=f.to,dt=new Date(cut+'T12:00Z'),month=cut.slice(0,7),last=new Date(Date.UTC(dt.getUTCFullYear(),dt.getUTCMonth()+1,0)).getUTCDate(),range=(a,b)=>amount(scope.filter(x=>x.date>=a&&x.date<=b))
 html+=panel('Periodos al '+cut,table('Comparación|Actual|Anterior',[[7,'7 días'],[30,'30 días'],[365,'365 días']].map(([n,l])=>[l,money(range(move(cut,1-n),cut)),money(range(move(cut,1-2*n),move(cut,-n)))]))+note('Proyección lineal al cierre de '+month+' · '+money(range(month+'-01',cut)*last/dt.getUTCDate())+' si continúa el ritmo del mes.'))
 if(full)html+=panel('Gastos por categoría',table('Concepto|Importe',group(costs,x=>x.category).map(([k,a])=>[k,money(sum(a,x=>x.amount))])))
 html+=note('Para calcular utilidad neta, punto de equilibrio y cuentas por pagar completas faltan costos por vigencia, separación de gastos fijos y variables y vencimientos de proveedores.')
 }

 if(page===1){html+='<button data-delivery>Generar reporte para Ana Rosa</button>';
 const paid=x=>f.product?sum(sales.filter(y=>y.ticketId==='ext_'+x.id),units):num(x.paid),count=(x,k)=>f.product?sum((x[k]||[]).filter(i=>flavor(i.product)===f.product),i=>i.qty):qty(x,k)
 const ranks=group(routes,route).map(([k,a])=>{
 a.sort((x,y)=>String(x.date).localeCompare(String(y.date)));let lines=sales.filter(x=>route(x)===k&&x.channel==='Venta Ruta'),rev=amount(lines),cost=costOf(lines),n=sum(a,paid),r=sum(a,x=>count(x,'removed')),g=sum(a,x=>count(x,'delivered')),gap=a.length>1?days(a[0].date,a.at(-1).date)/(a.length-1):0,fall=a.length>=4&&sum(a.slice(-2),paid)<sum(a.slice(-4,-2),paid)*.8
 return [k,rev,n,r,g,n+r?Math.round(100*r/(n+r))+'%':'—',gap?gap.toFixed(1)+' días':'—',cost==null?'Sin costo':money(rev-cost),a.length<3?'Poca muestra':fall?'Baja reciente':r>n*.33?'Reducir y revisar':n&&r<n*.08?'Probar aumento':'Mantener']
 }).sort((a,b)=>b[1]-a[1])
 html+=panel('Ventas de ruta · mayor a menor',bars(ranks.slice(0,8),'route')+note('Toca una barra para abrir el punto. Cambios = retirados / (vendidos + retirados). El intervalo es histórico.'))
 html+=panel('Desempeño por punto',table('Punto|Darkis|Vendidos|Retiros|Dejados|Cambios|Intervalo|Margen estimado¹|Señal',ranks.map(([k,v,...a])=>[k,money(v),...a]))+note('¹ Solo costo actual de lo vendido. Faltan costo de retiros y traslado. Baja reciente compara las últimas dos visitas con las dos previas.'))
 html+=panel('Ciudades',bars(group(routes,city).map(([k,a])=>[k,sum(a,paid)]),'city',v=>v+' vendidos'))
 html+=panel('Sabores · incluye proteína',bars(group(sales.filter(x=>x.channel==='Venta Ruta'),prod).map(([k,a])=>[k,sum(a,units)]),'product',v=>v+' piezas'))
 let exp=routes.filter(x=>x.expiryDate&&x.expiryDate<=move(day,3)&&!routes.some(z=>z.customerId===x.customerId&&z.date>x.date))
 if(exp.length&&f.to===day)html+=panel('Revisar caducidades · próximas o vencidas',table('Cliente|Última visita|Caducidad',exp.map(x=>[route(x),x.date,x.expiryDate])))
 let errors=[]
 if(!f.product)for(let [k,a] of group(routes,route)){a.sort((x,y)=>x.date.localeCompare(y.date));for(let j=6;j<a.length;j++){let h=a.slice(0,j).slice(-16),pred=window.DarkisRouteInsights?.forecast(h);if(pred&&Number.isFinite(pred.paid))errors.push(Math.abs(pred.paid-num(a[j].paid)))}}
 if(errors.length)html+=panel('Prueba retrospectiva de demanda',note('Error absoluto medio del modelo base: '+(sum(errors,x=>x)/errors.length).toFixed(1)+' piezas en '+errors.length+' visitas. Cada predicción usa solo las visitas anteriores del punto.'))
 if(!f.product){
 const back=routes.flatMap(x=>x.removed||[]),given=routes.flatMap(x=>x.delivered||[])
 const totals=(a,k)=>sum(a.filter(x=>flavor(x.product)===k),x=>x.qty)
 const history=distinct([...back,...given],prod).map(k=>[k,totals(given,k),totals(back,k)])
 html+=panel('Movimiento por sabor',note('Solo piezas identificadas. Un retiro no implica que se haya desechado.')+table('Sabor|Dejados|Retirados',history))
}
html+=panel('Visitas',table('Fecha|Cliente|Vendidos|Retirados|Dejados|Caducidad',routes.map(x=>[x.date,route(x),paid(x),count(x,'removed'),count(x,'delivered'),x.expiryDate||'—'])))
 }
 if(page===2){
 let M=window.DarkisInventoryModel,I=window.DarkisInventory,b=I?.state(),stock=b?.version&&M?M.pool(b):null
 let recent=scope.filter(x=>!x.fair&&x.date>=move(f.to,-27)&&x.date<=f.to&&units(x)>0),rows=group(recent,x=>{let i=/prote[ií]n/i.test(x.product)?12:M?.productIndex(x.product);return M&&i>=0?M.flavors[i]:x.product})
 html+=panel('Demanda estimada por producto',select('horizon','Horizonte en días',[7,15,30])+note('Promedio diario vendido en los 28 días al '+f.to+' × horizonte. Existencias actuales de toda la empresa. No incluye reservas ni retiros futuros.')+table('Producto|Vendidos|Demanda|Disponibles|Producir¹|Costo catálogo',rows.map(([k,a])=>{let i=M?.productIndex(k),q=sum(a,units),est=Math.ceil(q*horizon/28),available=stock&&i>=0?stock[i]:null;return [k,q,est,available??'—',available==null||!full||f.to!==day?'—':Math.max(0,est-available),money(unit(a[0]))]}))+note('¹ Sugerencia para hoy con todos los puntos. Confirma disponibilidad antes de producir.'))
 if(stock)html+=panel('Bodega y ruta · ahora',table('Sabor|Unidades|Señal',M.activeIndices.map(i=>{let q=sum(rows.find(([k])=>k===M.flavors[i])?.[1]||[],units);return [M.flavors[i],stock[i],!full||f.to!==day?'—':!q?'Sin demanda identificada':stock[i]<q*horizon/28?'Revisar faltante':stock[i]>q*2*horizon/28?'Revisar excedente':'En rango']})))
 if(full&&window.DarkisProduction){
 let lots=batches().filter(inDate),a=DarkisProduction.totals(lots)
 html+=panel('Producción registrada · periodo seleccionado',note('Combina los registros locales y sincronizados por identificador. '+lots.length+' registros disponibles.')+(lots.length?grid(box('Completos',a.produced,a.trays+' charolas'),box('Merma',a.waste,a.miniWaste+' minis aparte'),box('Basura',a.trash,a.miniTrash+' minis aparte'))+table('Sabor|Producidos|Merma|Basura|Minis empacados',a.byFlavor.map(x=>[x.name,x.produced,x.waste,x.trash,x.miniPacked])):''))
}
html+=note('Para estimar consumo de materia prima y pérdidas de ruta faltan recetas por lote y destino de las piezas retiradas.')
 }
 if(page===3){
 const records=(cache['clock-records-data']||[]).filter(valid),production=batches(),start=Date.parse(f.from+'T00:00:00-06:00'),end=Date.parse(f.to+'T00:00:00-06:00')+86400000
 const people=group(records,x=>x.employeeId),data=[]
 for(let [id,a] of people){let name=a.find(x=>x.employeeName)?.employeeName||id,byWeek=new Map
 for(let pair of DarkisLedger.analyze(a,start,end,true).pairs){let s=pair.start
 while(s<pair.end){let d=new Date(s-21600000),mon=move(d.toISOString().slice(0,10),-((d.getUTCDay()+6)%7)),stop=Math.min(pair.end,Date.parse(mon+'T00:00:00-06:00')+604800000);byWeek.set(mon,(byWeek.get(mon)||0)+(stop-s)/36e5);s=stop}}
 for(let [w,h] of byWeek){let items=production.filter(x=>(x.employeeId===id||(!x.employeeId&&x.employeeName===name))&&inDate(x)&&x.date>=w&&x.date<move(w,7)),q=items.length?window.DarkisProduction?.totals(items)?.produced:null,special=/tania/i.test(name)&&w==='2026-12-28',complete=f.from<=w&&f.to>=move(w,6)&&day>move(w,6)
 data.push([name,w,h.toFixed(2),special?'17–19.5 h · feriado '+(h/4).toFixed(2)+' h est.':'—',special?Math.max(0,h-19.5).toFixed(2):'—',q??'—',q!=null?(q/h).toFixed(1):'—',special&&complete&&q?money(1350/q):'—',[...new Set(items.map(x=>x.activityType||'Producción'))].join(', ')])}}
 let payments=(window.darkisPayrollRemotePayments||[]).filter(p=>valid(p)&&inDate({date:p.paymentDate}))
 html+=panel('Nómina pagada',table('Persona|Fecha|Bruto|Descuentos|Pago',payments.map(p=>[p.employeeName,p.paymentDate,money(p.grossAmount??null),money(p.deductionCents==null?null:p.deductionCents/100),money(p.amount)])))
 html+=panel('Horas y producción semanal',table('Persona|Semana del|Horas|Meta presencial|Sobre meta|Piezas|Piezas/h|Mano de obra est.|Tareas',data.sort((a,b)=>b[1].localeCompare(a[1])))+note('Incluye turnos abiertos y todas las tareas. Revisa semanas parciales antes de comparar. El feriado de Tania se estima aparte.'))
 html+='<button data-goiq="payroll_admin">Consultar pagos y cortes</button>'
 }
 if(page===4){
 let flags=[],seen=new Set,add=(level,x,why,action)=>flags.push([level,x.date,route(x)==='Sin punto'?x.concept||x.product||person(x):route(x),why,action,x.ticketId||x.id,x])
 for(let x of [...sales,...(full?costs:[])]){let id=x.id;if(id&&seen.has(id))add(1,x,'Identificador repetido','Comparar con el comprobante');seen.add(id)
 if(x.qty!=null&&x.unitPrice!=null&&Math.abs(x.qty*x.unitPrice-x.total)>.011)add(1,x,'Cantidad × precio difiere del total','Verificar redondeo y ajustes')
 if(['Revisar','Por identificar'].includes(x.priceStatus))add(2,x,x.product+' · '+money(num(x.unitPrice))+' / esperado '+money(x.expectedPrice==null?null:+x.expectedPrice),'Consultar precio vigente y convenio')
 if(num(x.commission)>0&&num(x.commission)>num(x.total))add(1,x,'Comisión superior a venta','Revisar base')}
 for(let x of routes){let t=x.trade,g=qty(x,'delivered'),r=qty(x,'removed')
 if(t&&t.receivedCents>t.chargeCents)add(1,x,'Recibido superior a la nota','Revisar abono')
 if(t?.exchangeCents&&t.creditedQty<t.exchangeQty)add(3,x,'Descuento parcial · '+money(t.exchangeCents/100),'Confirmar excepción en nota')
 if(g+num(x.unreplacedRemoved)!==num(x.paid)+r&&t?.mode!=='consignment')add(2,x,g+' entregados, '+x.paid+' vendidos, '+r+' retirados','Revisar retiro sin reposición o consignación')}
 if(full)for(let x of cache['clock-records-data']||[]){if(!valid(x)||!Number.isFinite(x.timestamp)||!inDate({date:new Date(x.timestamp-21600000).toISOString().slice(0,10)}))continue;let key=x.employeeId+'-'+x.timestamp+'-'+x.type;if(seen.has(key))add(2,{...x,date:new Date(x.timestamp).toISOString().slice(0,10)},'Marcación coincidente','Revisar dispositivo');seen.add(key)}
 if(full){
 for(let c of (db.cashCuts||[]).filter(valid).filter(inDate)){
 let diff=num(c.closing)-num(c.opening)-num(c.sales)+num(c.expenses)-num(c.deposits)+num(c.withdrawals)
 if(Math.abs(diff)>.009)add(1,c,'Diferencia de caja '+money(diff),'Comparar apertura, ventas, egresos y cierre')
}
let py=window.darkisPayrollRemotePayments||cache['payroll-payments']||[]
 for(let p of py.filter(valid)){let x={...p,date:p.paymentDate};if(!inDate(x))continue
 let entries=costs.filter(y=>y.id==='payroll_'+p.requestId)
 if(entries.length===1&&Math.abs(entries[0].amount-p.amount)>.009)add(1,x,'Pago y gasto de nómina difieren','Comparar contra el recibo');if(!entries.length)add(2,x,'Pago sin gasto enlazado','Buscar registro manual antes de conciliar')
 if(entries.length>1)add(1,x,'Pago con más de un gasto','Verificar duplicidad')}
 for(let x of window.DarkisInventory?.debtSummary?.()||[]){if(valid(x)&&inDate(x)&&x.status!=='paid'&&x.status!=='settled')add(3,x,'Revisar retiro o descuento · '+(x.concept||x.reason||x.note||x.description||''),'Contrastar con nómina antes de descontar')}
 }
 if(full){
 let rows=(db.cashCuts||[]).filter(valid).filter(inDate)
 let checks=rows.map(c=>[c.date,c.responsible,c.shift,money(c.opening),money(c.sales),money(c.expenses),money(c.deposits),money(c.withdrawals),money(c.closing),money(num(c.closing)-num(c.opening)-num(c.sales)+num(c.expenses)-num(c.deposits)+num(c.withdrawals))])
 html+='<details><summary>Ver '+rows.length+' cortes de caja y diferencias</summary>'+table('Fecha|Persona|Turno|Inicio|Ventas|Gastos|Entradas|Salidas|Cierre|Diferencia',checks)+'</details>'
}
html+=panel('Revisión · '+flags.length+' señales',note('Las coincidencias requieren comprobación. Ningún registro se corrige automáticamente.')+flags.sort((a,b)=>a[0]-b[0]).map(([l,d,k,w,a,id,x])=>'<details><summary>'+esc(['','Alta','Revisar','Informativa'][l]+' · '+d+' · '+k+' · '+w)+'</summary>'+note(a+' · '+id)+(x.note||x.notes?note(x.note||x.notes):'')+(x.remainingCents?note('Pendiente '+money(x.remainingCents/100)):'')+table('Producto|Cantidad|Total',sales.filter(x=>(x.ticketId||x.id)===id||x.ticketId==='ext_'+id).map(x=>[x.product,x.qty,money(x.total)]))+'</details>').join(''))
 }
 let scroll=dlg.scrollTop,opened=[...dlg.querySelectorAll('details[open] summary')].map(x=>x.textContent);dlg.innerHTML=html;for(let a of dlg.querySelectorAll('details summary'))if(opened.includes(a.textContent))a.parentElement.open=true;dlg.scrollTop=scroll
}
})()



