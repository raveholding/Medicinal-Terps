/* ===== Promociones y descuentos al dispensar =====
   Se guardan en la configuración de la organización (S.org.promos): en la nube esa colección sólo la escribe un
   administrador, así que quien dispensa las aplica y el administrador las edita desde el mismo cobro.
   Aplicar una promoción usa el mismo mecanismo que «Modificar importe» (precio unitario de la línea), por lo que
   el stock, la caja, la auditoría y los comprobantes no cambian. */
const promoList=()=>Array.isArray(S.org.promos)?S.org.promos:(S.org.promos=[]);
const promoEsAdmin=()=>SES&&SES.role==='admin';
function promoVigente(p){if(!p.activa)return false;const h=today();if(p.desde&&h<p.desde)return false;if(p.hasta&&h>p.hasta)return false;return true}
function promoAlcance(p){
 if(p.pid){const x=pById(p.pid);return 'Sólo '+(x?x.name:'un producto que ya no existe')}
 if(p.cat){const c=S.cats.find(x=>x.id===p.cat);return 'Categoría '+(c?c.name:'(ya no existe)')}
 return 'Toda la entrega'}
const promoTexto=p=>p.tipo==='monto'?money(p.val)+' menos por unidad':p.val+'% de descuento';
function promoCoincide(p,l){
 if(l.mem)return false;
 if(p.pid)return l.pid===p.pid;
 if(p.cat){const x=pById(l.pid);return !!x&&x.cat===p.cat}
 return true}
function promoPrecio(p,l){
 const n=p.tipo==='monto'?r4(l.list-p.val):r4(l.list*(1-p.val/100));
 return n>0?n:0}
function promoApply(p){
 if(!promoVigente(p)){toast('La promoción «'+p.nom+'» no está vigente');return 0}
 let n=0;
 for(const l of POS.lines){
  if(!promoCoincide(p,l))continue;
  const pr=promoPrecio(p,l);if(!(pr>0)||pr>=l.list)continue;
  l.price=pr;l.amount=r2(l.qty*l.price);l.promo=p.nom;n++}
 return n}
function promoQuitar(){let n=0;for(const l of POS.lines)if(l.promo){l.price=l.list;l.amount=r2(l.qty*l.price);l.promo='';n++}return n}
/* ---------- lista ---------- */
function promoModal(){
 const adm=promoEsAdmin(),l=promoList();
 const hay=POS.lines.some(x=>x.promo);
 const fila=p=>{
  const vig=promoVigente(p);
  return '<div class="li" style="align-items:flex-start;gap:10px"><div style="min-width:0;flex:1"><b>'+esc(p.nom)+'</b> '+(vig?'<span class="badge ok">vigente</span>':(p.activa?'<span class="badge warn">fuera de fecha</span>':'<span class="badge">en pausa</span>'))+
   '<div class="sub">'+esc(promoTexto(p))+' · '+esc(promoAlcance(p))+(p.desde||p.hasta?' · '+(p.desde?'desde '+esc(p.desde):'')+(p.desde&&p.hasta?' ':'')+(p.hasta?'hasta '+esc(p.hasta):''):'')+'</div></div>'+
   '<div class="row" style="gap:6px;flex-wrap:wrap;justify-content:flex-end">'+
   (vig&&POS.lines.length?'<button class="btn y sm" data-a="pmApply" data-id="'+esc(p.id)+'">Aplicar</button>':'')+
   (adm?'<button class="btn g sm" data-a="pmEdit" data-id="'+esc(p.id)+'">Editar</button><button class="btn g sm" data-a="pmToggle" data-id="'+esc(p.id)+'">'+(p.activa?'Pausar':'Activar')+'</button><button class="btn g sm" data-a="pmDel" data-id="'+esc(p.id)+'" aria-label="Borrar '+esc(p.nom)+'">'+ic('trash')+'</button>':'')+'</div></div>'};
 modal('<div class="row"><h2 class="sp">Promociones y descuentos</h2><button class="btn g sm" data-a="mclose" aria-label="Cerrar">'+ic('x')+'</button></div>'+
  '<p class="sub" style="margin:4px 0 10px">'+(POS.lines.length?'Tocá «Aplicar» para descontar los productos de esta entrega que correspondan. El importe queda como «modificado» y se registra en auditoría.':'Agregá productos a la entrega para poder aplicar una promoción.')+'</p>'+
  (l.length?'<div class="list">'+l.map(fila).join('')+'</div>':'<p class="sub" style="padding:10px 0">Todavía no hay promociones cargadas.'+(adm?'':' Las carga un administrador.')+'</p>')+
  '<div class="row" style="margin-top:14px;gap:8px;flex-wrap:wrap">'+(adm?'<button class="btn y sp" data-a="pmNew">'+ic('plus')+'Nueva promoción</button>':'')+(hay?'<button class="btn g" data-a="pmClear">Quitar descuentos de la entrega</button>':'')+'<button class="btn g" data-a="mclose">Volver a la entrega</button></div>'+
  (adm?'':'<p class="sub" style="margin-top:10px">Las promociones las edita un administrador.</p>'),{wide:true})}
A.posPromo=()=>promoModal();
A.pmApply=el=>{const p=promoList().find(x=>x.id===el.dataset.id);if(!p)return;
 const n=promoApply(p);
 if(!n){toast('Ningún producto de la entrega entra en «'+p.nom+'»');return}
 audit('promo_aplicada',{promo:p.nom,lineas:n,sugerida:posTotal()});
 closeModal();posDraw();toast('Promoción aplicada a '+n+(n===1?' producto':' productos'))};
A.pmClear=()=>{const n=promoQuitar();closeModal();posDraw();toast(n?'Descuentos quitados':'No había descuentos')};
A.pmToggle=el=>{const p=promoList().find(x=>x.id===el.dataset.id);if(!p||!promoEsAdmin())return;p.activa=!p.activa;audit('promo_estado',{promo:p.nom,activa:p.activa});persist();promoModal()};
A.pmDel=el=>{const p=promoList().find(x=>x.id===el.dataset.id);if(!p||!promoEsAdmin())return;
 confirmBox({title:'Borrar la promoción',msg:'Se borra «'+p.nom+'». Las entregas ya registradas no cambian.',ok:'Sí, borrar',danger:true,onOk:()=>{S.org.promos=promoList().filter(x=>x.id!==p.id);audit('promo_borrada',{promo:p.nom});persist();promoModal()}})};
/* ---------- alta y edición ---------- */
function promoForm(p){
 const n=!p;p=p||{id:'',nom:'',tipo:'pct',val:'',cat:'',pid:'',desde:'',hasta:'',activa:true};
 const al=p.pid?'pid':p.cat?'cat':'todo';
 const cats=S.cats.map(c=>'<option value="'+esc(c.id)+'"'+(p.cat===c.id?' selected':'')+'>'+esc(c.name)+'</option>').join('');
 const prods=S.products.filter(x=>x.status!=='discontinuado'&&!x.membership).sort((a,b)=>a.name.localeCompare(b.name,'es')).map(x=>'<option value="'+esc(x.id)+'"'+(p.pid===x.id?' selected':'')+'>'+esc(x.name)+'</option>').join('');
 modal('<h2>'+(n?'Nueva promoción':'Editar promoción')+'</h2>'+
  '<input type="hidden" id="pm_id" value="'+esc(p.id)+'">'+
  '<label for="pm_nom">Nombre</label><input id="pm_nom" maxlength="60" placeholder="Ej.: Socios 10 %" value="'+esc(p.nom)+'" autofocus>'+
  '<div class="g2"><div><label for="pm_tipo">Tipo</label><select id="pm_tipo"><option value="pct"'+(p.tipo==='pct'?' selected':'')+'>Porcentaje (%)</option><option value="monto"'+(p.tipo==='monto'?' selected':'')+'>Monto por unidad ($)</option></select></div>'+
  '<div><label for="pm_val">Valor</label><input id="pm_val" type="number" inputmode="decimal" step="any" min="0" value="'+esc(p.val)+'" placeholder="0"></div></div>'+
  '<label for="pm_al">Se aplica a</label><select id="pm_al" data-ch="pmAlc"><option value="todo"'+(al==='todo'?' selected':'')+'>Toda la entrega</option><option value="cat"'+(al==='cat'?' selected':'')+'>Una categoría</option><option value="pid"'+(al==='pid'?' selected':'')+'>Un producto</option></select>'+
  '<div id="pm_cat_w"'+(al==='cat'?'':' hidden')+'><label for="pm_cat">Categoría</label><select id="pm_cat">'+cats+'</select></div>'+
  '<div id="pm_pid_w"'+(al==='pid'?'':' hidden')+'><label for="pm_pid">Producto</label><select id="pm_pid">'+prods+'</select></div>'+
  '<div class="g2"><div><label for="pm_d">Desde (opcional)</label><input id="pm_d" type="date" value="'+esc(p.desde)+'"></div><div><label for="pm_h">Hasta (opcional)</label><input id="pm_h" type="date" value="'+esc(p.hasta)+'"></div></div>'+
  '<p class="sub" style="margin-top:8px">Las membresías y cuotas no entran en ninguna promoción.</p>'+
  '<div class="row" style="margin-top:16px"><button class="btn y lg sp" data-a="pmSave">Guardar promoción</button><button class="btn g lg" data-a="pmBack">Cancelar</button></div>')}
CH.pmAlc=el=>{const v=el.value;const c=$('#pm_cat_w'),p=$('#pm_pid_w');if(c)c.hidden=v!=='cat';if(p)p.hidden=v!=='pid'};
A.pmNew=()=>{if(promoEsAdmin())promoForm(null)};
A.pmEdit=el=>{const p=promoList().find(x=>x.id===el.dataset.id);if(p&&promoEsAdmin())promoForm(p)};
A.pmBack=()=>promoModal();
A.pmSave=()=>{
 if(!promoEsAdmin())return;
 const g=id=>$('#'+id);
 const nom=g('pm_nom').value.trim(),tipo=g('pm_tipo').value,val=Number(String(g('pm_val').value).replace(',','.')),al=g('pm_al').value;
 if(!nom)return toast('Escribí el nombre de la promoción');
 if(!(val>0))return toast('El valor tiene que ser mayor a cero');
 if(tipo==='pct'&&val>=100)return toast('El porcentaje tiene que ser menor a 100');
 const cat=al==='cat'?g('pm_cat').value:'',pid=al==='pid'?g('pm_pid').value:'';
 if(al==='cat'&&!cat)return toast('Elegí la categoría');
 if(al==='pid'&&!pid)return toast('Elegí el producto');
 const desde=g('pm_d').value||'',hasta=g('pm_h').value||'';
 if(desde&&hasta&&hasta<desde)return toast('«Hasta» no puede ser anterior a «Desde»');
 const id=g('pm_id').value,l=promoList();
 if(l.some(x=>x.id!==id&&norm(x.nom)===norm(nom)))return toast('Ya hay una promoción con ese nombre');
 const ex=id?l.find(x=>x.id===id):null;
 if(ex){Object.assign(ex,{nom,tipo,val,cat,pid,desde,hasta});audit('promo_editada',{promo:nom})}
 else{l.push({id:'pm_'+uid(),nom,tipo,val,cat,pid,desde,hasta,activa:true});audit('promo_creada',{promo:nom})}
 persist();promoModal();toast('Promoción guardada')};
