/* ===== Esencia Vincular Business · versión ONG (2026-12-13) =====
   Lo mismo que se confirmó en la demo de ONG de Vincular Business y en Cannabismática, con la marca de Medicinal Terps
   (negro, amarillo y fucsia). No cambia ningún dato ni la base de datos y no se quita nada de lo que ya estaba:
   · Menú con los íconos de VB, tarjeta del usuario abajo del menú y acceso al menú público arriba.
   · Inicio: fila «¿Qué querés hacer?» y fila «Hoy» arriba de todo (lo de siempre sigue debajo).
   · Historial de dispensas como una auditoría: quién dispensó, a quién, qué, cuánto, fecha, hora, medio y comprobante,
     con filtros, CSV y el expediente completo de cada entrega.
   · Solicitudes web AL INSTANTE: el sistema revisa la nube cada 20 s aunque esté minimizado o en otra pestaña y avisa
     como el aviso de transferencias de VB: en pantalla, con sonido, en voz alta y con una notificación del navegador.
   · Módulos: prender y apagar cada módulo como en VB (lo apagado sale del menú; no se borra ningún dato).
   · Celular: barra de abajo Dispensa · REPROCANN · Pacientes · Historia clínica · Más (según los permisos). */

/* ---------- pantallas nuevas en el menú ---------- */
(function(){const iv=NAV.findIndex(n=>n[0]==='vender');if(!NAV.some(n=>n[0]==='dispensas'))NAV.splice(iv+1,0,['dispensas','Historial de dispensas','file','dispensar']);
 const ia=NAV.findIndex(n=>n[0]==='admin');if(!NAV.some(n=>n[0]==='modulos'))NAV.splice(ia,0,['modulos','Módulos','gear','admin'])})();

/* ---------- módulos apagados: salen del menú y de las pantallas (los datos quedan) ---------- */
const VB_PROT=['dashboard','vender','dispensas','caja','cerradas','socios','admin','modulos'];
const vbModOff=v=>!!(S&&S.org&&S.org.modsOff&&S.org.modsOff[v])&&!VB_PROT.includes(v);
const _allowed0=allowed;
allowed=function(v){if(vbModOff(v))return false;return _allowed0(v)};
const VB_MODD={trazabilidad:'Lotes, ciclos y a quién se entregó cada uno',solic:'Historias clínicas y turnos que llegan del sitio',sellos:'Club, sellos, niveles y tarjeta en el celular',tramites:'Vencimientos y trámites REPROCANN',
 cultivo:'Planilla de seguimiento del cultivo',inventario:'Productos, lotes y stock',personal:'Legajos, turnos, asistencia y nómina interna',fichaje:'Fichar entrada y salida con PIN, QR o NFC',gastos:'Gastos de la organización',
 reportes:'Indicadores y reportes',datos:'Importar y exportar datos',menupub:'Sitio público con formulario y turnero',integraciones:'Google Drive y otras conexiones'};
VIEWS.modulos={t:'Módulos',r(){
 const ed=can('admin'),mods=NAV.filter(n=>!VB_PROT.includes(n[0]));
 return '<div class="ph"><div><h1>Módulos</h1><span class="sub">Prendé o apagá cada módulo según cómo trabaja la organización. Lo apagado sale del menú y no se borra ningún dato.</span></div></div>'+
 '<div class="c" style="margin-bottom:14px"><div class="row"><span style="font-size:26px" aria-hidden="true">🧩</span><div class="sp"><h2 style="margin:0">Modelo de negocio</h2><span class="sub">ONG de cannabis medicinal · Sistema VB a medida</span></div></div></div>'+
 '<div class="c"><h2>Módulos del sistema</h2><div class="vb-mods">'+mods.map(n=>{const on=!(S.org.modsOff&&S.org.modsOff[n[0]]);
  return '<label class="vb-mod"><span class="vb-mi" aria-hidden="true">'+(VB_EMO[n[0]]||'🧩')+'</span><span class="vb-mt"><b>'+esc(n[1])+'</b><small>'+esc(VB_MODD[n[0]]||'')+'</small></span><span class="vb-sw"><input type="checkbox" data-vbmod="'+n[0]+'"'+(on?' checked':'')+(ed?'':' disabled')+' aria-label="'+esc(n[1])+'"><i></i></span></label>'}).join('')+'</div>'+
 '<div class="row" style="margin-top:14px"><button class="btn y" data-a="vbModsSave"'+(ed?'':' disabled')+'>Guardar módulos</button>'+(ed?'':'<span class="sub">Sólo la administración cambia los módulos.</span>')+'</div></div>'}};
A.vbModsSave=()=>{if(!can('admin'))return toast('Sólo la administración cambia los módulos');
 const off={};document.querySelectorAll('[data-vbmod]').forEach(c=>{if(!c.checked)off[c.dataset.vbmod]=true});
 S.org.modsOff=off;audit('modulos',{apagados:Object.keys(off).join(', ')||'ninguno'});persist();
 root.innerHTML='';renderPanel();toast('Módulos actualizados')};

/* ---------- Historial de dispensas (como una auditoría) ---------- */
const HD={desde:'',hasta:'',q:'',user:'',est:''};
function hdRows(){
 if(!HD.desde)HD.desde=dkey(now()-30*864e5);if(!HD.hasta)HD.hasta=today();
 const q=norm(HD.q);
 return S.sales.filter(s=>s.doc!=='presupuesto').map(s=>{
  const so=s.socioId?socioById(s.socioId):null,est=s.voided?'anulada':(typeof pdPending==='function'&&pdPending(s))?'conciliar':'ok';
  const per=(s.rec&&s.rec.nombre)||(so&&so.name)||'Anónima',leg=so?so.legajo:'';
  const prods=(s.items||[]).map(it=>it.name+' · '+qty(it.qty,it.unit)+(it.lote?' · lote '+it.lote:'')).join(' | ');
  const g=(s.items||[]).filter(it=>it.unit==='g').reduce((a,it)=>a+it.qty,0);
  return {s,so,est,per,leg,prods,g,comp:s.fc?'Factura C '+s.fc.num+(s.fc.sim?' (simulada)':''):'Comprobante interno '+s.n,medio:s.total>0?payLabel(s):'Sin donación'}})
 .filter(r=>{const k=dkey(r.s.t);return k>=HD.desde&&k<=HD.hasta&&(!HD.user||r.s.user===HD.user)&&(!HD.est||r.est===HD.est)&&(!q||norm(r.per+' '+r.leg+' '+r.s.n+' '+r.prods+' '+(r.s.user||'')+' '+((r.s.rec&&r.s.rec.doc)||'')).includes(q))})
 .sort((a,b)=>b.s.t-a.s.t)}
const HD_EST={ok:['ok','Registrada'],anulada:['bad','Anulada'],conciliar:['warn','Comprobante a conciliar']};
VIEWS.dispensas={t:'Historial de dispensas',r(){
 const rows=hdRows(),val=rows.filter(r=>r.est!=='anulada');
 const users=[...new Set(S.sales.map(s=>s.user).filter(Boolean))].sort();
 const tot=r2(val.reduce((a,r)=>a+r.s.total,0)),gr=val.reduce((a,r)=>a+r.g,0);
 return '<div class="ph"><div><h1>Historial de dispensas</h1><span class="sub">Cada entrega como en una auditoría: quién dispensó, a quién, qué y cuánto, fecha, hora, medio y comprobante</span></div><button class="btn g sm" data-a="hdCsv">'+ic('download')+'CSV</button></div>'+
 '<div class="c" style="margin-bottom:14px"><div class="row" style="flex-wrap:wrap;gap:10px"><label class="vb-fl"><span class="sub">Desde</span><input type="date" data-ch="hdD" value="'+HD.desde+'"></label><label class="vb-fl"><span class="sub">Hasta</span><input type="date" data-ch="hdH" value="'+HD.hasta+'"></label>'+
 '<label class="vb-fl"><span class="sub">Dispensó</span><select data-ch="hdU"><option value="">Todos</option>'+users.map(u=>'<option'+(HD.user===u?' selected':'')+'>'+esc(u)+'</option>').join('')+'</select></label>'+
 '<label class="vb-fl"><span class="sub">Estado</span><select data-ch="hdE"><option value="">Todas</option>'+Object.keys(HD_EST).map(k=>'<option value="'+k+'"'+(HD.est===k?' selected':'')+'>'+HD_EST[k][1]+'</option>').join('')+'</select></label>'+
 '<label class="vb-fl sp" style="min-width:220px"><span class="sub">Buscar</span><input id="hdq" data-in="hdQ" value="'+esc(HD.q)+'" placeholder="Persona, legajo, N.º, producto, lote o DNI" autocomplete="off"></label></div></div>'+
 '<div class="bento" style="margin-bottom:14px"><div class="c s4"><span class="lbl">Entregas</span><div class="kpi">'+val.length+'</div><span class="sub">'+(rows.length-val.length)+' anulada(s)</span></div><div class="c s4"><span class="lbl">Flores entregadas</span><div class="kpi">'+qty(gr,'g')+'</div><span class="sub">en el período</span></div><div class="c s4"><span class="lbl">Donaciones</span><div class="kpi">'+money(tot)+'</div><span class="sub">sin anuladas</span></div></div>'+
 '<div class="c"><div class="tw"><table><thead><tr><th>Fecha y hora</th><th>N.º</th><th>Paciente</th><th>Qué se entregó</th><th class="r">Donación</th><th>Medio</th><th>Dispensó</th><th>Comprobante</th><th>Estado</th><th></th></tr></thead><tbody>'+
 (rows.length?rows.slice(0,500).map(r=>'<tr'+(r.est==='anulada'?' style="opacity:.55"':'')+'><td style="white-space:nowrap">'+fdt(r.s.t)+'</td><td>'+esc(r.s.n)+'</td><td><b>'+esc(r.per)+'</b>'+(r.leg?'<div class="sub">'+esc(r.leg)+'</div>':'')+'</td><td style="min-width:200px">'+esc(r.prods)+(r.s.cu?'<div class="sub">Ciclo '+esc(r.s.cu.codigo||r.s.cu.nombre||'')+'</div>':'')+'</td><td class="r">'+money(r.s.total)+'</td><td>'+esc(r.medio)+'</td><td>'+esc(r.s.user||'—')+'</td><td class="sub">'+esc(r.comp)+'</td><td><span class="badge '+HD_EST[r.est][0]+'">'+HD_EST[r.est][1]+'</span></td><td><button class="btn g sm" data-a="expOpen" data-id="'+esc(r.s.id)+'">Expediente</button></td></tr>').join(''):'<tr><td colspan="10" class="sub">No hay entregas con esos filtros.</td></tr>')+
 '</tbody></table></div>'+(rows.length>500?'<p class="sub" style="margin-top:8px">Se muestran las 500 más recientes; el CSV trae todas.</p>':'')+'</div>'}};
CH.hdD=el=>{HD.desde=el.value||'';refresh()};CH.hdH=el=>{HD.hasta=el.value||'';refresh()};CH.hdU=el=>{HD.user=el.value;refresh()};CH.hdE=el=>{HD.est=el.value;refresh()};
IN.hdQ=el=>{HD.q=el.value;clearTimeout(IN._hd);IN._hd=setTimeout(()=>{refresh();const q=$('#hdq');if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}},350)};
A.hdCsv=()=>{const rows=hdRows();audit('exportar',{que:'historial de dispensas',filas:rows.length});
 download('historial-dispensas-'+HD.desde+'-a-'+HD.hasta+'.csv',toCSV(['Fecha y hora','N°','Paciente','Legajo','Qué se entregó','Donación','Medio','Dispensó','Comprobante','Estado'],rows.map(r=>[fdt(r.s.t),r.s.n,r.per,r.leg,r.prods,r.s.total,r.medio,r.s.user||'',r.comp,HD_EST[r.est][1]])),'text/csv')};

/* ---------- Inicio: «¿Qué querés hacer?» y «Hoy» ---------- */
function vbTiles(){
 const T=[['vender','🌿','Dispensar','Entrega con donación · F1'],['socios','👥','Pacientes','Legajo y documentos'],['solic','📥','Solicitudes','Historias clínicas y turnos'],['tramites','🛡️','REPROCANN','Vencimientos y trámites'],
  ['caja','💵',S.cash.open?'Caja abierta':'Abrir caja','Donaciones y movimientos'],['fichaje','🕐','Fichar','Entrada y salida'],['cultivo','🌱','Cultivo','Planilla de seguimiento']].filter(x=>allowed(x[0]));
 if(!T.length)return'';
 return '<h2 class="vb-qh">¿Qué querés hacer?</h2><div class="vb-tiles">'+T.map((x,i)=>'<button type="button" class="vb-tile'+(i?'':' pri')+'" data-a="nav" data-id="'+x[0]+'"><span class="vb-te" aria-hidden="true">'+x[1]+'</span><span><b>'+esc(x[2])+'</b><small>'+esc(x[3])+'</small></span></button>').join('')+'</div>'}
function vbHoy(){
 const t=today(),ok=salesOK(),hoy=ok.filter(s=>dkey(s.t)===t),ayer=ok.filter(s=>dkey(s.t)===dkey(now()-864e5));
 const g=hoy.reduce((a,s)=>a+(s.items||[]).filter(it=>it.unit==='g').reduce((b,it)=>b+it.qty,0),0);
 const K=[];
 if(mayo('dispensar','ver')){const a=r2(hoy.reduce((x,s)=>x+s.total,0)),b=r2(ayer.reduce((x,s)=>x+s.total,0));
  K.push(['Dispensado hoy',qty(g,'g'),hoy.length+' entrega(s) · ayer '+ayer.length,'dispensas']);
  K.push(['Donaciones hoy vs. ayer',money(a),b?((a>=b?'▲ ':'▼ ')+Math.abs(Math.round((a-b)/b*100))+' % frente a ayer'):'Sin donaciones ayer para comparar','dispensas'])}
 if(mayo('personal','ver')&&typeof hrAct==='function'&&typeof hrHoursDay==='function'){let act=[],pres=0;try{act=hrAct();pres=act.filter(f=>hrHoursDay(f.id,t).open).length}catch(e){}K.push(['Equipo presente',pres+' de '+act.length,'fichó entrada y sigue','personal'])}
 if(mayo('solic','ver')){const n=inboxPending();K.push(['Solicitudes para atender',String(n),n?'del sitio, sin revisar':'Todo al día','solic'])}
 if(!K.length)return'';
 return '<div class="vb-hoy">'+K.map(k=>'<button type="button" class="vb-k" data-a="nav" data-id="'+k[3]+'"><span class="lbl">'+esc(k[0])+'</span><b>'+esc(k[1])+'</b><small>'+esc(k[2])+'</small></button>').join('')+'</div>'}
(function(){const d0=VIEWS.dashboard.r;VIEWS.dashboard.r=function(){const h=d0.apply(this,arguments);try{
 const i=[h.indexOf('<div class="notice'),h.indexOf('<div class="bento')].filter(x=>x>0).sort((a,b)=>a-b)[0];
 const add=vbTiles()+vbHoy();return i>0?h.slice(0,i)+add+h.slice(i):h+add}catch(e){return h}}})();

/* ---------- solicitudes web al instante, con aviso como el de transferencias de VB ---------- */
const VBA={vistos:null,ini:false,pull:false,cfg:null};
function vbAvCfg(){if(VBA.cfg)return VBA.cfg;let c=null;try{c=JSON.parse(localStorage.getItem('terps_vb_aviso')||'null')}catch(e){}VBA.cfg=Object.assign({voz:true,sonido:true,noti:true},c||{});return VBA.cfg}
function vbAvGuardar(){try{localStorage.setItem('terps_vb_aviso',JSON.stringify(VBA.cfg))}catch(e){}}
function vbVistos(){if(VBA.vistos)return VBA.vistos;let l=[];try{l=JSON.parse(localStorage.getItem('terps_vb_vistos')||'[]')}catch(e){}VBA.vistos=new Set(l);return VBA.vistos}
function vbBip(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const ac=new C(),o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(880,ac.currentTime);o.frequency.setValueAtTime(1320,ac.currentTime+.18);g.gain.setValueAtTime(.0001,ac.currentTime);g.gain.exponentialRampToValueAtTime(.3,ac.currentTime+.02);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.5);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.55)}catch(e){}}
function vbHablar(t){try{if(!('speechSynthesis' in window))return;const u=new SpeechSynthesisUtterance(t);u.lang='es-AR';u.rate=1;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
function vbAvisar(nuevas,prueba){
 const c=vbAvCfg(),n=nuevas.length,x=nuevas[0]||{},d=x.payload||{};
 const quien=prueba?'Paciente de prueba':x.tipo==='turno'?(d.ident||'Una persona'):((d.nombre||'')+' '+(d.apellido||'')).trim()||'Una persona';
 const txt=n>1?'Llegaron '+n+' solicitudes nuevas del sitio':(x.tipo==='turno'?'Nuevo pedido de turno de '+quien:'Nueva historia clínica de '+quien);
 let box=$('#vbAvisos');if(!box){box=document.createElement('div');box.id='vbAvisos';box.setAttribute('role','status');box.setAttribute('aria-live','polite');document.body.appendChild(box)}
 const el=document.createElement('div');el.className='vb-av';el.innerHTML='<span aria-hidden="true" style="font-size:24px">📥</span><div class="sp"><b>'+esc(txt)+'</b><small>'+fdt(now())+' · Solicitudes web</small></div><a class="btn y sm" href="#/panel/solic">Ver</a><button class="ib" aria-label="Cerrar aviso" type="button">✕</button>';
 el.querySelector('button').onclick=()=>el.remove();el.querySelector('a').addEventListener('click',()=>el.remove());
 if(!(ROUTE&&ROUTE.view==='solic')||prueba){box.prepend(el);setTimeout(()=>el.remove(),60000)}else if(typeof refresh==='function')refresh();
 if(c.sonido)vbBip();if(c.voz)setTimeout(()=>vbHablar(txt),450);
 if(c.noti&&'Notification' in window&&Notification.permission==='granted'){try{const nn=new Notification(txt,{body:'Medicinal Terps · tocá para atenderla',tag:'terps-solic',renotify:true});nn.onclick=()=>{window.focus();location.hash='#/panel/solic';nn.close()}}catch(e){}}}
function vbRevisar(){
 if(!S||!S.inbox||!SES||!mayo('solic','ver'))return;
 const v=vbVistos(),pend=Object.values(S.inbox).filter(x=>x.estado==='nuevo');
 if(!VBA.ini){VBA.ini=true;pend.forEach(x=>v.add(x.id));try{localStorage.setItem('terps_vb_vistos',JSON.stringify([...v].slice(-500)))}catch(e){}return}
 const nuevas=pend.filter(x=>!v.has(x.id));if(!nuevas.length)return;
 nuevas.forEach(x=>v.add(x.id));try{localStorage.setItem('terps_vb_vistos',JSON.stringify([...v].slice(-500)))}catch(e){}
 vbAvisar(nuevas.sort((a,b)=>b.t-a.t));const b=$('#solicN');if(b)b.textContent=inboxPending()}
async function vbPull(){
 if(VBA.pull||!S||!SES||!CLOUD.on||typeof CL==='undefined'||!CL.on||CL.busy||!mayo('solic','ver')||typeof cloudInboxPull!=='function')return;
 VBA.pull=true;try{await cloudInboxPull(true)}catch(e){}finally{VBA.pull=false}vbRevisar()}
setInterval(vbPull,20000);setInterval(vbRevisar,3000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(vbPull,400)});
window.addEventListener('focus',()=>setTimeout(vbPull,400));
document.addEventListener('click',()=>{try{if(vbAvCfg().noti&&'Notification' in window&&Notification.permission==='default'&&SES&&mayo('solic','ver')&&!localStorage.getItem('terps_vb_notiPedido')){localStorage.setItem('terps_vb_notiPedido','1');Notification.requestPermission()}}catch(e){}},true);
(function(){const s0=VIEWS.solic.r;VIEWS.solic.r=function(){const h=s0.apply(this,arguments),c=vbAvCfg();
 const card='<div class="c vb-avcfg" style="margin-bottom:14px"><div class="row" style="flex-wrap:wrap"><div class="sp"><h2 style="margin:0">🔔 Avisos de solicitudes</h2><span class="sub">El sistema revisa el sitio cada 20 segundos, aunque esté minimizado o en otra pestaña, y avisa apenas llega una.</span></div>'+
  [['voz','Voz'],['sonido','Sonido'],['noti','Notificación']].map(x=>'<label class="vb-chk"><input type="checkbox" data-ch="vbAv" data-k="'+x[0]+'"'+(c[x[0]]?' checked':'')+'><span>'+x[1]+'</span></label>').join('')+
  ('Notification' in window&&Notification.permission!=='granted'?'<button class="btn g sm" data-a="vbNoti">Activar notificaciones</button>':'')+'<button class="btn g sm" data-a="vbPrueba">Probar aviso</button></div></div>';
 const i=h.indexOf('</div>',h.indexOf('<div class="ph">'))+6;const j=h.indexOf('</div>',i)+6;return i>5&&j>i?h.slice(0,j)+card+h.slice(j):card+h}})();
CH.vbAv=el=>{vbAvCfg()[el.dataset.k]=el.checked;vbAvGuardar()};
A.vbNoti=()=>{if(!('Notification' in window))return toast('Este navegador no muestra notificaciones');Notification.requestPermission().then(p=>{toast(p==='granted'?'Notificaciones activadas en este equipo':'El navegador no dio permiso para notificar');refresh()})};
A.vbPrueba=()=>vbAvisar([{tipo:'hc',payload:{}}],true);

/* ---------- menú lateral, barra de arriba y barra de abajo con la esencia de VB ---------- */
const VB_EMO={dashboard:'📊',vender:'🌿',dispensas:'🧾',caja:'💵',cerradas:'🗄️',inventario:'📦',trazabilidad:'🔎',socios:'👥',solic:'📥',sellos:'⭐',tramites:'🛡️',cultivo:'🌱',personal:'👔',fichaje:'🕐',gastos:'💸',reportes:'📈',datos:'🔄',menupub:'🌐',integraciones:'☁️',modulos:'🧩',admin:'⚙️'};
MV_PREF.splice(0,MV_PREF.length,'vender','tramites','socios','solic','dashboard','caja');
const VB_MVL={vender:'Dispensa',tramites:'REPROCANN',socios:'Pacientes',solic:'Historia',dashboard:'Inicio',caja:'Caja'};
function vbIni(n){return String(n||'?').trim().split(/\s+/).slice(0,2).map(x=>x.charAt(0).toUpperCase()).join('')}
function vbDecorar(){
 document.querySelectorAll('.nav button[data-id],.mvi[data-id],#mvTab button[data-mv]').forEach(b=>{const k=b.dataset.id||b.dataset.mv,e=VB_EMO[k];if(!e||b.querySelector('.vb-e'))return;const s=b.querySelector('svg');const sp=document.createElement('span');sp.className='vb-e';sp.setAttribute('aria-hidden','true');sp.textContent=e;if(s)s.replaceWith(sp);else b.prepend(sp)});
 document.querySelectorAll('#mvTab button[data-mv]').forEach(b=>{const l=VB_MVL[b.dataset.mv],sp=b.querySelector('span:not(.vb-e)');if(l&&sp&&sp.textContent!==l)sp.textContent=l});
 const side=$('.side'),cr=side&&side.querySelector('.credit');
const VB_PORTAL='https://raveholding.github.io/PortalSVB/';
 if(side&&cr&&SES&&!$('#vbFoot')){const u=document.createElement('div');u.id='vbFoot';u.className='bp-foot';
  const cj=S&&S.cash&&S.cash.open?' · Caja abierta':'';
  u.innerHTML='<div class="bp-user"><span class="bp-av" aria-hidden="true">'+esc(String(SES.name||'?').trim().charAt(0).toUpperCase())+'</span><span class="bp-nm"><b>'+esc(SES.name)+'</b><span>'+esc(ROLES[SES.role]||'')+cj+'</span></span><button type="button" class="bp-out" data-a="lock" aria-label="Bloquear" title="Bloquear">🔒</button><button type="button" class="bp-out" data-a="logout" aria-label="Cerrar sesión" title="Cerrar sesión">🚪</button></div>'+
  '<div class="bp-dev"><button type="button" class="bp-dl" data-a="help" title="Necesito ayuda · v'+esc(String(typeof VERSION!=='undefined'?VERSION:''))+'">Desarrollado por <b>Vincular Business</b></button><span class="bp-ls"><a class="wa" href="https://wa.me/'+esc(RAVE.wa)+'?text='+encodeURIComponent('Hola '+RAVE.name+', te escribo desde el sistema de '+(S.org.brand||'Medicinal Terps')+'.')+'" target="_blank" rel="noopener noreferrer" aria-label="Escribir por WhatsApp" title="WhatsApp">'+VB_WA_SVG+'</a><a href="'+VB_PORTAL+'" target="_blank" rel="noopener noreferrer">Mi portal</a></span></div>';
  const ib=cr.querySelector('.instb');if(ib){ib.className='bp-inst instb';u.prepend(ib)}
  side.insertBefore(u,cr)}
 const top=$('.main .top'),hb=top&&top.querySelector('[data-a=help]');
 if(top&&hb&&!$('#vbPub')){const a=document.createElement('a');a.id='vbPub';a.className='ib';a.href='./#/';a.target='_blank';a.rel='noopener';a.title='Ver el sitio público';a.setAttribute('aria-label','Ver el sitio público');a.textContent='↗';top.insertBefore(a,hb)}}
let vbRaf=0;new MutationObserver(()=>{if(vbRaf)return;vbRaf=requestAnimationFrame(()=>{vbRaf=0;try{vbDecorar()}catch(e){}})}).observe(document.documentElement,{childList:true,subtree:true});

/* ---------- estilos (con la marca: negro, amarillo y fucsia; claro y oscuro) ---------- */
(function(){const st=document.createElement('style');st.id='vbEsencia';st.textContent=
 '.vb-e{width:24px;text-align:center;font-size:18px;line-height:1;flex:none}#mvTab .vb-e{font-size:20px}.mvi .vb-e{font-size:22px;width:auto}'+
 '#vbUser{display:flex;align-items:center;gap:10px;margin:14px 0 0;padding:10px;border:1px solid rgba(255,255,255,.12);border-radius:16px;color:#e9e9ee}#vbUser .vb-ava{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-weight:800;background:var(--y);color:#111113;flex:none}'+
 '#vbUser .vb-un{flex:1;display:flex;flex-direction:column;min-width:0}#vbUser .vb-un b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#vbUser .vb-un small{color:#9a9aa6;font-size:12px}'+
 '#vbUser .vb-ub{background:none;border:0;color:#c1c1cc;font-size:16px;cursor:pointer;padding:6px;border-radius:8px;min-width:32px;min-height:32px}#vbUser .vb-ub:hover{background:rgba(255,255,255,.08);color:#fff}'+
 '.app.col #vbUser{justify-content:center;padding:6px}.app.col #vbUser .vb-un,.app.col #vbUser .vb-ub{display:none}#vbPub{text-decoration:none;font-size:17px;display:grid;place-items:center}'+
 '.vb-qh{font-size:17px;margin:4px 0 10px}.vb-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(138px,1fr));gap:10px;margin-bottom:14px}'+
 '.vb-tile{display:flex;align-items:center;gap:12px;text-align:left;padding:14px 12px;border-radius:20px;border:1px solid var(--line,#e6e6ea);background:var(--card,#fff);color:inherit;cursor:pointer;font:inherit;min-height:84px}.vb-tile:hover{border-color:#111113}'+
 '.vb-tile b{display:block;font-size:15px}.vb-tile small{display:block;color:var(--mut);font-size:12px;line-height:1.3;margin-top:2px}.vb-te{font-size:24px;flex:none}.vb-tile.pri{background:var(--y);border-color:var(--y);color:#111113}.vb-tile.pri small{color:#3a3a40}'+
 '.vb-hoy{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:14px}.vb-k{display:flex;flex-direction:column;gap:2px;text-align:left;padding:16px;border-radius:20px;border:1px solid var(--line,#e6e6ea);background:var(--card,#fff);color:inherit;cursor:pointer;font:inherit}'+
 '.vb-k b{font-size:26px;line-height:1.2}.vb-k small{color:var(--mut);font-size:12px}.vb-k:hover{border-color:#E6007E}'+
 '.vb-mods{display:grid}.vb-mod{display:flex;align-items:center;gap:14px;padding:14px 4px;border-top:1px solid var(--line,#e6e6ea);cursor:pointer}.vb-mod:first-child{border-top:0}.vb-mi{font-size:22px;width:30px;text-align:center}.vb-mt{flex:1;display:flex;flex-direction:column}.vb-mt small{color:var(--mut)}'+
 '.vb-sw{position:relative;width:46px;height:26px;flex:none}.vb-sw input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}.vb-sw i{position:absolute;inset:0;border-radius:99px;background:#c9c9d0;transition:.2s}.vb-sw i::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:.2s;box-shadow:0 1px 3px rgba(0,0,0,.25)}.vb-sw input:checked+i{background:#111113}.vb-sw input:checked+i::after{transform:translateX(20px);background:var(--y)}.vb-sw input:focus-visible+i{outline:3px solid #E6007E;outline-offset:2px}'+
 '.vb-fl{display:flex;flex-direction:column;gap:4px}.vb-chk{display:flex;align-items:center;gap:6px;font-weight:600}'+
 '#vbAvisos{position:fixed;bottom:18px;left:18px;z-index:120;display:grid;gap:10px;width:min(420px,calc(100vw - 28px))}.vb-av{display:flex;align-items:center;gap:12px;padding:14px;border-radius:18px;background:#111113;color:#fff;box-shadow:0 12px 32px rgba(0,0,0,.28);border-left:6px solid var(--y)}.vb-av small{display:block;color:#b9b9c3}.vb-av .ib{color:#fff;background:none;border:0}'+
 '@media(max-width:1023px){#vbAvisos{bottom:86px;left:10px}#mvTab button span:not(.vb-e){white-space:nowrap;font-size:10.5px;letter-spacing:-.2px;line-height:1.1;text-align:center;overflow:visible;text-overflow:clip}}'+
 '@media(max-width:700px){.vb-tiles{grid-auto-flow:column;grid-template-columns:none;grid-auto-columns:minmax(150px,46%);overflow-x:auto;padding-bottom:4px;scroll-snap-type:x mandatory}.vb-tile{scroll-snap-align:start}}'+
 '[data-theme=dark] .vb-tile:not(.pri),[data-theme=dark] .vb-k{background:#17171b;border-color:#2a2a31}[data-theme=dark] .vb-tile:not(.pri) small,[data-theme=dark] .vb-k small,[data-theme=dark] .vb-mt small{color:#a0a0ab}[data-theme=dark] .vb-tile:hover{border-color:var(--y)}';
 document.head.appendChild(st)})();
