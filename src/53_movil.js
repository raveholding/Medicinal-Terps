/* ===== Celular y tablet: barra inferior y hoja «Más» =====
   Debajo de 1024 px el panel suma una barra con los accesos principales según el rol y una hoja «Más» con el resto de
   las pantallas y la cuenta (nube, tema, bloqueo, ayuda y salida). El menú lateral y la barra superior siguen igual. */
const MV_PREF=['dashboard','vender','caja','socios','inventario','solic'];
function mvTabs(){
 const ok=MV_PREF.filter(id=>allowed(id));
 const main=ok.slice(0,4);
 const rest=NAV.filter(n=>allowed(n[0])&&!main.includes(n[0]));
 return{main:main.map(id=>NAV.find(n=>n[0]===id)),rest}}
function mvTabHtml(){
 const t=mvTabs();
 const short={dashboard:'Inicio',vender:'Dispensar',caja:'Caja',socios:'Socios',inventario:'Inventario',solic:'Solicitudes'};
 const btn=n=>'<button type="button" data-a="nav" data-id="'+n[0]+'" data-mv="'+n[0]+'" aria-label="'+esc(n[1])+'">'+ic(n[2])+'<span>'+esc(short[n[0]]||n[1])+'</span></button>';
 const cols=t.main.length+(t.rest.length?1:0);
 return '<nav id="mvTab" aria-label="Accesos principales" style="--mv-n:'+Math.max(cols,1)+'">'+t.main.map(btn).join('')+(t.rest.length?'<button type="button" data-a="mvMore" data-mv="more" aria-label="Más opciones">'+ic('menu')+'<span>Más</span></button>':'')+'</nav>'}
function mvAct(v){
 const bar=$('#mvTab');if(!bar)return;
 const on=bar.querySelector('[data-mv="'+v+'"]');
 bar.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===on||(!on&&b.dataset.mv==='more')));}
A.mvMore=()=>{
 const t=mvTabs();
 let grp=null;const groups=[];
 for(const n of t.rest){if(SEPS[n[0]]||!grp){grp={t:SEPS[n[0]]||'Mostrador',items:[]};groups.push(grp)}grp.items.push(n)}
 const dark=themeDark();
 const chip=(typeof cloudStatusText==='function')?cloudStatusText():'';
 modal('<div class="row"><h2 class="sp">Más</h2><button class="btn g sm" data-a="mclose" aria-label="Cerrar">'+ic('x')+'</button></div>'+
  '<div class="mvc"><div class="mvu"><b>'+esc(SES.name)+'</b><span class="sub">'+esc(ROLES[SES.role]||'')+(chip?' · '+esc(chip):'')+'</span></div>'+
  '<div class="mvr" style="margin-bottom:10px"><span class="sub" style="align-self:center">Letra</span>'+FZ_L.map((t,i)=>'<button type="button" class="ap-b" data-a="aparFz" data-v="'+i+'" aria-pressed="'+(FZ===i)+'">'+t+'</button>').join('')+'</div>'+'<div class="mvr"><button class="btn g sm" data-a="themeM">'+ic('moon')+(dark?'Tema claro':'Tema oscuro')+'</button><button class="btn g sm" data-a="mvLock">'+ic('lock')+'Bloquear</button><button class="btn g sm" data-a="mvHelp">'+ic('help')+'Ayuda</button><button class="btn bad sm" data-a="mvOut">'+ic('logout')+'Salir</button></div></div>'+
  groups.map(g=>'<h3 class="mvg">'+esc(g.t)+'</h3><div class="mvgrid">'+g.items.map(n=>'<button type="button" class="mvi" data-a="mvGo" data-id="'+n[0]+'">'+ic(n[2])+'<span>'+esc(n[1])+'</span></button>').join('')+'</div>').join(''))};
A.mvGo=el=>{closeModal();go(el.dataset.id)};
A.mvLock=()=>{closeModal();A.lock()};
A.mvHelp=()=>{closeModal();A.help()};
A.mvOut=()=>{closeModal();A.logout()};
