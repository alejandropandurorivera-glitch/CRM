/* Asistente local explicable: recomendaciones estadísticas, sin enviar datos a un modelo externo. */
(()=>{'use strict';const flavors=['Clásicos','Red velvet','Oreo',"M&M's",'Intenso','Galleta blanca','Galleta amargo','Mini clásico','Protein brownie'],days=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],date=()=>DarkisClientPolicy.today(),add=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*86400000).toISOString().slice(0,10),weekday=d=>new Date(d+'T12:00:00Z').getUTCDay();
const daysFor=c=>Array.isArray(c.receivingDays)?[...new Set(c.receivingDays.filter(d=>Number.isInteger(d)&&d>=0&&d<=6))]:(c.id==='HIST-d0e2eca395'||(!/guadalajara|zapopan/i.test(c.city||'')&&['guadalupe','puntoguadalupe','minisuperguadalupe'].includes(String(c.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,''))))?[4]:[];
function reception(c,day=date()){const selected=daysFor(c);if(!selected.length)return{allowed:true,label:'Sin restricción de día',next:day};let n=0;while(n<7&&!selected.includes(weekday(add(day,n))))n++;return{allowed:selected.includes(weekday(day)),label:'Recibe '+selected.map(d=>days[d]).join(', '),next:add(day,n)}}
const quantity=(s,k)=>Number(s[k+'Total'])||(s[k]||[]).reduce((n,r)=>n+Number(r.qty||0),0);
// Regresión ridge pequeña entrenada en las visitas anteriores de este punto.
function forecast(rows){const history=rows.slice().sort((a,b)=>String(a.date).localeCompare(String(b.date))).slice(-16);if(history.length<6)return null;const scale=Math.max(1,...history.map(s=>Number(s.paid)||0)),matrix=Array.from({length:4},(_,i)=>Array.from({length:5},(_,j)=>i===j?(i===0?.01:.25):0));for(let t=1;t<history.length;t++){const prev=history[t-1],x=[1,t/history.length,(Number(prev.paid)||0)/scale,quantity(prev,'removed')/Math.max(1,quantity(prev,'delivered'))],y=(Number(history[t].paid)||0)/scale;for(let i=0;i<4;i++){for(let j=0;j<4;j++)matrix[i][j]+=x[i]*x[j];matrix[i][4]+=x[i]*y}}for(let i=0;i<4;i++){let pivot=i;for(let j=i+1;j<4;j++)if(Math.abs(matrix[j][i])>Math.abs(matrix[pivot][i]))pivot=j;[matrix[i],matrix[pivot]]=[matrix[pivot],matrix[i]];const div=matrix[i][i];if(Math.abs(div)<1e-9)return null;for(let k=i;k<5;k++)matrix[i][k]/=div;for(let j=0;j<4;j++)if(j!==i){const factor=matrix[j][i];for(let k=i;k<5;k++)matrix[j][k]-=factor*matrix[i][k]}}const last=history.at(-1),features=[1,1,(Number(last.paid)||0)/scale,quantity(last,'removed')/Math.max(1,quantity(last,'delivered'))],raw=features.reduce((n,x,i)=>n+x*matrix[i][4],0)*scale,average=history.slice(-4).reduce((n,s)=>n+(Number(s.paid)||0),0)/4;return Number.isFinite(raw)?{paid:Math.max(0,Math.min(average*1.4,Math.max(average*.6,raw))),sample:history.length}:null}
// La captura actual es provisional hasta guardar; nunca modifica el historial ni los campos.
function estimate(client,{excludeId='',retired=0,removed=[],currentObserved=false,observedProducts=[],date:visitDate=date()}={}){
 const selected=/^\d{4}-\d{2}-\d{2}$/.test(visitDate)?visitDate:date();
 const eligible=(client.sales||[]).filter(s=>s.id!==excludeId&&String(s.date||'').slice(0,10)<=selected&&(Number(s.paid)>0||quantity(s,'delivered')>0)).slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,16),sales=eligible.slice(0,4);
 if(!sales.length)return{available:false,reason:'Sin historial suficiente. Captura un surtido inicial.'};
 const delivered=sales.reduce((n,s)=>n+quantity(s,'delivered'),0),back=sales.reduce((n,s)=>n+quantity(s,'removed'),0),paid=sales.reduce((n,s)=>n+Math.max(0,Number(s.paid)||0),0),ratio=delivered?back/delivered:0,learned=forecast(eligible);
 let target=Math.round(delivered/sales.length),reason='Mantén un surtido cercano al promedio.';
 if(learned)target=Math.round(target*.6+learned.paid*.4);
 if(ratio>=.5){target=Math.max(0,Math.round(paid/sales.length));reason='Cambios frecuentes: reduce el surtido.'}
 else if(ratio>=.25){target=Math.max(1,Math.round(target*.8));reason='Reduce el surtido por los cambios recientes.'}
 else if(sales.length>=3&&sales.slice(0,3).every(s=>quantity(s,'removed')===0)&&sales[0].paid>=sales[1].paid){target=Math.min(target+3,Math.ceil(target*1.15));reason='Sin cambios recientes: prueba un aumento pequeño.'}
 const current=new Map();for(const row of removed||[]){const qty=Number(row.qty);if(row.product&&Number.isInteger(qty)&&qty>=0)current.set(row.product,(current.get(row.product)||0)+qty)}
 const actualRetired=Math.max([...current.values()].reduce((n,q)=>n+q,0),Number.isInteger(retired)&&retired>0?retired:0),observed=currentObserved||actualRetired>0,touched=new Set(observedProducts||[]),previous=sales[0],lastQty=quantity(previous,'delivered');
 if(observed&&actualRetired>0){const rate=Math.min(1,actualRetired/Math.max(1,lastQty));target=Math.max(0,Math.round(target*(rate>=.9?0:1-rate*.65)));reason='Hoy retiras '+actualRetired+': reduce a '+target+' dejados.'}
 else if(observed&&actualRetired===0){
  // Un cero tocado es evidencia de ese sabor; los demás ceros sin tocar no lo son.
  if(!touched.size||flavors.filter(p=>(previous.delivered||[]).some(x=>x.product===p&&Number(x.qty)>0)).every(p=>touched.has(p))){target=Math.min(target+1,Math.ceil(Math.max(1,lastQty)*1.15));reason='Hoy sin retirados: prueba un aumento pequeño.'}
  else reason='Sin retirados en los sabores capturados; conserva el promedio.';
 }
 if(sales.length>=3){
 const elapsed=(a,b)=>(Date.parse(a)-Date.parse(b))/86400000
 const gaps=sales.slice(1).map((s,i)=>elapsed(sales[i].date,s.date)).filter(n=>n>0&&n<=60).sort((a,b)=>a-b)
 const interval=gaps[Math.floor(gaps.length/2)],age=elapsed(selected,previous.date)
 const same=eligible.filter(s=>s.date.slice(5,7)===selected.slice(5,7))
 let factor=interval&&age>0?Math.max(.9,Math.min(1.1,age/interval)):1
 if(same.length>=3&&eligible.length>=8){const avg=xs=>xs.reduce((a,s)=>a+(+s.paid||0),0)/xs.length;factor*=Math.max(.9,Math.min(1.1,avg(same)/Math.max(1,avg(eligible))))}
 if(previous.expiryDate&&previous.expiryDate<=selected&&actualRetired)factor*=.9
 target=Math.max(0,Math.round(target*factor))
 }
 const known=flavors.map(product=>{
  const given=sales.reduce((n,s)=>n+(s.delivered||[]).filter(x=>x.product===product).reduce((a,x)=>a+Number(x.qty||0),0),0),returned=sales.reduce((n,s)=>n+(s.removed||[]).filter(x=>x.product===product).reduce((a,x)=>a+Number(x.qty||0),0),0);
  let weight=given*(returned>=given*.5&&returned>=2?.15:returned>0?.6:1);
  const todayBack=current.get(product)||0,previousGiven=(previous.delivered||[]).filter(x=>x.product===product).reduce((n,x)=>n+Number(x.qty||0),0),basis=previousGiven||given/sales.length;
  if(observed&&todayBack>0){const rate=Math.min(1,todayBack/Math.max(1,basis));weight*=rate>=.9?0:Math.max(.05,1-rate*.9)}
  else if(observed&&todayBack===0&&touched.has(product)&&given>0)weight*=1.05;
  return{product,given,back:returned,todayBack,weight};
 });
 const knownRetired=known.reduce((n,x)=>n+x.todayBack,0),unknownRetired=actualRetired-knownRetired;
 const sum=known.reduce((n,x)=>n+x.weight,0);
 if(!sum){if(observed&&actualRetired>0)return{available:true,target:0,paid:0,items:[],reason:'Muchos retirados hoy. Sugiero no dejar más por ahora.',sample:sales.length,confidence:'Baja',currentObserved:true,currentRetired:actualRetired,unknownRetired};return{available:false,target,reason:'Faltan sabores identificados para proponer el surtido.'}}
 const allocation=known.map(x=>({...x,qty:Math.floor(target*x.weight/sum),fraction:target*x.weight/sum%1}));let left=target-allocation.reduce((n,x)=>n+x.qty,0);
 for(const item of [...allocation].sort((a,b)=>b.fraction-a.fraction))if(left>0&&item.weight>0){item.qty++;left--}
 if(observed&&actualRetired>0){const highest=known.filter(x=>x.todayBack>0).sort((a,b)=>b.todayBack-a.todayBack)[0];if(highest)reason+=' '+highest.product+': '+highest.todayBack+' retirados, deja '+(allocation.find(x=>x.product===highest.product)?.qty||0)+'.';if(unknownRetired>0)reason+=' '+unknownRetired+' sin sabor identificado.'}
 return{available:true,target,paid:Math.max(0,target-actualRetired),items:allocation.filter(x=>x.qty>0).map(({product,qty})=>({product,qty})),reason,sample:sales.length,confidence:sales.length>=3?'Media':'Baja',currentObserved:observed,currentRetired:actualRetired,unknownRetired};
}

function rawSuggestion(client,options={}){
 const base=estimate(client,options)
 const changes=new Map()
 for(const {product,qty} of options.removed||[]){
  const q=Number(qty)
  if(!Number.isInteger(q)||q<0)return {available:false,reason:'Revisa las cantidades de cambio.'}
  if(q&&flavors.includes(product))changes.set(product,(changes.get(product)||0)+q)
 }
 const identified=[...changes.values()].reduce((n,q)=>n+q,0)
 const floor=Math.max(identified,base.currentRetired||0,Number(options.retired)||0)
 if(!floor)return base
 if(!Number.isSafeInteger(floor)||floor>flavors.length*10000)return {available:false,reason:'Revisa las cantidades de cambio.'}
 const target=Math.max(floor,base.available?base.target:0)
 const weights=base.items?.length?base.items:[...changes].map(([product,qty])=>({product,qty}))
 if(!weights.length)weights.push({product:flavors[0],qty:1})
 const weight=weights.reduce((n,x)=>n+x.qty,0)
 const extra=target-identified
 const fractions=weights.map(x=>{
  const share=x.qty*extra/weight
  changes.set(x.product,(changes.get(x.product)||0)+Math.floor(share))
  return {product:x.product,fraction:share%1}
 }).sort((a,b)=>b.fraction-a.fraction)
 let left=target
 for(const [key,q] of changes){changes.set(key,Math.min(q,10000));left-=changes.get(key)}
 for(const x of fractions)if(left&&changes.get(x.product)<10000){changes.set(x.product,changes.get(x.product)+1);left--}
 if(left)return {available:false,reason:'Distribuye al menos '+floor+' piezas para los cambios.'}
 const items=[...changes].filter(([,qty])=>qty>0).map(([product,qty])=>({product,qty}))
 return {...base,items,available:true,target,paid:target-floor,currentRetired:floor,currentObserved:true,reason:'Deja '+target+' piezas: '+floor+' para cambio y '+(target-floor)+' adicionales.'}
}

function suggest(client,options={}){
 const result=rawSuggestion(client,options)
 if(!result.available)return result
 const M=window.DarkisInventoryModel,b=window.DarkisInventory?.state?.(),stock=M&&b?.version?M.pool(b):null
 const pro='Protein brownie'
 const removed=new Map()
 for(const x of options.removed||[])removed.set(x.product,(removed.get(x.product)||0)+Number(x.qty||0))
 const history=(client.sales||[]).filter(s=>!s.deleted&&s.id!==options.excludeId&&s.date<=(options.date||date())&&s.delivered?.length).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8)
 const get=(x,k,p)=>(x[k]||[]).reduce((n,i)=>n+(i.product===p?Number(i.qty):0),0)
 const min=Math.max(result.currentRetired||0,Number(options.retired||0),[...removed.values()].reduce((x,y)=>x+y,0))
 const original=result.items||[]
 const pool=flavors.map(p=>{
 let sent=0,back=0,sold=0
 history.forEach((x,j)=>{const w=1/(1+.25*j);sent+=get(x,'delivered',p)*w;back+=get(x,'removed',p)*w;sold+=get(x,'items',p)*w})
 const returned=removed.get(p)||0,ratio=back/Math.max(1,sent),base=original.find(x=>x.product===p)?.qty||0
 let weight=(sold*.65+Math.max(0,sent-back)*.35+base*.3)/(1+ratio*3)
 let cap=returned>=3||returned&&ratio>=.35?0:returned?1:10000
 if(p===pro&&options.noProtein)cap=0
 if(returned)weight*=.18
 return {product:p,weight,cap,qty:0}
 })
 const alternatives=pool.filter(x=>x.weight>0&&x.cap>0)
 if((history.length&&removed.size||options.noProtein)&&alternatives.length){
 let left=Math.max(min,result.target)
 while(left>0){
 let best=null
 for(const v of alternatives)if(v.qty<v.cap&&(!best||v.weight/(v.qty+1)>best.weight/(best.qty+1)))best=v
 if(!best)break
 best.qty++;left--
 }
 if(!left)result.items=alternatives.filter(x=>x.qty).map(({product,qty})=>({product,qty}))
 else if(options.noProtein)return {available:false,reason:'No hay otros sabores con historial suficiente. Captura manualmente al menos '+min+' piezas.'}
 }else if(options.noProtein&&original.some(i=>i.product===pro))return {available:false,reason:'Sin historial de otros sabores. Captura el surtido manualmente. Mínimo '+min+'.'}
 result.noProteinOption=Boolean(stock&&stock[M.productIndex(pro)]===0&&result.items.some(x=>x.product===pro))
 result.reason='Deja '+result.target+' piezas · '+min+' para cambios.'+(options.noProtein?' Sin proteína.':'')

 if(M&&b?.version){const stock=M.pool(b),short=[]
 for(const i of result.items){let k=M.productIndex(i.product);if(k>=0&&stock[k]<i.qty)short.push(i.product+' ('+(i.qty-stock[k])+')')}
 if(short.length)result.reason+=' Faltan en inventario: '+short.join(', ')+'. Confirma antes de entregar.'}
 return result
}
window.DarkisRouteInsights={suggest,forecast,reception,daysFor,days};
})();
