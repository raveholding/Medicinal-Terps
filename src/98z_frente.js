/* ===== Frente público de Medicinal Terps sobre el sistema ONG de Vincular Business (2026-12-23) =====
   El sitio público conserva su diseño propio. El equipo trabaja en el sistema ONG (carpeta equipo/):
   · «Acceso del equipo», el doble clic (o doble toque) en el logo y cualquier pantalla del panel viejo llevan a equipo/#/acceso.
   · La historia clínica y el pedido de turno se envían a la nube del sistema ONG (esquema ong): el equipo los ve en «Solicitudes».
   · El sistema viejo se quitó el 25/12/2026 (copia en la etiqueta sistema-viejo-archivado-2026-12-25); este frente nunca abre su panel ni sincroniza sus datos. */
const EQUIPO_URL='equipo/';
function frenteEsPanel(h){h=String(h||'');return h==='#/acceso'||/^#\/panel(\/|$)/.test(h)}
function frenteAlEquipo(){location.replace(EQUIPO_URL+'#/acceso')}
if(frenteEsPanel(location.hash))frenteAlEquipo();
window.addEventListener('hashchange',()=>{if(frenteEsPanel(location.hash))frenteAlEquipo()});
/* el panel viejo no se abre nunca desde el frente (también por si quedó una sesión guardada en el equipo) */
function viewLoginCloud(){frenteAlEquipo()}
function viewLogin(){frenteAlEquipo()}
function viewSetup(){frenteAlEquipo()}
function renderPanel(){frenteAlEquipo()}

/* envío al sistema ONG: mismo formato que el menú público del sistema ONG (pub_solicitud) */
async function rpcPublic(fn,body){
 if(fn==='club_estado'){/* tarjetas emitidas por el sistema viejo: se siguen consultando (sólo lectura) */
  const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),15000);
  try{const r=await fetch(CLOUD.url+'/rest/v1/rpc/club_estado',{method:'POST',headers:{'apikey':CLOUD.key,'Content-Type':'application/json'},body:JSON.stringify(body),signal:ctl.signal});
   const j=await r.json().catch(()=>null);return{ok:r.ok,status:r.status,j}}catch(e){return{ok:false,status:0,j:null}}finally{clearTimeout(to)}}
 if(fn!=='submit_solicitud')return{ok:false,status:400,j:{message:'no_disponible'}};
 const D=(body&&body.p_payload)||{},tipo=body&&body.p_tipo;let pl;
 if(tipo==='hc'){
  const tu=D.tutor&&typeof D.tutor==='object'?[D.tutor.nombre,D.tutor.parentesco,D.tutor.doc?'DNI '+D.tutor.doc:'',D.tutor.wa].filter(Boolean).join(' · '):'';
  pl={nombre:(String(D.nombre||'').trim()+' '+String(D.apellido||'').trim()).trim().slice(0,120),tel:last10(String(D.wa||'').replace(/\D/g,'')),
   doc:D.doc?{tipo:D.docTipo||'DNI',num:String(D.doc)}:null,nac:D.fnac||'',email:D.email||'',dir:D.domicilio||'',cp:D.cp||'',obraSocial:D.obraSocial||'',
   ocupacion:D.ocupacion||'',motivo:D.motivo||'',dudas:D.dudas||'',tutor:tu,rep:{estado:D.estado==='tram'?'tramite':'sin'},
   repDeclarado:({vig:'Vigente (declarado por el paciente)',tram:'En trámite (declarado por el paciente)',otro:'Otro (declarado por el paciente)'})[D.estado]||'',
   comerciales:!!D.consentComm,consentInf:!!D.consentInf,consentVer:D.consentVer||1,lang:D.lang||'es',origen:'sitio de Medicinal Terps'};
 }else if(tipo==='turno'){
  const fr={man:'Mañana',tar:'Tarde',noc:'Noche'};
  pl={ident:String(D.ident||'').slice(0,80),tel10:last10(String(D.wa||'').replace(/\D/g,'')),motivo:String(D.motivo||'').slice(0,80),fecha:D.dia||'',franja:fr[D.franja]||String(D.franja||''),nota:String(D.nota||'').slice(0,200),lang:D.lang||'es'};
 }else return{ok:false,status:400,j:{message:'datos_invalidos'}};
 const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),15000);
 try{const r=await fetch(CLOUD.url+'/rest/v1/rpc/pub_solicitud',{method:'POST',headers:{'apikey':CLOUD.key,'Content-Type':'application/json','Content-Profile':'ong','Accept-Profile':'ong'},body:JSON.stringify({p_tipo:tipo,p_payload:pl,p_nonce:String(body.p_nonce||'')}),signal:ctl.signal});
  const j=await r.json().catch(()=>null);
  if(r.ok&&j&&j.ok)return{ok:true,status:r.status,j:{ok:true,legajo:j.leg||'',repetida:!!j.repetida}};
  return{ok:false,status:r.status,j}}
 catch(e){return{ok:false,status:0,j:null}}finally{clearTimeout(to)}}

/* el sistema ONG pide correo en la historia clínica: acá también es obligatorio */
function collectHc(){
 const E={},D={};
 D.nombre=val('h_nombre');D.apellido=val('h_apellido');D.fnac=val('h_fnac');D.wa=val('h_wa');D.docTipo=val('h_dt')||'DNI';D.email=val('h_email');D.cp=val('h_cp');D.domicilio=val('h_dom');D.ocupacion=val('h_ocup');D.obraSocial=val('h_os');D.motivo=val('h_motivo');D.estado=val('h_est')||'none';D.dudas=val('h_dudas');
 if(!nameOk(D.nombre))E.h_nombre=t('eNombre');if(!nameOk(D.apellido))E.h_apellido=t('eApellido');
 if(!validBday(D.fnac))E.h_fnac=t('eFnac');
 if(!waOk(D.wa))E.h_wa=t('eWa');
 const vd=valDoc(D.docTipo,val('h_doc'));if(!vd.ok)E.h_doc=vd.msg;else{D.docTipo=vd.tipo;D.doc=vd.digits}
 if(!D.email||!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(D.email))E.h_email=(LANG==='es'?'Ingresá un correo válido (lo usamos para tu legajo).':'Enter a valid email (we use it for your file).');
 const age=ageOf(D.fnac);const minor=!E.h_fnac&&age!=null&&age<18;
 D.menor=minor;
 if(minor){D.tutor={nombre:val('h_tn'),parentesco:val('h_tp'),docTipo:'DNI',doc:val('h_td').replace(/\D/g,''),wa:val('h_tw')};
  const okT=nameOk(D.tutor.nombre)&&((D.tutor.wa&&waOk(D.tutor.wa))||D.tutor.doc.length>=6);
  if(!okT)E.h_tn=t('eTutor');
  if(D.tutor.doc){const v=valDoc('DNI',D.tutor.doc);if(!v.ok)E.h_td=v.msg;else D.tutor.doc=v.digits}}
 D.consentInf=chk('h_ci');if(!D.consentInf)E.h_ci=t('eConsent');
 D.consentComm=minor?false:chk('h_cc');
 return{E,D}}

/* historia clínica: sin la tarjeta del Club del sistema viejo (la tarjeta nueva la emite el equipo desde el sistema ONG) */
A.hcSend=async()=>{
 if(HCBUSY)return;
 for(const id of ['h_nombre','h_apellido','h_fnac','h_wa','h_doc','h_email','h_ci','h_tn','h_td'])setErr(id,'');
 const he=$('#h_err');if(he)he.textContent='';
 if(val('h_web')){if(he)he.textContent=t('hcErr');return}
 const{E,D}=collectHc();const keys=Object.keys(E);
 if(keys.length){keys.forEach(k=>setErr(k,E[k]));if(he)he.textContent=t('hcInvalid');const f=document.getElementById(keys[0]);if(f)try{f.focus()}catch(e){}return}
 if(subLimit()){if(he)he.textContent=t('hcLimit');return}
 HCBUSY=true;const b=$('#h_send');if(b){b.disabled=true;b.textContent=t('hcSending')}
 const r=await rpcPublic('submit_solicitud',{p_tipo:'hc',p_nonce:HCN,p_payload:Object.assign({},D,{lang:LANG,consentVer:1,ts:now()})});
 HCBUSY=false;
 if(r.ok&&r.j&&r.j.ok&&r.j.legajo){subMark();HCRES={legajo:String(r.j.legajo),card:false};renderPublic();A.goSec({dataset:{id:'hc'}});return}
 const he2=$('#h_err'),b2=$('#h_send');if(b2){b2.disabled=false;b2.textContent=t('hcSend')}
 if(he2)he2.textContent=rpcErrTxt(r)};
