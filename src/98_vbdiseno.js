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
 /* barra de arriba en el orden de la demo de ONG: buscar · nube/caja · avisos · sitio público · tema */
 const ord=['.kbtn','#syncchip','#cjchip','.bell','#vbPub','#thbtn'].map(x=>top.querySelector(x)).filter(Boolean);
 if(ord.length&&!top._vbOrd){top._vbOrd=1;const hb=top.querySelector('[data-a=help]');ord.forEach(e=>top.insertBefore(e,hb))}
 const mm=document.querySelector('#mvTab [data-mv=more]');if(mm&&!mm.querySelector('.vb-e')){const sv=mm.querySelector('svg');const sp=document.createElement('span');sp.className='vb-e';sp.setAttribute('aria-hidden','true');sp.textContent='☰';if(sv)sv.replaceWith(sp)}}
let vbRaf2=0;new MutationObserver(()=>{if(vbRaf2)return;vbRaf2=requestAnimationFrame(()=>{vbRaf2=0;try{vbTop()}catch(e){}})}).observe(document.documentElement,{childList:true,subtree:true});
/* Inicio: los avisos quedan todos, pero se muestran los 2 primeros y el resto se abre con «Ver más» (como en VB) */
(function(){const d0=VIEWS.dashboard.r;VIEWS.dashboard.r=function(){const h=d0.apply(this,arguments);try{
 const re=/<div class="notice[^"]*">(?:(?!<div)[\s\S])*?<\/div>/g,l=h.match(re)||[];if(l.length<=3)return h;
 const a=h.indexOf(l[0]),z=h.indexOf(l[l.length-1])+l[l.length-1].length;if(h.slice(a,z).replace(re,'').trim())return h;
 return h.slice(0,a)+'<div class="vb-al"><div class="vb-alh">⚠️ <b>Avisos para revisar</b><span class="badge warn">'+l.length+'</span></div>'+l.slice(0,2).join('')+'<details><summary>Ver '+(l.length-2)+' aviso(s) más</summary>'+l.slice(2).join('')+'</details></div>'+h.slice(z)}catch(e){return h}}})();
(function(){const L=':root:not([data-theme=dark]) ';const st=document.createElement('style');st.id='vbDiseno';st.textContent=
 /* ---- pie del menú como Vincular Business (AlmacenRAVE): siempre visible abajo ---- */
 '.app .side .credit{display:none}.app .side{overflow:auto}'+
 '.bp-foot{position:sticky;bottom:-20px;margin:auto -14px -20px;padding:12px 14px 14px;background:inherit;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:9px;z-index:2}'+
 '[data-theme=dark] .bp-foot{border-top-color:rgba(255,255,255,.1)}'+
 '.bp-inst{display:flex;align-items:center;gap:8px;justify-content:center;min-height:38px;border:1px dashed var(--line);border-radius:12px;background:transparent;color:var(--mut);font:inherit;font-size:13px;font-weight:650;cursor:pointer}.bp-inst svg{width:16px;height:16px}'+
 '.bp-user{display:flex;align-items:center;gap:9px;padding:7px;border-radius:12px;background:rgba(17,17,19,.045)}[data-theme=dark] .bp-user{background:rgba(255,255,255,.06)}'+
 '.bp-av{width:34px;height:34px;border-radius:50%;background:var(--y);color:#111113;font-weight:800;display:flex;align-items:center;justify-content:center;flex:none}'+
 '.bp-nm{flex:1;min-width:0;line-height:1.25}.bp-nm b{display:block;font-weight:700;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bp-nm span{font-size:12px;color:var(--mut);display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
 '.bp-out{width:34px;height:34px;border-radius:10px;border:1px solid var(--line);background:transparent;cursor:pointer;font-size:14px;display:flex;align-items:center;justify-content:center;padding:0;flex:none}.bp-out:hover{background:rgba(17,17,19,.06)}[data-theme=dark] .bp-out{border-color:rgba(255,255,255,.18)}[data-theme=dark] .bp-out:hover{background:rgba(255,255,255,.1)}'+
 '.bp-dev{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11px;color:var(--mut);padding:0 2px}'+
 '.bp-dl{all:unset;cursor:pointer;flex:1;min-width:0;line-height:1.3}.bp-dl b{font-weight:700;color:var(--ink)}[data-theme=dark] .bp-dl b{color:#e9e9ee}'+
 '.bp-ls{display:flex;gap:5px}.bp-dev a{height:28px;border:1px solid var(--line);border-radius:8px;display:inline-flex;align-items:center;justify-content:center;padding:0 9px;color:var(--ink);font-weight:650;font-size:11.5px;text-decoration:none;white-space:nowrap}[data-theme=dark] .bp-dev a{color:#e9e9ee;border-color:rgba(255,255,255,.18)}'+
 '.bp-dev a.wa{color:#1faa55;width:28px;padding:0}[data-theme=dark] .bp-dev a.wa{color:#4cd48a}'+
 '.app.col .bp-foot .bp-nm,.app.col .bp-foot .bp-out,.app.col .bp-foot .bp-dev,.app.col .bp-inst span{display:none}.app.col .bp-user{justify-content:center}'+
 /* ---- barra de arriba con fichas como la demo de ONG ---- */
 '.app .top .kbtn,.app .top>.ib,.app .top #vbPub{height:36px;min-height:36px;border-radius:999px;border:1px solid var(--line);background:var(--card)}'+
 '.app .top>.ib,.app .top #vbPub{width:40px}.app .top .kbtn{padding:0 12px;font-size:13px;font-weight:700;color:var(--ink)}.app .top .ib svg,.app .top .kbtn svg{width:17px;height:17px}'+
 '.app .top #syncchip:empty,.app .top #cjchip:empty{display:none!important}.bp-dev a.wa svg{width:16px;height:16px}.bp-inst{width:100%}'+
 '.app .top #cjchip,.app .top #syncchip{height:34px;display:inline-flex;align-items:center;border-radius:999px;padding:0 12px;font-size:12.5px}'+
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
  '#mvTab{left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));border-radius:20px;background:#141317;border:0;padding:6px;box-shadow:0 10px 30px rgba(0,0,0,.25)}'+
  '#mvTab button{color:#c9c6d3;min-height:50px;border-radius:14px;font-size:11px;font-weight:700;gap:2px}#mvTab button .vb-e{font-size:19px;line-height:1.1;width:auto}#mvTab button.on{background:rgba(255,255,255,.1);color:#fff}#mvTab button[data-mv=vender]{background:var(--y);color:#111113}'+
  '.app .top>.ib,.app .top .kbtn{width:36px!important;height:36px!important;min-height:36px!important;padding:0!important;justify-content:center}'+
  '.posbar,.cartbar{bottom:calc(84px + env(safe-area-inset-bottom))!important}'+
 '}'+
 '@media (max-width:400px){.app h1{font-size:20px}.app .kpi{font-size:22px}}';
 document.head.appendChild(st)})();

/* ---------- sitio público: todo el ancho como la web de Vincular Business y botón de WhatsApp como el de VB ---------- */
const VB_WA_SVG='<svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor"><path d="M16 3C8.8 3 3 8.7 3 15.8c0 2.3.6 4.5 1.8 6.4L3 29l7-1.8c1.8 1 3.9 1.5 6 1.5 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.4c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.1 1.1 1.1-4-.3-.4c-1.1-1.7-1.6-3.6-1.6-5.6C5.3 10 10.1 5.3 16 5.3S26.7 10 26.7 15.8 21.9 26.4 16 26.4zm5.9-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.7c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4s-1.2 1.1-1.2 2.7 1.2 3.2 1.4 3.4 2.4 3.6 5.8 5c2.1.9 3 1 4 .8.6-.1 1.9-.8 2.2-1.5s.3-1.4.2-1.5-.3-.2-.5-.3z"/></svg>';
const _rPub=renderPublic;
renderPublic=function(){const r=_rPub.apply(this,arguments);try{const w=PUB&&PUB.org&&PUB.org.wa;
 if(root.className==='pub'&&w&&!$('.wa-boton'))root.insertAdjacentHTML('beforeend','<a class="wa-boton" href="'+esc(waUrl(w,t('waHola')))+'" target="_blank" rel="noopener noreferrer" aria-label="Escribinos por WhatsApp">'+VB_WA_SVG+'<span>WhatsApp</span></a>')}catch(e){}return r};
(function(){const st=document.createElement('style');st.id='vbPublico';st.textContent=
 '.pub .psec,.pub .hero .in,.pub .pfoot .fg{max-width:1560px}'+
 '@media (min-width:1024px){.pub .psec,.pub .hero,.pub .pfoot,.pub .pbar{padding-left:clamp(20px,4vw,56px);padding-right:clamp(20px,4vw,56px)}.pub .cartbar{right:190px}}'+
 '.wa-boton{position:fixed;right:20px;bottom:20px;z-index:70;display:inline-flex;align-items:center;gap:10px;height:58px;padding:0 22px 0 18px;border-radius:999px;background:#25D366;color:#fff;font-weight:800;font-size:15.5px;text-decoration:none;box-shadow:0 10px 28px rgba(0,0,0,.28);transition:transform .2s}'+
 '.wa-boton:hover{transform:translateY(-2px)}.wa-boton svg{width:28px;height:28px}@media(max-width:640px){.wa-boton{width:58px;padding:0;justify-content:center}.wa-boton span{display:none}}'+
 '.pub .fab{bottom:92px;right:22px;width:52px;height:52px}'+
 '.vb-devl{text-align:center;font-size:12.5px;color:var(--mut);margin-top:18px;letter-spacing:.2px}.vb-or{color:#ff7a00}.pcred .vb-devl{color:#9a9aa6;margin:0;padding:14px 0 0}.pcred .vb-devl a{color:inherit;text-decoration:none}.pcred .vb-devl b{color:#fff}.pcred .vb-devl b.vb-or{color:#ff7a00}'+
 '.pub .pcred{padding:6px 16px 110px}.pub .pnav{padding-left:clamp(12px,4vw,56px)}'+
 '@media (max-width:700px){.pub .hero{padding:22px 16px 26px}.pub .hero .lg-img{display:none}.pub .hero h1{font-size:32px}.pub .hero p{font-size:15px!important;margin:10px 0 16px!important}}';
 document.head.appendChild(st)})();
