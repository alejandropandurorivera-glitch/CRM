/* Operaciones Spark: transacciones Firestore y permisos por cuenta Google. */
(()=>{'use strict';
const L=(()=>{'use strict';

class InputError extends Error{constructor(message){super(message);this.code='invalid-argument'}}
class DomainError extends Error{constructor(code,message){super(message);this.code=code}}
const fail=message=>{throw new InputError(message)};
function text(v,max=200,required=false){if(typeof v!=='string'||v.length>max||(required&&!v.trim()))fail('Revisa el texto o concepto.');return v.trim()}
function id(v){return typeof v==='string'&&/^[A-Za-z0-9_-]{1,180}$/.test(v)?v:fail('Folio inválido.')}
function date(v){if(typeof v!=='string'||!/^20\d\d-\d\d-\d\d$/.test(v)||(!Number.isFinite(new Date(v+'T12:00:00Z').getTime())||new Date(v+'T12:00:00Z').toISOString().slice(0,10)!==v))fail('Fecha inválida.');return v}
function integer(v,min=0,max=100000000){return Number.isSafeInteger(v)&&v>=min&&v<=max?v:fail('Revisa el monto o cantidad.')}
function canonical(v){if(Array.isArray(v))return v.map(canonical);if(v&&typeof v==='object')return Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])]));return v}
async function hash(v){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(canonical(v))))),b=>b.toString(16).padStart(2,'0')).join('')}
function plan(input){const day=date(input.date),clients=input.clientIds??input.assignedClientIds??[];if(input.id!==day||!Array.isArray(clients)||clients.length>200||new Set(clients).size!==clients.length)fail('Revisa la fecha y los clientes asignados.');clients.forEach(id);const notes=input.clientNotes||{};if(!notes||typeof notes!=='object'||Array.isArray(notes)||Object.keys(notes).length>200)fail('Revisa las notas por cliente.');for(const[k,v]of Object.entries(notes)){id(k);text(v,2000)}return{id:day,date:day,city:['all','tepa','gdl'].includes(input.city)?input.city:fail('Selecciona la plaza.'),targetClients:integer(input.targetClients??input.targetCount,0,1000),newClientTarget:integer(input.newClientTarget,0,1000),clientIds:clients,notes:text(input.notes||'',3000),clientNotes:notes,revision:integer(input.revision??0,0)}}
function warehouse(input,before){const kind=input.kind;if(!['opening','charge','payment','adjustment'].includes(kind))fail('Tipo de movimiento inválido.');const concept=text(input.concept||'',300,true),reason=text(input.reason||'',600,kind==='adjustment');const prior=before||{balanceCents:0,version:0,initialized:false};if(input.expectedVersion!==undefined&&integer(input.expectedVersion)!==prior.version)fail('El saldo cambió. Actualiza antes de registrar.');if(kind==='opening'&&prior.initialized)fail('El saldo inicial ya fue registrado.');if(kind!=='opening'&&!prior.initialized)fail('Primero registra el saldo inicial de la bodega, incluso si es cero.');let delta;if(kind==='adjustment'&&input.targetBalanceCents!==undefined)delta=integer(input.targetBalanceCents)-prior.balanceCents;else{const amount=integer(input.amountCents,kind==='opening'?0:kind==='adjustment'?-100000000:1);delta=kind==='payment'?-amount:amount}if(kind==='adjustment'&&delta===0)fail('La corrección no cambia el saldo.');const balance=integer(prior.balanceCents+delta);return{movement:{id:id(input.id),date:date(input.date),kind,amountCents:kind==='adjustment'?delta:Math.abs(delta),deltaCents:delta,concept,reason,beforeCents:prior.balanceCents,afterCents:balance},account:{id:'main',balanceCents:balance,version:prior.version+1,initialized:true}}}
function trade(input){const type=input.type||input.kind;if(!['invoice','payment','complement'].includes(type))fail('Tipo de seguimiento inválido.');const notes=input.noteIds;if(!Array.isArray(notes)||notes.length<1||notes.length>100||new Set(notes).size!==notes.length)fail('Selecciona las notas sin repetir.');notes.forEach(id);const result={id:id(input.id),type,clientId:id(input.clientId),noteIds:notes,date:date(input.date),amountCents:integer(input.amountCents),method:['cash','deposit','transfer',''].includes(input.method||'')?input.method||'':fail('Método inválido.'),folio:text(input.folio||'',120,type!=='payment')};if(type==='payment'){if(notes.length>10)fail('Selecciona hasta 10 notas por abono.');if(!result.amountCents||!result.method)fail('Captura el pago y su método.');if(!Array.isArray(input.allocations)||input.allocations.length!==notes.length)fail('Distribuye el pago entre sus notas.');result.allocations=input.allocations.map(a=>({noteId:id(a.noteId),cents:integer(a.cents,1),darkisCents:integer(a.darkisCents)}));if(new Set(result.allocations.map(a=>a.noteId)).size!==notes.length||result.allocations.some(a=>!notes.includes(a.noteId)||a.darkisCents>a.cents)||result.allocations.reduce((n,a)=>n+a.cents,0)!==result.amountCents)fail('La distribución del pago no coincide.')}if(type==='complement'){result.paymentId=id(input.paymentId);if(result.amountCents!==0)fail('El complemento no registra otro cobro.')}return result}
function validateTrade(event,notes,history){
 const amount=n=>{const t=n.trade||{};return t.chargeCents??t.totalCents??Math.round(Number(n.total||0)*100)};
 const paid=(nid)=>history.filter(e=>e.type==='payment').flatMap(e=>e.allocations||[]).filter(a=>a.noteId===nid).reduce((n,a)=>n+a.cents,0);
 if(event.type==='invoice'){
  if(history.some(e=>e.type==='invoice'&&e.noteIds.some(id=>event.noteIds.includes(id))))throw new DomainError('already-exists','Una de esas notas ya está facturada.');
  const expected=event.noteIds.reduce((n,id)=>n+amount(notes.get(id)),0);if(event.amountCents!==expected)throw new DomainError('invalid-argument','El importe de la factura no coincide con sus notas.');
 }
 if(event.type==='payment')for(const a of event.allocations){const n=notes.get(a.noteId),t=n.trade||{},initial=t.receivedCents??t.paidCents??0,total=amount(n),balance=total-initial-paid(a.noteId);if(a.cents>balance)throw new DomainError('failed-precondition','El pago supera el saldo de una nota. Actualiza los cobros.');const totalDarkis=integer(t.darkisChargeCents??total),priorDarkis=Math.min(totalDarkis,Math.round(initial*totalDarkis/total)+history.filter(e=>e.type==='payment').flatMap(e=>e.allocations||[]).filter(p=>p.noteId===a.noteId).reduce((v,p)=>v+p.darkisCents,0)),dueDarkis=Math.max(0,totalDarkis-priorDarkis),expected=Math.min(a.cents,dueDarkis,a.cents===balance?dueDarkis:Math.round(a.cents*totalDarkis/total));if(a.darkisCents!==expected)throw new DomainError('invalid-argument','El importe para Darkis no coincide con el abono.');}
 if(event.type==='complement'){
  let payment=history.find(e=>e.id===event.paymentId&&e.type==='payment');
  if(!payment&&event.noteIds.length===1&&event.paymentId==='initial_'+event.noteIds[0]){const n=notes.get(event.noteIds[0]);if((n?.trade?.receivedCents||0)>0)payment={noteIds:event.noteIds}}
  if(!payment||payment.noteIds.length!==event.noteIds.length||event.noteIds.some(id=>!payment.noteIds.includes(id)))throw new DomainError('failed-precondition','No se encontró el pago correspondiente.');
  if(event.noteIds.some(id=>!history.some(e=>e.type==='invoice'&&e.noteIds.includes(id))))throw new DomainError('failed-precondition','Primero registra la factura de estas notas.');
  if(history.some(e=>e.type==='complement'&&e.paymentId===event.paymentId))throw new DomainError('already-exists','Este pago ya tiene complemento.');
 }
}

return {DomainError,validateTrade,InputError,fail,text,id,date,integer,canonical,hash,plan,warehouse,trade};})();
class HttpsError extends Error{constructor(code,message){super(message);this.code=code}}
const wrap=fn=>async req=>{try{return await fn(req)}catch(e){if(e.code)throw e;throw new HttpsError('failed-precondition',e.message||'No se confirmó el movimiento. Reintenta el mismo folio.')}};
window.DarkisSpark={async call(context,name,input){
const {sdk,db:store,user}=context;if(!sdk||!store||!user)throw Error('Conecta tu cuenta para confirmar el movimiento.');
const snap=s=>({exists:s.exists(),data:()=>s.data()});
const doc=path=>({ref:sdk.doc(store,path)});
const db={doc,collection:path=>({doc:()=>({ref:sdk.doc(sdk.collection(store,path))}),where:(field,op,value)=>({query:sdk.query(sdk.collection(store,path),sdk.where(field,op,value))})}),
runTransaction:fn=>sdk.runTransaction(store,tx=>fn({
get:async target=>target.query?{docs:(await sdk.getDocsFromServer(target.query)).docs.map(snap)}:snap(await tx.get(target.ref)),
getAll:(...refs)=>Promise.all(refs.map(async r=>snap(await tx.get(r.ref)))),set:(r,data)=>tx.set(r.ref,data)
}))};
const FieldValue={serverTimestamp:sdk.serverTimestamp};const exports={};
async function authorize(req,roles){const s=await sdk.getDocFromServer(sdk.doc(store,'accessRoles',user.uid)),g=s.data();if(!s.exists()||!g.enabled||!roles.includes(g.role)||!user.providerData?.some(p=>p.providerId==='google.com'))throw new HttpsError('permission-denied','Esta cuenta no puede realizar esa acción.');return{uid:user.uid,role:g.role}}
exports.sendCoachMessage=wrap(async req=>{
 const actor=await authorize(req,['admin','supervisor']),input=req.data||{},id=L.id(input.id),text=L.text(input.text,1200,true),kind=['encouragement','focus','recognition'].includes(input.kind)?input.kind:'encouragement',hash=await L.hash({text,kind});
 return db.runTransaction(async tx=>{const ref=db.doc('routeCoachMessages/'+id),old=await tx.get(ref);if(old.exists){if(old.data().inputHash!==hash||old.data().ownerUid!==actor.uid)throw new HttpsError('already-exists','Este folio ya corresponde a otro mensaje.');return{id}}const data={id,text,kind,createdBy:actor.uid,authorRole:actor.role,createdAt:FieldValue.serverTimestamp()};tx.set(ref,{ownerUid:actor.uid,data,inputHash:hash,updatedAt:FieldValue.serverTimestamp()});return{id}});
});
exports.supervisionWrite=wrap(async req=>{
 const actor=await authorize(req,['admin','supervisor']),input=req.data?.input||{},action=req.data?.action;
 if(action==='savePlan'){
  const plan=L.plan(input);return db.runTransaction(async tx=>{const ref=db.doc('dailyRoutePlans/'+plan.id),old=await tx.get(ref),prior=old.data()?.data;if((prior?.revision||0)!==plan.revision)throw new HttpsError('aborted','El plan cambió en otro dispositivo. Actualiza antes de guardar.');for(const id of plan.clientIds){const c=await tx.get(db.doc('routeClients/'+id));if(!c.exists||c.data().data?.deleted)throw new HttpsError('failed-precondition','Un cliente asignado ya no está disponible. Actualiza la lista.')}const now=new Date().toISOString(),data={...plan,revision:plan.revision+1,updatedAt:now,updatedBy:actor.uid,createdAt:prior?.createdAt||now};tx.set(ref,{ownerUid:old.data()?.ownerUid||actor.uid,data,updatedAt:FieldValue.serverTimestamp()});tx.set(db.collection('supervisionAudit').doc(),{actorUid:actor.uid,action:'savePlan',target:plan.id,before:prior||null,after:data,at:FieldValue.serverTimestamp()});return data});
 }
 if(action==='warehouseMovement'||action==='supplierMovement'){
  const mid=L.id(input.id),fingerprint=await L.hash(input);return db.runTransaction(async tx=>{const ref=db.doc('warehouseLedger/'+mid),account=db.doc('warehouseAccounts/main'),[old,balance]=await tx.getAll(ref,account);if(old.exists){if(old.data().inputHash!==fingerprint)throw new HttpsError('already-exists','Ese folio ya corresponde a otro movimiento.');return old.data().data}const next=L.warehouse(input,balance.data()?.data),now=new Date().toISOString(),data={...next.movement,createdAt:now,createdBy:actor.uid,actorUid:actor.uid};tx.set(ref,{ownerUid:actor.uid,data,inputHash:fingerprint,updatedAt:FieldValue.serverTimestamp()});tx.set(account,{ownerUid:actor.uid,data:{...next.account,lastMovementId:mid,updatedAt:now,updatedBy:actor.uid},updatedAt:FieldValue.serverTimestamp()});return data});
 }
 throw new HttpsError('invalid-argument','Acción desconocida.');
});
exports.saveTradeEvent=wrap(async req=>{
 const actor=await authorize(req,['admin','route']),event=L.trade(req.data||{});
 if(event.type!=='payment'&&actor.role!=='admin')throw new HttpsError('permission-denied','Sólo administrador registra facturas y complementos.');
 if(event.type==='payment'&&actor.role!=='admin'&&event.noteIds.length>1)throw new HttpsError('invalid-argument','Registra una nota por abono; el administrador puede agrupar hasta 10.');
 const inputHash=await L.hash(event);
 return db.runTransaction(async tx=>{
  const ref=db.doc('tradeEvents/'+event.id),old=await tx.get(ref);
  if(old.exists){if(old.data().inputHash!==inputHash)throw new HttpsError('already-exists','Este folio corresponde a otro movimiento.');return old.data().data}
  // Serializa operaciones del cliente; evita dos cobros concurrentes sobre el mismo saldo.
  const guard=db.doc('_tradeLocks/'+event.clientId);await tx.get(guard);
  const client=await tx.get(db.doc('routeClients/'+event.clientId));if(!client.exists)throw new HttpsError('not-found','No se encontró el cliente.');
  const prior=await tx.get(db.collection('tradeEvents').where('data.clientId','==',event.clientId));
  const history=prior.docs.map(d=>d.data().data);
  const notes=new Map([...(client.data().data?.visits||[]),...(client.data().data?.sales||[])].map(v=>[v.id,v]));
  for(const nid of event.noteIds){if(!notes.has(nid)){const contribution=await tx.get(db.doc('routeContributions/'+nid));if(contribution.exists&&contribution.data().data?.customerId===event.clientId)notes.set(nid,contribution.data().data)}}
  for(const nid of event.noteIds)if(!notes.has(nid))throw new HttpsError('failed-precondition','Primero sincroniza las notas de venta.');
  const balanceWrites=[];
  if(event.type==='payment')for(const [allocationIndex,a] of event.allocations.entries()){
    const note=notes.get(a.noteId),clientData=client.data().data,visits=clientData.visits||[],sales=clientData.sales||[];
    const vi=visits.findIndex(n=>n.id===a.noteId),si=sales.findIndex(n=>n.id===a.noteId);
    const source=vi>=0?'visits':si>=0?'sales':'contribution',sourceIndex=vi>=0?vi:si>=0?si:0;
    const balanceRef=db.doc('tradeNoteBalances/'+event.clientId+'__'+a.noteId),previous=await tx.get(balanceRef);
    const priorPaid=history.filter(e=>e.type==='payment').flatMap(e=>e.allocations||[]).filter(x=>x.noteId===a.noteId).reduce((n,x)=>n+x.cents,0);
    if(previous.exists&&previous.data().paidCents!==priorPaid)throw new HttpsError('failed-precondition','El saldo cambió. Actualiza antes de registrar.');
    if(!previous.exists&&priorPaid&&actor.role!=='admin')throw new HttpsError('failed-precondition','El administrador debe confirmar primero el saldo de esta nota anterior.');
    balanceWrites.push({ref:balanceRef,data:{clientId:event.clientId,noteId:a.noteId,source,sourceIndex,paidCents:priorPaid+a.cents,darkisPaidCents:history.filter(e=>e.type==='payment').flatMap(e=>e.allocations||[]).filter(x=>x.noteId===a.noteId).reduce((n,x)=>n+x.darkisCents,0)+a.darkisCents,eventId:event.id,allocationIndex,updatedAt:FieldValue.serverTimestamp()}});
  }
  validateTrade(event,notes,history);
  const data={...event,actorUid:actor.uid,ownerUid:actor.uid,createdAt:new Date().toISOString()};
  tx.set(ref,{ownerUid:actor.uid,data,inputHash,updatedAt:FieldValue.serverTimestamp()});
  for(const w of balanceWrites)tx.set(w.ref,w.data);
  tx.set(guard,{updatedAt:FieldValue.serverTimestamp(),lastEvent:event.id});return data;
 });
});
const validateTrade=L.validateTrade;

const Payroll={get salary(){return window.DarkisSalary},get model(){return window.DarkisPayrollModel}};
function segment(value){if(typeof value!=='string'||!value||value.length>1200||value.includes('/')||value==='.'||value==='..')throw new HttpsError('invalid-argument','Folio inválido.');return value}
function holidayInput(input){
 const calculation=input.calculation==='hours'?'hours':'amount';let referenceHours=null,hourlyRateCents=null,amountCents;
 if(calculation==='hours'){referenceHours=Number(input.referenceHours);if(!Number.isFinite(referenceHours)||referenceHours<=0||referenceHours>24||Math.abs(referenceHours*100-Math.round(referenceHours*100))>.000001)L.fail('Revisa las horas de referencia.');hourlyRateCents=L.integer(input.hourlyRateCents,1,1000000);amountCents=Math.round(referenceHours*hourlyRateCents)}else amountCents=L.integer(input.amountCents,1,10000000);
 L.integer(amountCents,1,10000000);
 return{id:L.id(input.id),requestId:segment(input.requestId),ownerUid:segment(input.ownerUid),employeeId:segment(input.employeeId),date:L.date(input.date),reason:L.text(input.reason,240,true),calculation,referenceHours,hourlyRateCents,amountCents};
}
exports.grantPayrollHoliday=wrap(async req=>{
 const actor=await authorize(req,['admin']),input=holidayInput(req.data||{}),inputHash=await L.hash(input);
 return db.runTransaction(async tx=>{
  const grantRef=db.doc('payrollHolidayGrants/'+input.id),requestRef=db.doc('payrollRequests/'+input.ownerUid+'__'+input.requestId),paymentRef=db.doc('payrollPayments/'+input.requestId),[prior,snapshot,paid]=await tx.getAll(grantRef,requestRef,paymentRef);
  if(prior.exists){if(prior.data().inputHash!==inputHash)throw new HttpsError('already-exists','El folio pertenece a otra gratificación.');return prior.data().data}
  const r=snapshot.data()?.data;if(!r||snapshot.data().ownerUid!==input.ownerUid||r.ownerUid!==input.ownerUid||r.employeeId!==input.employeeId||!['pending','paid'].includes(r.status)||r.kind==='holiday-supplement')throw new HttpsError('failed-precondition','Selecciona un reporte de horas pendiente o pagado de esta persona.');
  if(r.status==='paid'&&!paid.exists)throw new HttpsError('failed-precondition','No se encontró el comprobante de pago original.');
  if((r.holidays||[]).length>=20)throw new HttpsError('failed-precondition','Este reporte ya tiene 20 gratificaciones.');
  const now=Date.now(),extra={...input,employeeName:r.employeeName,createdAt:now,createdBy:actor.uid},isPaid=r.status==='paid'||paid.exists,targetId=isPaid?'extra_'+input.id:r.id;
  extra.targetRequestId=targetId;
  const targetRef=isPaid?db.doc('payrollRequests/'+input.ownerUid+'__'+targetId):requestRef;
  if(isPaid){const existing=await tx.get(targetRef);if(existing.exists)throw new HttpsError('already-exists','Ya existe el reporte adicional de este feriado.');}
  let next;
  if(isPaid)next={id:targetId,kind:'holiday-supplement',parentRequestId:r.id,ownerUid:r.ownerUid,employeeId:r.employeeId,employeeName:r.employeeName,status:'pending',allocations:[],totalMinutes:0,totalSeconds:0,rate:0,deductions:[],deductionCents:0,returns:[],returnCreditCents:0,amount:input.amountCents/100,grossAmount:input.amountCents/100,holidays:[extra],holidayCents:input.amountCents,createdAt:now,updatedAt:now};
  else{const currentHoliday=r.holidayCents||0;if(currentHoliday!==(r.holidays||[]).reduce((n,g)=>n+g.amountCents,0))throw new HttpsError('failed-precondition','El reporte tiene gratificaciones inconsistentes.');next={...r,baseAmountCents:r.baseAmountCents??Math.round(r.amount*100)-currentHoliday,baseGrossAmountCents:r.baseGrossAmountCents??Math.round((r.grossAmount??r.amount)*100)-currentHoliday,amount:(Math.round(r.amount*100)+input.amountCents)/100,grossAmount:(Math.round((r.grossAmount??r.amount)*100)+input.amountCents)/100,holidays:[...(r.holidays||[]),extra],holidayCents:currentHoliday+input.amountCents,updatedAt:now};}
  next.holidayLastGrantId=input.id;
  tx.set(grantRef,{ownerUid:input.ownerUid,data:extra,inputHash,updatedAt:FieldValue.serverTimestamp()});
  tx.set(targetRef,{ownerUid:input.ownerUid,data:next,updatedAt:FieldValue.serverTimestamp()});return extra;
 });
});
exports.settleHolidayPayroll=wrap(async req=>{
 const input=req.data||{},owner=segment(input.ownerUid),requestId=segment(input.requestId),paymentDate=L.date(input.paymentDate),method=input.method||'Efectivo';
 if(!req.auth)throw new HttpsError('unauthenticated','Inicia sesión.');
 let actor;if(req.auth.uid===owner&&req.auth.token.firebase?.sign_in_provider==='anonymous')actor={uid:owner,role:'clock'};else actor=await authorize(req,['admin']);
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 if(paymentDate>today||!['Efectivo','Transferencia','Tarjeta'].includes(method))L.fail('Revisa la fecha y el método de pago.');
 return db.runTransaction(async tx=>{
  const requestRef=db.doc('payrollRequests/'+owner+'__'+requestId),paymentRef=db.doc('payrollPayments/'+requestId),[rSnap,pSnap]=await tx.getAll(requestRef,paymentRef);
  if(pSnap.exists){const p=pSnap.data();if(p.ownerUid!==owner||p.data.requestId!==requestId)throw new HttpsError('permission-denied','El folio pertenece a otra persona.');return p.data}
  const r=rSnap.data()?.data;if(!r||rSnap.data().ownerUid!==owner||r.ownerUid!==owner||r.status!=='pending'||!r.holidayCents||!Array.isArray(r.holidays)||!r.holidays.length||r.holidays.length>20)throw new HttpsError('failed-precondition','No se encontró un reporte pendiente con feriado.');
  if(r.attendanceVersion===40){const a=(await tx.get(db.doc('attendanceReviews/'+owner+'__'+segment(r.attendanceReviewId)))).data()?.data;if(!a||!['confirmed','approved'].includes(a.status)||a.employeeId!==r.employeeId||a.fingerprint!==r.attendanceFingerprint||a.deductionCents!==(r.attendanceDeductionCents||0)||a.extraCents!==(r.attendanceExtraCents||0))L.fail('La asistencia no coincide con el reporte.');}let extra=0;const holidayClaims=[],seenGrants=new Set();
  for(const h of r.holidays){if(seenGrants.has(h.id))L.fail('Gratificación duplicada.');seenGrants.add(h.id);const gr=db.doc('payrollHolidayGrants/'+L.id(h.id)),cl=db.doc('payrollHolidayClaims/'+h.id),[grant,claim]=await tx.getAll(gr,cl);const g=grant.data()?.data;if(!g||grant.data().ownerUid!==owner||g.targetRequestId!==r.id||g.employeeId!==r.employeeId||(await L.hash(g))!==(await L.hash(h))||claim.exists)throw new HttpsError('failed-precondition','El feriado ya se pagó o no corresponde a este reporte.');extra+=L.integer(g.amountCents,1,10000000);holidayClaims.push({ref:cl,data:{id:h.id,requestId:r.id,employeeId:r.employeeId,amountCents:g.amountCents}})}
  if(actor.role!=='admin'&&((r.allocations||[]).length+(r.deductions||[]).length+(r.returns||[]).length+(Payroll.salary.fixedRequest(r)?1:0)+r.holidays.length*2>8))throw new HttpsError('failed-precondition','El administrador debe confirmar este reporte por el número de conceptos.');
  if(extra!==r.holidayCents)L.fail('El monto de los feriados no coincide.');
  const base={...r,deductions:r.deductions||[],deductionCents:r.deductionCents||0,returns:r.returns||[],returnCreditCents:r.returnCreditCents||0,amount:(Math.round(r.amount*100)-extra)/100,grossAmount:(Math.round((r.grossAmount??r.amount)*100)-extra)/100},writes=[];let weeklyRef=null,returnFlag=false,historicalReturn=false;
  if(r.kind==='holiday-supplement'){
   if(r.allocations?.length||r.totalSeconds!==0||r.totalMinutes!==0||base.amount!==0||base.grossAmount!==0||(r.deductions||[]).length||(r.returns||[]).length)L.fail('Reporte adicional inconsistente.');
   const parent=await tx.get(db.doc('payrollPayments/'+segment(r.parentRequestId)));if(!parent.exists||parent.data().ownerUid!==owner||parent.data().data.employeeId!==r.employeeId)throw new HttpsError('failed-precondition','Falta el pago del reporte original.');
  }else{
   const claims=[];if(!Array.isArray(r.allocations)||(!r.allocations.length&&!(r.salaryMode==='weekly-fixed'&&r.attendanceVersion===40))||r.allocations.length>20)L.fail('Revisa los horarios seleccionados.');
   if(Payroll.salary.fixedRequest(base)){if(!Payroll.salary.validate(base))L.fail('Sueldo fijo inconsistente.');weeklyRef=db.doc('payrollWeeklyClaims/'+segment(r.salaryWeekKey));if((await tx.get(weeklyRef)).exists)throw new HttpsError('failed-precondition','Esta semana ya se pagó.');}
   for(const a of r.allocations){
    const claimRef=db.doc('payrollClaims/'+segment(a.key)),claim=await tx.get(claimRef);if(claim.exists)claims.push(claim.data().data);
    async function record(id){segment(id);let snap=await tx.get(db.doc('timeclockRecords/'+owner+'__'+id));if(!snap.exists)snap=await tx.get(db.doc('timeclockRecords/'+id));if(!snap.exists||snap.data().ownerUid!==owner)throw new HttpsError('failed-precondition','Falta un horario o pertenece a otra persona.');return snap.data().data}
    const en=await record(a.entryId),ex=await record(a.exitId);
    if(en.deleted||ex.deleted||en.type!=='entry'||ex.type!=='exit'||en.employeeId!==r.employeeId||ex.employeeId!==r.employeeId||en.timestamp!==a.start||ex.timestamp!==a.end||Math.round((ex.timestamp-en.timestamp)/1000)!==a.capacitySeconds||JSON.stringify([en.id,en.timestamp,ex.id,ex.timestamp])!==a.fingerprint)L.fail('Un horario cambió después de generar el reporte.');
   }
   const ids=new Set();let deduction=0,returns=0;
   if((r.deductions||[]).length>20||(r.returns||[]).length>20)L.fail('Demasiados descuentos o devoluciones.');
   for(const [i,d]of (r.deductions||[]).entries()){
    if(ids.has(d.id))L.fail('Descuento repetido.');ids.add(d.id);L.integer(d.cents,1);const debtRef=db.doc('employeeWithdrawals/'+segment(d.id)),claimRef=db.doc('payrollDeductionClaims/'+d.id),[debtSnap,c]=await tx.getAll(debtRef,claimRef);const debt=debtSnap.data()?.data;if(debt?.effectiveWeekStart&&(r.allocations||[]).some(a=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City'}).format(new Date(a.start))<debt.effectiveWeekStart))L.fail('Este descuento corresponde a una semana posterior.');const paid=c.data()?.data?.paidCents||0;
    if(!debt||debtSnap.data().ownerUid!==owner||debt.employeeId!==r.employeeId||paid+d.cents>debt.amountCents)L.fail('Un descuento ya fue aplicado o no corresponde.');deduction+=d.cents;writes.push({ref:claimRef,data:{id:d.id,paidCents:paid+d.cents,amountCents:debt.amountCents,lastRequestId:r.id,requestId:r.id,employeeId:r.employeeId,allocationIndex:i,updatedAt:Date.now()}})
   }
   ids.clear();for(const [i,c]of (r.returns||[]).entries()){
    if(ids.has(c.id))L.fail('Devolución repetida.');ids.add(c.id);const ref=db.doc('employeeReturns/'+segment(c.id)),claimRef=db.doc('payrollReturnClaims/'+c.id),[retSnap,claim]=await tx.getAll(ref,claimRef);const ret=retSnap.data()?.data;
    if(!ret||claim.exists||retSnap.data().ownerUid!==owner||ret.employeeId!==r.employeeId||ret.status==='voided'||ret.creditCents!==c.creditCents||ret.pieces!==c.pieces||ret.withdrawalId!==c.withdrawalId)L.fail('Una devolución ya fue abonada o no corresponde.');returns+=L.integer(ret.creditCents);historicalReturn||=Boolean(ret.historical);returnFlag||=Boolean(ret.historical)||ret.issuedPieces>0&&ret.totalReturnedPieces/ret.issuedPieces>.15;writes.push({ref:claimRef,data:{id:c.id,requestId:r.id,employeeId:r.employeeId,creditCents:ret.creditCents,allocationIndex:i}})
   }
   if(deduction+(r.attendanceDeductionCents||0)!==(r.deductionCents||0)||returns!==(r.returnCreditCents||0))L.fail('Los descuentos y abonos no coinciden.');
   let updates;try{updates=Payroll.model.validatePayment(base,claims)}catch(error){L.fail(error.message)}
   updates.forEach((c,i)=>writes.push({ref:db.doc('payrollClaims/'+c.id),data:{...c,employeeId:r.employeeId,requestId:r.id,lastRequestId:r.id,allocationIndex:i,updatedAt:Date.now()}}));
  }
  const now=Date.now(),payment={...r,id:r.id,requestId:r.id,status:'paid',paymentDate,method,paidAt:now,createdAt:now,updatedAt:now,paidBy:actor.uid,settledByArea:actor.role,returnRedFlag:returnFlag,returnHistoricalFlag:historicalReturn};
  for(const w of [...writes,...holidayClaims])tx.set(w.ref,{ownerUid:owner,data:w.data,updatedAt:FieldValue.serverTimestamp()});
  if(weeklyRef)tx.set(weeklyRef,{ownerUid:owner,data:{id:r.salaryWeekKey,requestId:r.id,employeeId:r.employeeId,weekStart:r.salaryWeekStart,grossCents:Math.round(r.weeklyAmount*100)},updatedAt:FieldValue.serverTimestamp()});
  tx.set(paymentRef,{ownerUid:owner,data:payment,updatedAt:FieldValue.serverTimestamp()});tx.set(requestRef,{ownerUid:owner,data:{...r,status:'paid',paymentId:r.id,paidAt:now,updatedAt:now},updatedAt:FieldValue.serverTimestamp()});return payment;
 });
});

if(!exports[name])throw Error('Operación desconocida.');
return exports[name]({data:input,auth:{uid:user.uid,token:{firebase:{sign_in_provider:user.isAnonymous?'anonymous':'google.com'}}}});
}};
})();
