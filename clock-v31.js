/* Prioridad de trabajo, sueldo semanal y aviso al entrar sin producción reciente. */
(()=>{'use strict';const U=window.DarkisClockUI,S=window.DarkisSalary;if(!U||!S)return;const $=id=>document.getElementById(id),dash=$('dashboard');
const style=document.createElement('style');style.textContent='.fixed-salary{padding:20px 24px;margin:14px 0}.production-login{padding:16px}.production-login h2{font-size:18px}.production-login p{font-size:13px;line-height:1.5}.production-login .actions button{padding:10px 14px;font-size:13px}#payrollHistorical{border:0;border-radius:14px;padding:12px 16px;background:#e7f5fb;color:#17617d;font:inherit;font-weight:750}.fixed-salary h2{margin:0 0 10px;font-size:20px}.fixed-salary .salary-main{font-size:30px;font-weight:850;color:#087eab}.fixed-salary .salary-line{margin:8px 0;color:#586e79}.production-login .sheet{max-width:440px}.production-login h2{margin-top:0}.production-login .actions{display:flex;gap:12px;flex-wrap:wrap}.production-login button{border:0;border-radius:16px;padding:14px 20px;font:inherit;font-weight:750;background:#e7f5fb;color:#17617d}.production-login button.primary{background:#ff5929;color:white}';document.head.append(style);
const salary=document.createElement('section');salary.id='fixedSalaryPanel';salary.className='card fixed-salary';salary.hidden=true;document.querySelector('#dashboard .hours').after(salary);
function timeText(minutes){
 const h=Math.floor(minutes/60),m=minutes%60
 return [h?h+' h':'',m||!h?m+' min':''].filter(Boolean).join(' ')
}
function targetPanel(hours){
 const min=1020,max=1170,mins=Math.floor(hours*60+1e-7)
 const left=n=>timeText(Math.max(0,n-mins))
 const status=mins<min?'En curso':mins<=max?'En rango':'Sobre el máximo'
 const extra=mins>max?' · '+timeText(mins-max)+' adicionales':''
 const amount=hours>0?' · $'+(1350/(hours*1.25)).toFixed(2)+'/h estimados':''
 return '<div class="tg-line"><b>'+timeText(mins)+' presenciales</b><span>'+status+'</span></div>'+
 '<div class="tg-track" role="progressbar" aria-label="Horas presenciales" aria-valuemin="0" aria-valuemax="1170" aria-valuenow="'+Math.min(max,mins)+'" aria-valuetext="'+timeText(mins)+' de 19 horas 30 minutos"><i style="width:'+Math.min(100,100*hours/19.5)+'%"></i></div>'+
 '<div class="tg-line"><div>Mínimo · 17 h<b>'+(mins>=min?'Alcanzado':'Faltan '+left(min))+'</b></div><div>Máximo · 19 h 30 min<b>'+(mins>=max?'Alcanzado':'Faltan '+left(max))+'</b></div></div>'+
 '<div class="tg-foot"><strong>Viernes 1 de enero · Feriado</strong><br>Promedio estimado de 4 días: '+timeText(Math.round(hours*15))+'<br><strong>$1,350 semanales</strong>'+amount+extra+'</div>'
}
const goal=document.createElement('div')
goal.id='taniaGoal'
goal.hidden=true
const hourCard=document.querySelector('#dashboard .hours')
hourCard.append(goal)
style.textContent+='#taniaGoal{grid-column:1/-1;color:#173244;font-size:13px;line-height:1.45;font-variant-numeric:tabular-nums}#taniaGoal[hidden],#fixedSalaryPanel[hidden]{display:none!important}.tg-line{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap}.tg-line span{color:#005d8b;background:#e1f5fd;padding:3px 9px;border-radius:20px;font-weight:700}.tg-line div{color:#496575;font-size:12px}.tg-line div:last-child{text-align:right}.tg-line b{display:block;font-size:14px;color:#173244}.tg-track{position:relative;background:#dce8ef;border-radius:12px;height:12px;margin:12px 0 9px;overflow:hidden}.tg-track i{display:block;height:100%;background:#087eae;border-radius:inherit}.tg-track:after{content:"";position:absolute;inset:0 auto 0 87.179487%;width:3px;background:#f35a28;box-shadow:0 0 0 1px white}.tg-foot{border-top:1px solid #d9e6ed;margin-top:14px;padding-top:11px;line-height:1.65;color:#405f70}.tg-foot strong{color:#005d8b}.hours.tania-week .metric-label{font-size:11px;color:#405f70}.hours.tania-week #weekHours{font-size:24px;color:#005d8b}.hours.tania-week #weekRange{display:none}'

function paint(){const p=U.profile(),special=S.isTania(p)&&S.week(Date.now(),p).startDate==='2026-12-28';
goal.hidden=!special;hourCard.classList.toggle('tania-week',special)
if(special){
 const stats=S.weeklyStats(U.allRecords().filter(r=>r.employeeId===p.id),Date.now(),p)
 goal.innerHTML=targetPanel(stats.hours)
 salary.hidden=true
 return
}
goal.textContent=''
salary.hidden=!S.applies(p);if(salary.hidden)return;const stat=S.weeklyStats(U.allRecords().filter(r=>r.employeeId===p.id),Date.now(),p);salary.innerHTML='<h2>Sueldo de la semana</h2><div class="salary-main">$'+stat.amount.toLocaleString('es-MX')+' fijos</div><p class="salary-line">'+stat.startDate+' al '+stat.endDate+' · lunes a domingo</p><p class="salary-line">'+stat.hours.toFixed(2)+' h registradas · '+(stat.effectiveRate==null?'Registra tus horarios para calcular el importe por hora.':'$'+stat.effectiveRate.toFixed(2)+' por hora efectiva')+'</p><small>El registro de horas mide tu semana; no cambia tu sueldo fijo. El reporte aplica los descuentos y abonos elegidos.</small>'}
function arrange(){const sales=$('employeeSalesPanel'),prod=document.querySelector('#dashboard .production'),inventory=$('inventoryPanel');const footer=dash.querySelector('footer');if(sales&&sales.parentElement===dash&&footer&&footer.previousElementSibling!==sales)footer.before(sales);if(inventory&&prod&&inventory.parentElement===dash&&prod.parentElement===dash&&inventory.nextElementSibling!==prod)inventory.after(prod)}
arrange();new MutationObserver(arrange).observe(dash,{childList:true});
const modal=document.createElement('div');modal.id='productionLoginReminder';modal.className='card production-login';modal.hidden=true;modal.setAttribute('aria-labelledby','productionLoginTitle');modal.innerHTML='<div class="production-reminder-body"><h2 id="productionLoginTitle">¿Ya registraron la producción?</h2><p>No aparece un registro de producción en las últimas 24 horas. Si ya lo hizo una compañera, actualiza para comprobarlo.</p><p id="productionLoginStatus" class="hint"></p><div class="actions"><button type="button" class="primary" id="productionLoginRegister">Registrar producción</button><button type="button" id="productionLoginLater">Más tarde</button></div></div>';document.querySelector('#dashboard .production').before(modal);let current='',timer;
function recent(now=Date.now()){return[...(window.DarkisProduction?.snapshot()||[]),...(window.DarkisPayroll?.productionCoverage?.()||[])].some(r=>!r.deleted&&Number(r.createdAt)>now-86400000&&Number(r.createdAt)<=now&&r.date>=S.date(now-86400000))}
function check(){if(!U.profile()||recent()||($('activityReminder')&&!$('activityReminder').hidden))return;modal.hidden=false;$('productionLoginStatus').textContent=navigator.onLine?'El aviso no impide registrar ni cerrar tu turno.':'Sin conexión: el aviso usa los registros guardados en este dispositivo.'}
$('productionLoginRegister').onclick=()=>{modal.hidden=true;window.DarkisProduction.showDate(S.date(Date.now()))};$('productionLoginLater').onclick=()=>modal.hidden=true;
addEventListener('darkis-profile-changed',()=>{paint();const id=U.profile()?.id||'';if(id===current)return;current=id;clearTimeout(timer);modal.hidden=true;if(id)timer=setTimeout(check,1800)});for(const event of ['darkis-production-updated','darkis-production-coverage-updated'])addEventListener(event,()=>{if(recent())modal.hidden=true});paint();
})();
