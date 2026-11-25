/* Gratificaciones por feriado: importes adicionales, separados de las horas realmente trabajadas. */
(()=>{'use strict';
 const integer=(value,min,max,label)=>{const n=Number(value);if(!Number.isInteger(n)||n<min||n>max)throw Error('Revisa '+label+'.');return n};
 const validDate=value=>{const s=String(value||'');if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T12:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s};
 const isSupplement=r=>r?.kind==='holiday-supplement';
 function calculate(input){
  const calculation=input.calculation==='hours'?'hours':'amount';let amountCents,referenceHours=null,hourlyRateCents=null;
  if(calculation==='hours'){
   referenceHours=Number(input.referenceHours);if(!Number.isFinite(referenceHours)||referenceHours<=0||referenceHours>24||Math.abs(referenceHours*100-Math.round(referenceHours*100))>.000001)throw Error('Captura entre 0.01 y 24 horas de referencia.');
   hourlyRateCents=integer(input.hourlyRateCents,1,1000000,'la tarifa por hora');amountCents=Math.round(referenceHours*hourlyRateCents);
  }else amountCents=integer(input.amountCents,1,10000000,'el monto del feriado');
  integer(amountCents,1,10000000,'el monto del feriado');return{calculation,amountCents,referenceHours,hourlyRateCents};
 }
 function build(input,report){
  if(!report?.id||!report.ownerUid||report.employeeId==null||!['pending','paid'].includes(report.status))throw Error('Selecciona un reporte pendiente o pagado confirmado en Firebase.');
  if(isSupplement(report))throw Error('Otorga el feriado desde el reporte de horas original.');
  const id=String(input.id||''),date=String(input.date||''),reason=String(input.reason||'').trim();
  if(!/^holiday-[a-zA-Z0-9-]{8,100}$/.test(id))throw Error('Falta el folio de la gratificación.');
  if(!validDate(date))throw Error('Selecciona una fecha de feriado válida.');if(!reason||reason.length>240)throw Error('Escribe el motivo del feriado, hasta 240 caracteres.');
  return{id,requestId:report.id,ownerUid:report.ownerUid,employeeId:report.employeeId,employeeName:report.employeeName,date,reason,...calculate(input)};
 }
 function grants(report){const map=new Map();for(const row of report?.holidays||[])if(row?.id&&Number.isInteger(row.amountCents)&&row.amountCents>0)map.set(row.id,row);return [...map.values()]}
 function total(report){return grants(report).reduce((n,row)=>n+row.amountCents,0)}
 function label(row){return String(row.date||'')+' · '+String(row.reason||'Gratificación por feriado')+(row.calculation==='hours'?' · '+Number(row.referenceHours||0)+' h de referencia × $'+(Number(row.hourlyRateCents||0)/100).toFixed(2):'')}
 async function settle(context,requestId,paymentDate,method,ownerUid){
  if(!context?.user||!context.db?.app)throw Error('Conecta Firebase para liquidar el feriado.');
  if(!window.DarkisSpark)throw Error('Actualiza la aplicación.');return window.DarkisSpark.call(context,'settleHolidayPayroll',{requestId,ownerUid,paymentDate,method});
 }
 window.DarkisHoliday={calculate,build,validDate,isSupplement,grants,total,label,settle};
})();
