/* Revisión de jornadas sin inventar horarios ni deducir ausencias de días sin checadas. */
(function(root){'use strict';
const date=n=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(n));
const valid=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d;
const shift=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
function days(from,to){if(!valid(from)||!valid(to)||to<from||Date.parse(to)-Date.parse(from)>30*86400000)throw Error('Revisa un período de hasta 31 días.');let result=[];for(let d=from;d<=to;d=shift(d,1))result.push(d);return result}
function audit(records,from,to,expectedDays=null,now=Date.now()){
 const dates=days(from,to),active=records.filter(r=>!r.deleted&&['entry','exit'].includes(r.type)&&Number.isFinite(r.timestamp)).sort((a,b)=>a.timestamp-b.timestamp),issues=[];let pending=null;
 for(const r of active){if(r.timestamp>now)continue;if(r.type==='entry'){if(pending&&date(pending.timestamp)>=from&&date(pending.timestamp)<=to)issues.push({id:pending.id,date:date(pending.timestamp),message:'Entrada sin salida'});pending=r}else if(pending){pending=null}else if(date(r.timestamp)>=from&&date(r.timestamp)<=to)issues.push({id:r.id,date:date(r.timestamp),message:'Salida sin entrada'})}
 if(pending&&date(pending.timestamp)>=from&&date(pending.timestamp)<=to)issues.push({id:pending.id,date:date(pending.timestamp),message:'Turno abierto: falta salida'});
 return {issues,days:dates.map(d=>{const rows=active.filter(r=>date(r.timestamp)===d),expected=Array.isArray(expectedDays)?expectedDays.includes(new Date(d+'T12:00:00Z').getUTCDay()):null;return {date:d,expected,records:rows,status:rows.length&&!issues.some(x=>x.date===d)?'worked':expected===false?'rest':'unclassified'}})};
}
function validate(review,now=Date.now()){
 if(!review.confirmedComplete)throw Error('Confirma que revisaste la totalidad de tus días.');
 if(review.days.some(d=>d.date>date(now)&&d.status!=='rest'))throw Error('Los días futuros sólo pueden marcarse como días no programados.');
 const actual=audit(review.records,review.from,review.to,review.expectedDays,now);if(actual.issues.length)throw Error('Corrige las entradas y salidas sin pareja antes de generar el reporte.');
 if(review.days.length!==actual.days.length||new Set(review.days.map(d=>d.date)).size!==actual.days.length)throw Error('Revisa todos los días del período.');
 for(const day of actual.days){const d=review.days.find(x=>x.date===day.date);if(!d||!['worked','rest','holiday','unjustified','medical'].includes(d.status))throw Error('Clasifica el día '+day.date+'.');if(d.status==='worked'&&!day.records.length)throw Error('Faltan checadas del '+day.date+'. Agrega las horas reales.');if(day.records.length&&d.status!=='worked')throw Error('El '+day.date+' tiene horarios trabajados. Revísalos antes de marcar una ausencia.');if(d.status==='medical'&&!d.evidenceId)throw Error('Adjunta el justificante médico del '+day.date+'.');}
 return {days:review.days.map(d=>({date:d.date,status:d.status,evidenceId:d.evidenceId||'',note:String(d.note||'').trim().slice(0,200)})),requiresApproval:!Array.isArray(review.expectedDays)||review.days.some(d=>['holiday','unjustified','medical'].includes(d.status)||d.status==='rest'&&actual.days.find(x=>x.date===d.date)?.expected),unjustifiedDays:review.days.filter(d=>d.status==='unjustified').length};
}
function deduction(review,dailyCents){if(!Number.isSafeInteger(dailyCents)||dailyCents<0)throw Error('Configura el descuento diario.');return review.days.filter(x=>x.status==='unjustified').length*dailyCents}
function fingerprint(profileId,records,from,to){return JSON.stringify([profileId,from,to,records.filter(r=>!r.deleted&&date(r.timestamp)>=from&&date(r.timestamp)<=to).map(r=>[r.id,r.type,r.timestamp,r.updatedAt||0]).sort((a,b)=>String(a[0]).localeCompare(String(b[0])))])}
function policy(profile,from){const n=String(profile.name||profile.employeeName||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();return /^sofi(a)?( |$)/.test(n)&&from>='2026-11-30'?{baseDays:3,dailyCents:25000}:/^tania( |$)/.test(n)&&from>='2026-11-09'?{baseDays:4,dailyCents:26250}:null}
function amounts(review){const p=policy(review,review.from);if(!p)return{baseDays:0,dailyCents:0,deductionCents:0,extraCents:0};if(days(review.from,review.to).length!==7||new Date(review.from+'T12:00:00Z').getUTCDay()!==1)throw Error('El sueldo fijo requiere revisar la semana completa, de lunes a domingo.');const n=review.days.filter(d=>d.status!=='rest').length;if(n<p.baseDays)throw Error('Faltan '+(p.baseDays-n)+' día(s) de la jornada base por identificar. Corrige las checadas o marca el motivo de la ausencia.');return{...p,deductionCents:deduction(review,p.dailyCents),extraCents:Math.max(0,n-p.baseDays)*p.dailyCents}}
const api={date,valid,shift,days,audit,validate,deduction,fingerprint,policy,amounts};if(root)root.DarkisAttendanceModel=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:null);
