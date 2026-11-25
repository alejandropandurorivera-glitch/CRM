/* Los cobros de notas liquidan una cuenta; no crean otra venta. */
(()=>{'use strict';let events=[];
function apply(){if(!window.darkisAdminAuthorized||typeof db==='undefined')return;let changed=false;db.cashMoves=db.cashMoves||[];
for(const e of events){if(e.type!=='payment'||!e.id)continue;const cents=(e.allocations||[]).reduce((n,a)=>n+Math.max(0,Number(a.darkisCents)||0),0);if(!Number.isSafeInteger(cents))continue;
const row={id:'tradepay_'+e.id,date:e.date,type:'Cobro de nota',concept:'Cobro de crédito o consignación · '+(e.clientName||e.clientId),payment:e.method==='cash'?'Efectivo (ruta)':e.method==='deposit'?'Depósito':'Transferencia',amount:cents/100,responsible:e.actorName||'Repartidor',source:'Cobro de crédito o consignación',note:'Recibido del cliente $'+(Number(e.amountCents||0)/100).toFixed(2)+'. Parte correspondiente a Darkis $'+(cents/100).toFixed(2)+'. No es una segunda venta. Referencia: '+(e.folio||e.id)},i=db.cashMoves.findIndex(x=>x.id===row.id);
if(i<0){db.cashMoves.push(row);changed=true}else if(JSON.stringify(db.cashMoves[i])!==JSON.stringify(row)){db.cashMoves[i]=row;changed=true}}
if(changed){saveDB();if(['movements','cash'].includes(currentPage))renderPage(currentPage)}}
addEventListener('darkis-trade-events-data',e=>{events=e.detail||[];apply()});addEventListener('darkis-admin-ready',apply);
})();
