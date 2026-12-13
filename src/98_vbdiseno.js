/* ===== Diseño de Vincular Business para ONG (2026-12-13) =====
   El panel toma el diseño de la demo de ONG de Vincular Business (como Cannabismática), con la marca de Medicinal Terps:
   · Escritorio: menú lateral claro con el logo, botón Dispensar, secciones plegables, íconos de VB y la tarjeta del usuario
     (bloquear, ayuda y salir); barra de arriba con el nombre de la organización, buscador, avisos, sitio público y tema.
   · Celular y tablet: barra de arriba compacta (menú, organización, buscar, avisos y tema; bloquear, ayuda y salir quedan
     en «Más»), barra de abajo flotante y tamaños de letra, tarjetas y botones más chicos para que todo entre.
   · El tema oscuro sigue igual de oscuro. El sitio público no cambia. Sólo es diseño: no cambia ningún dato ni función. */
function vbTop(){
 const top=$('.main .top'),ttl=$('#ttl');if(!top||!ttl||!S)return;
 let o=$('#vbOrg');const nom=S.org.brand||'Medicinal Terps';
 if(!o){o=document.createElement('div');o.id='vbOrg';ttl.parentNode.insertBefore(o,ttl)}
 const h='<b>'+esc(nom)+'</b><span class="vb-badge">Sistema VB · ONG</span>';if(o._h!==h){o._h=h;o.innerHTML=h}
 const u=$('#vbUser');if(u&&!u.querySelector('[data-a=help]')){const b=document.createElement('button');b.type='button';b.className='vb-ub';b.dataset.a='help';b.title='Necesito ayuda';b.setAttribute('aria-label','Necesito ayuda');b.textContent='?';u.insertBefore(b,u.querySelector('[data-a=lock]'))}}
let vbRaf2=0;new MutationObserver(()=>{if(vbRaf2)return;vbRaf2=requestAnimationFrame(()=>{vbRaf2=0;try{vbTop()}catch(e){}})}).observe(document.documentElement,{childList:true,subtree:true});
/* Inicio: los avisos quedan todos, pero se muestran los 2 primeros y el resto se abre con «Ver más» (como en VB) */
(function(){const d0=VIEWS.dashboard.r;VIEWS.dashboard.r=function(){const h=d0.apply(this,arguments);try{
 const re=/<div class="notice[^"]*">(?:(?!<div)[\s\S])*?<\/div>/g,l=h.match(re)||[];if(l.length<=3)return h;
 const a=h.indexOf(l[0]),z=h.indexOf(l[l.length-1])+l[l.length-1].length;if(h.slice(a,z).replace(re,'').trim())return h;
 return h.slice(0,a)+'<div class="vb-al"><div class="vb-alh">⚠️ <b>Avisos para revisar</b><span class="badge warn">'+l.length+'</span></div>'+l.slice(0,2).join('')+'<details><summary>Ver '+(l.length-2)+' aviso(s) más</summary>'+l.slice(2).join('')+'</details></div>'+h.slice(z)}catch(e){return h}}})();
(function(){const L=':root:not([data-theme=dark]) ';const st=document.createElement('style');st.id='vbDiseno';st.textContent=
 /* ---- barra de arriba ---- */
 '#vbOrg{display:flex;align-items:center;gap:10px;min-width:0}#vbOrg b{font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '.vb-badge{font-size:11px;font-weight:800;padding:4px 10px;border-radius:99px;background:var(--y2);color:#5a4a00;white-space:nowrap}[data-theme=dark] .vb-badge{background:#3a3310;color:#f6e7a6}'+
 '.app #ttl{display:none}.app .top #usr{display:none}'+
 '@media (min-width:1024px){.app .top>[data-a=help],.app .top>[data-a=lock],.app .top>[data-a=logout]{display:none}.app .top{min-height:66px}}'+
 L+'.app .top{background:rgba(255,255,255,.92)}'+
 /* ---- menú lateral claro (tema claro) ---- */
 L+'.app .side{background:#fff;color:var(--ink);border-right:1px solid var(--line)}'+
 L+'.app .brand b{color:var(--ink)}'+L+'.app .brand small{color:var(--mut)}'+
 L+'.app .side .ib{background:#fff;border-color:var(--line);color:var(--ink)}'+
 L+'.app .nav button{color:#34343b}'+L+'.app .nav button:hover{background:#f5f3ec;color:var(--ink)}'+
 L+'.app .nav button.on{background:var(--y2);color:var(--ink);box-shadow:inset 0 0 0 1px #f0dc7a;font-weight:700}'+
 L+'.app .nav .sep{color:#8d8d99}'+L+'.app .nav .sep:hover{color:var(--ink)}'+
 L+'.app .credit{color:var(--mut)}'+L+'.app .credit a{color:#8a6d00}'+
 L+'#vbUser{border-color:var(--line);color:var(--ink);background:#fafaf7}'+L+'#vbUser .vb-un small{color:var(--mut)}'+L+'#vbUser .vb-ub{color:var(--mut)}'+L+'#vbUser .vb-ub:hover{background:#efede6;color:var(--ink)}'+
 '.app .nav button:not(.sep){min-height:42px;padding:9px 12px;border-radius:12px;font-size:14.5px}.app .nitems{gap:1px}'+
 '.app .credit{font-size:11px;padding:12px 8px 2px}.app .credit .btn{min-height:34px;font-size:12.5px}'+
 '#vbUser .vb-ub{font-weight:800}'+
 '.vb-al{margin-bottom:14px}.vb-alh{display:flex;align-items:center;gap:8px;margin:0 0 8px}.vb-al details summary{cursor:pointer;font-weight:700;padding:6px 2px;color:var(--ink)}.vb-al details[open] summary{margin-bottom:8px}.vb-al .notice{margin-bottom:8px}'+
 /* ---- celular y tablet ---- */
 '@media (max-width:1023px){'+
  '.app .top{gap:6px;padding:8px 10px;min-height:58px}.app .top .ib,.app .top .kbtn{width:40px;height:40px;min-height:40px;border-radius:12px}'+
  '.app .top>[data-a=help],.app .top>[data-a=lock],.app .top>[data-a=logout],.app .top #vbPub,.app .top #cjchip,.app .top #syncchip,.app .top .sp{display:none!important}'+
  '#vbOrg{flex:1}#vbOrg b{font-size:15px}#vbOrg .vb-badge{display:none}'+
  '.app h1{font-size:22px;letter-spacing:-.4px}.app .ph{margin-bottom:14px;gap:10px}.app .ph .sub,.app .sub{font-size:13px}'+
  '.app #view{padding:14px 12px 104px}.app .c{padding:16px;border-radius:18px}.app .kpi{font-size:24px;letter-spacing:-.6px}.app .lbl{font-size:11px;letter-spacing:.8px}'+
  '.app .bento{gap:10px}.app .notice{padding:10px 12px;font-size:13.5px;border-radius:14px;margin-bottom:10px}'+
  '.app .chip{min-height:34px;padding:6px 12px;font-size:12.5px}.app .chips{gap:6px}'+
  '.app .btn{min-height:42px;padding:9px 16px;font-size:14px}.app .btn.sm{min-height:36px;padding:7px 12px;font-size:13px}'+
  '.app h2{font-size:17px}.vb-k b{font-size:22px}.vb-tile{min-height:76px;padding:12px}'+
  '#mvTab{left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));border-radius:22px;background:#111113;border:0;padding:6px;box-shadow:0 10px 30px rgba(0,0,0,.28)}'+
  '#mvTab button{color:#c9c9d2;min-height:52px;border-radius:16px}#mvTab button.on{background:var(--y);color:#111113}'+
  '.posbar,.cartbar{bottom:calc(84px + env(safe-area-inset-bottom))!important}'+
 '}'+
 '@media (max-width:400px){.app h1{font-size:20px}.app .kpi{font-size:22px}}';
 document.head.appendChild(st)})();
