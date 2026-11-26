/* Sueldos semanales por vigencia; conserva las horas y el histórico por hora. */
(()=>{'use strict';const EFFECTIVE='2026-11-09',SOFIA_EFFECTIVE='2026-11-30',WEEK=604800000,ANCHOR=Date.parse(EFFECTIVE+'T00:00:00-06:00');
const date=ms=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(ms));
const name=p=>String(p?.name||p?.employeeName||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const isTania=p=>/^tania(?:\s|$)/.test(name(p)),isSofia=p=>/^(sofia|sofi)(?:\s|$)/.test(name(p));
function policy(p,ms=Date.now()){return isTania(p)&&date(ms)>=EFFECTIVE?{key:'tania',amount:1050,effective:EFFECTIVE}:isSofia(p)&&date(ms)>=SOFIA_EFFECTIVE?{key:'sofia',amount:750,effective:SOFIA_EFFECTIVE}:null}
function week(ms,p){const d=date(ms),mid=Date.parse(d+'T00:00:00-06:00'),start=mid-((new Date(mid-21600000).getUTCDay()+6)%7)*86400000;return{start,startDate:date(start),end:start+WEEK,endDate:date(start+WEEK-1),key:(isSofia(p)?'sofia':'tania')+'_'+start}}
function applies(p,ms=Date.now()){return !!policy(p,ms)}
function details(profile,selected){if(!selected.length||!applies(profile,selected[0].start))return null;const w=week(selected[0].start,profile),rule=policy(profile,selected[0].start);if(selected.some(s=>week(s.start,profile).start!==w.start||s.end>w.end||Math.round(s.minutes*60)!==s.capacitySeconds))throw Error('El sueldo fijo requiere turnos completos de una sola semana, de lunes a domingo.');return{salaryMode:'weekly-fixed',salaryWeekKey:w.key,salaryWeekStart:w.start,salaryWeekEnd:w.end,salaryWeekLabel:w.startDate+' al '+w.endDate,weeklyAmount:rule.amount}}
function fixedRequest(r){return r?.salaryMode==='weekly-fixed'}
function validate(r){if(!fixedRequest(r))return false;const rule=policy(r,r.salaryWeekStart);if(!rule)return false;const w=week(r.salaryWeekStart,r);return r.salaryWeekStart===w.start&&r.salaryWeekKey===w.key&&r.salaryWeekEnd===w.end&&r.weeklyAmount===rule.amount&&r.rate===0&&(r.grossAmount??r.amount)===rule.amount&&r.allocations?.every(a=>a.start>=w.start&&a.end<=w.end&&a.seconds===a.capacitySeconds)}
function weeklyStats(records,now=Date.now(),profile={name:'Tania'}){const w=week(now,profile),hours=window.DarkisLedger.analyze(records,w.start,w.end,true,now).hours,amount=policy(profile,now)?.amount||0;return{...w,hours,amount,effectiveRate:hours>0?amount/hours:null}}
window.DarkisSalary={EFFECTIVE,SOFIA_EFFECTIVE,ANCHOR,WEEK,date,isTania,isSofia,policy,week,applies,details,fixedRequest,validate,weeklyStats};})();
