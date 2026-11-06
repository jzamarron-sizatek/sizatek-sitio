/* Sizatek — Contratar en línea: cuestionario, paquete sugerido y pre-registro.
   ---------------------------------------------------------------------------
   Jose (6-nov-2026): «poder hacer un preregistro de contrato, y que lo valide una
   vendedora en MikroWisp». El cliente escoge su localidad, contesta unas
   preguntas, el sitio le sugiere un paquete, escoge el suyo, deja sus datos y
   sube su identificación. Todo se manda a la app de Sizatek
   (app.sizatek.online/api/sitio/preregistro), que guarda el folio y lo pasa a
   MikroWisp como pre-registro. El sitio es estático: aquí no se guarda nada.

   LA TABLA DE PLANES Y LOCALIDADES ES LA MISMA que la de la app
   (backend/src/services/preregistroWebReglas.js en modem-provisioning-app). Aquí
   se usa para pintar y sugerir; la app vuelve a revisar todo y no le cree al
   navegador. Si cambia un precio o una localidad, se cambia en los dos lados.
   --------------------------------------------------------------------------- */
(function(){
  'use strict';
  var wiz=document.getElementById('wiz');if(!wiz)return;
  var body=document.getElementById('wizBody'),back=document.getElementById('wizBack'),prog=document.getElementById('wizProg'),stepEl=document.getElementById('wizStep');
  var API=wiz.getAttribute('data-api')||'https://app.sizatek.online/api/sitio/preregistro';
  var WA='https://wa.me/5216567646127';
  var MAX_MB=15;
  function pesos(n){return '$'+Number(n).toLocaleString('es-MX');}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}

  /* Planes inscritos ante el IFT (los mismos de calcula.js). */
  var PLANES={
    casa:[
      {n:'BÁSICO',mb:120,up:120,p:399,f:2848687,slug:'basico'},
      {n:'FAMILIAR',mb:200,up:200,p:499,f:2848701,slug:'familiar'},
      {n:'ENTRETENIMIENTO',mb:450,up:300,p:599,f:2984627,slug:'entretenimiento'},
      {n:'GAMER',mb:650,up:400,p:799,f:2984630,slug:'gamer'},
      {n:'ELITE',mb:1000,up:500,p:999,f:2984659,slug:'elite'},
      {n:'DUO',mb:2000,up:500,p:1899,f:2980155,slug:'duo',duo:true,inst:1500}],
    negocio:[
      {n:'BÁSICO',mb:120,up:120,p:449,f:2853268,slug:'negocios-basico'},
      {n:'PRO',mb:200,up:200,p:549,f:2853278,slug:'negocios-pro'},
      {n:'PLUS',mb:450,up:300,p:649,f:2984684,slug:'negocios-plus'},
      {n:'MAX',mb:650,up:400,p:849,f:2984699,slug:'negocios-max'},
      {n:'ELITE',mb:1000,up:500,p:1099,f:2984710,slug:'negocios-elite'}]
  };
  /* Instalación: $600; Janos es foránea: $900 y solo 120 y 200 megas (Jose, 6-nov). */
  var LOCALIDADES=[
    {id:'nuevo-casas-grandes',l:'Nuevo Casas Grandes',inst:600},
    {id:'casas-grandes',l:'Casas Grandes',inst:600},
    {id:'seccion-hidalgo',l:'Sección Hidalgo',inst:600},
    {id:'buena-fe',l:'Buena Fe',inst:600},
    {id:'janos',l:'Janos',inst:900,foranea:true,max:2},
    {id:'otra',l:'Otra localidad',otra:true}];
  function locDe(id){for(var i=0;i<LOCALIDADES.length;i++)if(LOCALIDADES[i].id===id)return LOCALIDADES[i];return null;}
  function planesDe(loc,tipo){var lista=PLANES[tipo]||[];if(loc.max)return lista.filter(function(p){return !p.duo;}).slice(0,loc.max);return lista.slice();}
  function instDe(loc,plan){return (plan&&plan.inst)||loc.inst;}
  function tipoTxt(t){return t==='negocio'?'NEGOCIO':'RESIDENCIAL';}

  var I={
    pin:'<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    casa:'<svg viewBox="0 0 24 24"><path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>',
    negocio:'<svg viewBox="0 0 24 24"><path d="M3 9h18l-1.5 4H4.5z"/><path d="M5 13v7h14v-7"/><path d="M9 20v-4h6v4"/><path d="M4 9l2-5h12l2 5"/></svg>',
    personas:'<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 19a4.5 4.5 0 0 1 5-4.3"/></svg>',
    tv:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
    play:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/></svg>',
    disp:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="13" height="10" rx="1.5"/><path d="M6 18h7"/><rect x="17" y="8" width="4" height="10" rx="1"/></svg>',
    work:'<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/><path d="M9 6V4h6v2"/></svg>',
    game:'<svg viewBox="0 0 24 24"><path d="M6 8h12a4 4 0 0 1 4 4v1a4 4 0 0 1-7 2.6l-1-1.1h-4l-1 1.1A4 4 0 0 1 2 13v-1a4 4 0 0 1 4-4z"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16.5" cy="11.5" r=".8"/><circle cx="18.5" cy="13.5" r=".8"/></svg>',
    reloj:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    cam:'<svg viewBox="0 0 24 24"><rect x="3" y="7" width="12" height="9" rx="2"/><path d="m15 10 6-3v10l-6-3"/><path d="M7 16v4"/></svg>',
    iot:'<svg viewBox="0 0 24 24"><path d="M9 17h6M10 20h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5.9 1.2.9 2H14.6c0-.8.3-1.5.9-2A6 6 0 0 0 12 3z"/></svg>',
    call:'<svg viewBox="0 0 24 24"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-2.5v9L16 14"/></svg>'
  };

  /* Preguntas. v = Mbps de uso simultáneo; minTier fuerza un escalón mínimo
     (juegos en línea -> GAMER, como en calcula.js); f = cuánto se juntan. */
  var Q={
    localidad:{icon:'pin',q:'¿En qué localidad quieres tu internet?',opts:LOCALIDADES.map(function(l){
      return {l:l.l,k:l.id,s:l.otra?'escríbenos por WhatsApp':('instalación '+pesos(l.inst)+(l.foranea?' · localidad foránea':'')),icon:'pin'};})},
    lugar:{icon:'casa',q:'¿Para dónde es el internet?',opts:[
      {l:'Mi casa',s:'departamento, casa, rancho',k:'casa',icon:'casa'},
      {l:'Un negocio',s:'tienda, oficina, despacho, consultorio, escuela',k:'negocio',icon:'negocio'}]},
    /* Casa: el cuestionario de Jose (6-nov), en su orden. */
    personas:{r:'Personas',icon:'personas',q:'¿Cuántas personas utilizan el internet en su domicilio?',opts:[
      {l:'1 – 2',v:10},{l:'3 – 4',v:20},{l:'5 – 6',v:35},{l:'7 o más',v:50}]},
    teles:{r:'Televisiones',icon:'tv',q:'¿Cuántas televisiones tienen conectadas a internet?',opts:[
      {l:'Ninguna',v:0},{l:'1',v:25},{l:'2',v:50},{l:'3',v:75},{l:'4 o más',v:110}]},
    plataformas:{r:'Plataformas',icon:'play',q:'¿Utilizan Netflix, YouTube, TikTok u otras plataformas?',opts:[
      {l:'No',v:0},{l:'A veces',v:10},{l:'Todos los días',v:25}]},
    equipos:{r:'Celulares y computadoras',icon:'disp',q:'¿Cuántos celulares y computadoras se conectan normalmente?',opts:[
      {l:'1 – 3',v:15},{l:'4 – 6',v:30},{l:'7 – 10',v:50},{l:'11 o más',v:80}]},
    estudio:{r:'Trabajo o estudio en casa',icon:'work',q:'¿Hay personas que trabajan o estudian desde casa?',opts:[
      {l:'No',v:0},{l:'Sí, 1 persona',v:15},{l:'Sí, 2 o más',v:35}]},
    juegos:{r:'Videojuegos o cámaras',icon:'game',q:'¿Utilizan videojuegos en línea o cámaras de seguridad?',opts:[
      {l:'Ninguno',v:0},{l:'Cámaras de seguridad',v:15},{l:'Videojuegos en línea',v:40,minTier:3},{l:'Los dos',v:55,minTier:3}]},
    juntos:{r:'Al mismo tiempo',icon:'reloj',q:'¿Todos utilizan internet al mismo tiempo, especialmente por las tardes?',opts:[
      {l:'Sí, casi siempre',f:1.6},{l:'A veces',f:1.3},{l:'No, a distintas horas',f:1}]},
    /* Negocio: las preguntas de calcula.js. */
    equipo:{r:'Personas conectadas',icon:'personas',q:'¿Cuántas personas trabajan conectadas?',opts:[
      {l:'1 – 3',v:15},{l:'4 – 8',v:40},{l:'9 – 15',v:80},{l:'16 o más',v:150}]},
    dispositivos:{r:'Dispositivos',icon:'disp',q:'¿Cuántos dispositivos personales?',s:'celulares, tablets, laptops, computadoras',opts:[
      {l:'1 – 3',v:15},{l:'4 – 6',v:30},{l:'7 – 10',v:50},{l:'11 o más',v:80}]},
    pantallas:{r:'Pantallas',icon:'tv',q:'¿Cuántas pantallas con streaming?',s:'Smart TV, TV con dispositivo de streaming, proyector',opts:[
      {l:'Ninguna',v:0},{l:'1',v:25},{l:'2',v:50},{l:'3',v:75},{l:'4 o más',v:110}]},
    camaras:{r:'Cámaras',icon:'cam',q:'¿Cuántas cámaras de seguridad?',s:'cámaras que se ven desde el celular o graban en la nube',opts:[
      {l:'Ninguna',v:0},{l:'1 – 2',v:10},{l:'3 – 6',v:25},{l:'7 o más',v:50}]},
    iot:{r:'Inteligentes',icon:'iot',q:'¿Cuántos dispositivos inteligentes?',s:'focos, apagadores, enchufes, sensores, asistentes de voz, electrodomésticos',opts:[
      {l:'Ninguno',v:0},{l:'1 – 5',v:5},{l:'6 – 15',v:15},{l:'16 o más',v:30}]},
    videollamadas:{r:'Videollamadas',icon:'call',q:'¿Videollamadas o videoconferencias?',opts:[
      {l:'Casi nunca',v:5},{l:'A diario',v:30},{l:'Varias al mismo tiempo',v:70}]},
    nube:{r:'Nube / punto de venta',icon:'work',q:'¿Sistemas en la nube o punto de venta?',s:'facturación, punto de venta, respaldos, escritorio remoto',opts:[
      {l:'No',v:0},{l:'Sí',v:20},{l:'Sí, varios',v:50}]}
  };
  var FLOW={casa:['personas','teles','plataformas','equipos','estudio','juegos','juntos'],
            negocio:['equipo','dispositivos','pantallas','camaras','iot','videollamadas','nube']};

  var ans={},idx=0,elegido=null,datos={persona:'',identificacion:'ine'},archivos={},enviado=null;

  /* Desde Paquetes («AGENDAR MI INSTALACIÓN», nov-2026): /contratar/?paquete=familiar
     llega con el paquete ya escogido. Se salta el cuestionario (ya escogió):
     localidad -> paquete -> datos. «Te ayudamos a escoger» lo regresa a las
     preguntas. Si el paquete no existe en su localidad (GAMER en Janos), se
     le dice y se deja el más alto que sí hay. */
  var atajo=null;
  try{
    var q=new URLSearchParams(location.search).get('paquete');
    ['casa','negocio'].forEach(function(t){PLANES[t].forEach(function(p){if(p.slug===q)atajo={tipo:t,slug:q};});});
    if(atajo){ans.lugar=Q.lugar.opts.filter(function(o){return o.k===atajo.tipo;})[0];elegido=atajo.slug;}
  }catch(e){atajo=null;}

  function loc(){return ans.localidad?locDe(ans.localidad.k):null;}
  function tipo(){return ans.lugar?ans.lugar.k:'casa';}
  function pasos(){
    var p=['localidad'];
    if(!ans.localidad||loc().otra)return p.concat(['fin']);
    if(atajo)return p.concat(['paquete','datos']);
    p.push('lugar');
    if(ans.lugar)p=p.concat(FLOW[tipo()]);
    return p.concat(['paquete','datos']);
  }

  /* Mbps de uso simultáneo con el margen de calcula.js (x1.6); en casa el
     margen sale de «¿todos al mismo tiempo?». */
  function necesidad(){
    var sum=0,f=1.6;
    FLOW[tipo()].forEach(function(k){var o=ans[k];if(o&&o.v)sum+=o.v;if(o&&o.f!=null)f=o.f;});
    return sum*f;
  }
  function minimo(){var m=0;FLOW[tipo()].forEach(function(k){var o=ans[k];if(o&&o.minTier!=null)m=Math.max(m,o.minTier);});return m;}
  function sugerencia(){
    var base=PLANES[tipo()].filter(function(x){return !x.duo;}),need=necesidad(),i=0;
    while(i<base.length-1&&base[i].mb<need)i++;
    var ideal=base[Math.max(i,minimo())],permitidos=planesDe(loc(),tipo()),plan=ideal,tope=false;
    if(!permitidos.some(function(p){return p.slug===ideal.slug;})){plan=permitidos[permitidos.length-1];tope=true;}
    return {plan:plan,ideal:ideal,tope:tope,need:Math.round(need)};
  }
  function resumen(){var r=[];FLOW[tipo()].forEach(function(k){var o=ans[k];if(o)r.push({pregunta:Q[k].r,respuesta:o.l});});return r;}

  function swap(h){body.classList.remove('in');body.innerHTML=h;void body.offsetWidth;body.classList.add('in');var top=wiz.getBoundingClientRect().top;if(top<0)window.scrollTo({top:window.scrollY+top-84,behavior:'smooth'});}
  function barra(){var p=pasos(),total=p.length;back.hidden=idx===0||!!enviado;prog.style.width=(enviado?100:(idx/total*100))+'%';stepEl.textContent=enviado?'':(idx+1)+' / '+total;}

  function render(){
    var p=pasos();if(idx>=p.length)idx=p.length-1;
    var key=p[idx];barra();
    if(enviado)return listo();
    if(key==='fin')return otraLocalidad();
    if(key==='paquete')return paquete();
    if(key==='datos')return formulario();
    var q=Q[key];
    var h='<div class="wiz-q"><span class="wiz-ico">'+I[q.icon]+'</span><h3>'+q.q+'</h3>'+(q.s?'<p>'+q.s+'</p>':'')+'</div><div class="wiz-opts'+(q.opts.length>3?' cols':'')+'">';
    q.opts.forEach(function(o,i){var sel=ans[key]&&ans[key].l===o.l;h+='<button type="button" class="wiz-opt'+(sel?' sel':'')+'" data-i="'+i+'">'+(o.icon?'<span class="wiz-ico sm">'+I[o.icon]+'</span>':'')+'<b>'+o.l+'</b>'+(o.s?'<small>'+o.s+'</small>':'')+'</button>';});
    swap(h+'</div>');
    body.querySelectorAll('.wiz-opt').forEach(function(b){b.addEventListener('click',function(){
      var o=q.opts[+b.dataset.i],antes=ans[key];ans[key]=o;
      /* Cambiar de localidad o de casa/negocio cambia los paquetes: se olvida la elección. */
      if((key==='localidad'||key==='lugar')&&(!antes||antes.k!==o.k))elegido=atajo?atajo.slug:null;
      b.classList.add('sel');setTimeout(function(){idx++;render();},180);});});
  }

  function otraLocalidad(){
    var msg='Hola, quiero internet de Sizatek y mi localidad no está en la lista de la página. Mi localidad es: ';
    swap('<div class="wiz-res"><p class="eyebrow">Zonas de servicio</p>'+
      '<h3 class="cf-titulo">Por ahora damos servicio en Nuevo Casas Grandes, Sección Hidalgo, Casas Grandes, Buena Fe y Janos.</h3>'+
      '<p class="cf-texto">Escríbenos por WhatsApp con tu localidad y te avisamos cuando lleguemos.</p>'+
      '<div class="wiz-links"><a class="btn btn-luz" href="'+WA+'?text='+encodeURIComponent(msg)+'">WhatsApp 656 764 6127</a></div></div>');
  }

  function tarjetaPlan(p,t,inst,extra){
    return '<div class="rung open'+(p.duo?' es-duo':'')+'"><div class="wiz-plan">'+
      '<div class="name">'+p.n+'<small>'+tipoTxt(t)+' · Folio de inscripción '+p.f+'</small></div>'+
      '<div class="bar-wrap"><div class="bar"><i style="--w:'+Math.max(12,p.mb/20)+'%"></i><span class="mb">'+p.mb+'<small>MEGAS</small></span></div><div class="up"><b>'+p.up+'</b> SUBIDA<span class="v6">IPv4 + IPv6</span></div></div>'+
      '<div class="price"><div class="amt">'+pesos(p.p)+'<small>recarga</small></div><div class="vig">vigencia del saldo 30 días · instalación '+pesos(inst)+'</div>'+(extra||'')+'</div>'+
      '</div></div>';
  }

  function paquete(){
    var L=loc(),t=tipo(),s=atajo?null:sugerencia(),permitidos=planesDe(L,t),noHay=null;
    if(!elegido||!permitidos.some(function(p){return p.slug===elegido;})){
      if(atajo&&elegido){noHay=PLANES[t].filter(function(x){return x.slug===elegido;})[0];elegido=permitidos[permitidos.length-1].slug;}
      else elegido=s?s.plan.slug:permitidos[0].slug;
    }
    var p=permitidos.filter(function(x){return x.slug===elegido;})[0];
    var aviso='';
    if(L.max)aviso='<p class="wiz-aviso">En '+L.l+' por ahora ofrecemos '+permitidos.map(function(x){return x.n+' ('+x.mb+' megas)';}).join(' y ')+'. '+
      (noHay?'El paquete '+noHay.n+' ('+noHay.mb+' megas) no está disponible en '+L.l+'; te dejamos '+p.n+', el más alto que hay ahí. ':'')+
      (s&&s.tope?'Por lo que nos dijiste te convendría '+s.ideal.n+' ('+s.ideal.mb+' megas); en '+L.l+' el más alto es '+s.plan.n+'. ':'')+
      'La instalación en '+L.l+' es de '+pesos(L.inst)+' por ser localidad foránea.</p>';
    var lista='<div class="wiz-opts cf-planes">'+permitidos.map(function(x){
      return '<button type="button" class="wiz-opt'+(x.slug===elegido?' sel':'')+'" data-slug="'+x.slug+'"><b>'+x.n+' · '+x.mb+' megas</b><small>'+pesos(x.p)+' recarga mensual · instalación '+pesos(instDe(L,x))+(s&&x.slug===s.plan.slug?' · sugerido':'')+'</small></button>';
    }).join('')+'</div>';
    var ayuda=atajo?'<button type="button" class="wiz-again" id="cfAyuda">¿No sabes cuál? Te ayudamos a escoger</button>':'';
    swap('<div class="wiz-res"><p class="eyebrow">'+(s&&p.slug===s.plan.slug?'Paquete sugerido':'Tu paquete')+'</p>'+
      tarjetaPlan(p,t,instDe(L,p),'<button type="button" class="btn btn-luz" id="cfSeguir">Continuar con mis datos</button>')+aviso+
      '<div class="wiz-sum">'+resumen().map(function(r){return '<span>'+esc(r.pregunta)+': '+esc(r.respuesta)+'</span>';}).join('')+'</div>'+
      '<p class="cf-sub">Puedes escoger otro paquete:</p>'+lista+ayuda+
      '<p class="legal">Acceso a Internet Fijo Prepago. Vigencia del saldo: 30 días. Velocidad mínima garantizada: 10% de la velocidad contratada, de bajada y de subida. Sin plazo mínimo de permanencia. Un equipo terminal incluido, en comodato. IVA incluido. Sujeto a cobertura y factibilidad técnica. '+(s?'Esta sugerencia es orientativa; la':'La')+' contratación va por el folio inscrito ante el IFT.</p></div>');
    body.querySelectorAll('.cf-planes .wiz-opt').forEach(function(b){b.addEventListener('click',function(){elegido=b.dataset.slug;paquete();});});
    document.getElementById('cfSeguir').addEventListener('click',function(){idx++;render();});
    var b=document.getElementById('cfAyuda');
    if(b)b.addEventListener('click',function(){atajo=null;elegido=null;idx=pasos().indexOf(FLOW[tipo()][0]);render();});
  }

  /* ---------- Formulario ---------- */
  function campo(nombre,etiqueta,extra){
    extra=extra||{};
    return '<label class="cf-campo'+(extra.ancho?' ancho':'')+'"><span>'+etiqueta+(extra.opcional?' <i>(opcional)</i>':'')+'</span>'+
      '<input name="'+nombre+'" value="'+esc(datos[nombre]||'')+'"'+(extra.tipo?' type="'+extra.tipo+'"':'')+(extra.modo?' inputmode="'+extra.modo+'"':'')+(extra.auto?' autocomplete="'+extra.auto+'"':'')+(extra.max?' maxlength="'+extra.max+'"':'')+(extra.ph?' placeholder="'+esc(extra.ph)+'"':'')+'>'+
      (extra.ayuda?'<small>'+extra.ayuda+'</small>':'')+'<em class="cf-err" data-err="'+nombre+'"></em></label>';
  }
  function archivo(nombre,etiqueta,acepta){
    var f=archivos[nombre];
    return '<label class="cf-archivo'+(f?' listo':'')+'"><input type="file" name="'+nombre+'" accept="'+acepta+'">'+
      '<b>'+(f?'✓ ':'')+etiqueta+'</b><small>'+(f?esc(f.name)+' · cambiar':(acepta.indexOf('pdf')>-1?'PDF o foto':'Toma la foto o escógela de tu galería'))+'</small>'+
      '<em class="cf-err" data-err="'+nombre+'"></em></label>';
  }
  function radio(nombre,valor,etiqueta){
    return '<label class="cf-radio"><input type="radio" name="'+nombre+'" value="'+valor+'"'+(datos[nombre]===valor?' checked':'')+'> '+etiqueta+'</label>';
  }
  function documentosHtml(){
    var t=tipo();
    if(t==='casa'){
      var h='<div class="cf-fila">'+radio('identificacion','ine','INE')+radio('identificacion','pasaporte','Pasaporte vigente')+'</div>';
      if(datos.identificacion==='pasaporte')return h+'<div class="cf-grid">'+archivo('pasaporte','Hoja de datos de tu pasaporte','image/*')+'</div>'+
        campo('cedula','Número de pasaporte',{max:20,ph:'Como viene en la hoja de datos'});
      return h+'<div class="cf-grid">'+archivo('ineFrente','Frente de tu INE','image/*')+archivo('ineReverso','Reverso de tu INE','image/*')+'</div>'+
        campo('cedula','Clave de elector',{max:18,ph:'18 caracteres',ayuda:'Viene en el frente de tu INE como «CLAVE DE ELECTOR».'});
    }
    if(!datos.persona)return '<p class="cf-texto">Escoge arriba si el negocio es de una persona física o de una persona moral.</p>';
    if(datos.persona==='moral')return '<div class="cf-grid">'+archivo('acta','Acta constitutiva','application/pdf,image/*')+'</div>'+
      campo('cedula','RFC de la empresa',{max:12,ph:'12 caracteres'});
    return '<div class="cf-grid">'+archivo('constancia','Constancia de situación fiscal','application/pdf,image/*')+'</div>'+
      campo('cedula','RFC',{max:13,ph:'13 caracteres',ayuda:'Viene en tu constancia de situación fiscal.'});
  }

  function formulario(){
    var L=loc(),t=tipo(),p=PLANES[t].filter(function(x){return x.slug===elegido;})[0],negocio=t==='negocio';
    var h='<form class="cf" id="cf" novalidate>'+
      '<div class="cf-resumen"><span>'+p.n+' '+tipoTxt(t)+' · '+p.mb+' megas · '+pesos(p.p)+' recarga</span><span>'+L.l+' · instalación '+pesos(instDe(L,p))+'</span></div>'+
      (negocio?'<fieldset><legend>El negocio</legend><div class="cf-fila">'+radio('persona','fisica','Persona física')+radio('persona','moral','Persona moral')+'</div><em class="cf-err" data-err="persona"></em></fieldset>':'')+
      '<fieldset><legend>'+(negocio&&datos.persona==='moral'?'Razón social':'Nombre completo')+'</legend>'+
        campo('nombre',negocio&&datos.persona==='moral'?'Razón social, como viene en el acta':'Nombre y apellidos',{ancho:true,auto:negocio&&datos.persona==='moral'?'organization':'name',max:150})+'</fieldset>'+
      '<fieldset><legend>Domicilio de la instalación</legend><div class="cf-grid">'+
        campo('calle','Calle',{auto:'address-line1',max:120})+campo('numero','Número',{max:20,ph:'o S/N'})+
        campo('colonia','Colonia',{max:80})+campo('cp','Código postal',{opcional:true,modo:'numeric',max:5,auto:'postal-code'})+
        campo('entreCalles','Entre calles',{opcional:true,max:150})+campo('referencias','Referencias',{opcional:true,max:250,ph:'color de la casa, portón…'})+
      '</div><p class="cf-texto">Localidad: <b>'+L.l+'</b></p>'+
      '<div class="cf-ubica"><div class="cf-fila"><button type="button" class="cf-boton" id="cfMapaBtn">📍 Ubicar mi casa en el mapa</button><button type="button" class="cf-boton" id="cfUbic">Usar mi ubicación actual</button></div>'+
      '<p class="cf-texto cf-coords" id="cfCoords"></p><div class="cf-mapa" id="cfMapa" hidden></div></div></fieldset>'+
      '<fieldset><legend>Contacto</legend><div class="cf-grid">'+
        campo('telefono','Teléfono',{tipo:'tel',modo:'tel',auto:'tel',max:16,ph:'10 dígitos'})+campo('email','Correo electrónico',{tipo:'email',modo:'email',auto:'email',max:120})+
      '</div></fieldset>'+
      '<fieldset><legend>Referencia personal'+(negocio?' <i class="cf-op">(opcional)</i>':'')+'</legend><div class="cf-grid">'+
        campo('refNombre','Nombre',{max:120})+campo('refTelefono','Teléfono',{tipo:'tel',modo:'tel',max:16,ph:'10 dígitos'})+
      '</div></fieldset>'+
      '<fieldset><legend>'+(negocio?'Documento':'Identificación')+'</legend><div id="cfDocs">'+documentosHtml()+'</div></fieldset>'+
      '<label class="cf-check"><input type="checkbox" name="acepto"'+(datos.acepto?' checked':'')+'><span>Leí y acepto el <a href="/legales/aviso-de-privacidad/" target="_blank" rel="noopener">aviso de privacidad</a>.</span><em class="cf-err" data-err="acepto"></em></label>'+
      '<label class="cf-trampa" aria-hidden="true">No llenar<input name="sitio_web" tabindex="-1" autocomplete="off"></label>'+
      '<div class="cf-enviar"><button type="submit" class="btn btn-luz" id="cfEnviar">Enviar mi solicitud</button><p class="cf-texto" id="cfEstado" role="status"></p></div>'+
      '<p class="legal">Una asesora de Sizatek revisa tus datos y te contacta para agendar tu instalación. Sujeto a cobertura y factibilidad técnica.</p>'+
      '</form>';
    swap(h);
    var form=document.getElementById('cf');
    form.addEventListener('input',function(e){var n=e.target.name;if(!n||e.target.type==='file'||e.target.type==='radio')return;datos[n]=e.target.type==='checkbox'?e.target.checked:e.target.value;limpiarError(n);var est=document.getElementById('cfEstado');if(est)est.textContent='';});
    form.addEventListener('change',function(e){
      var n=e.target.name;
      if(e.target.type==='radio'){datos[n]=e.target.value;limpiarError(n);if(n==='persona'){formulario();}else{document.getElementById('cfDocs').innerHTML=documentosHtml();}return;}
      if(e.target.type==='file'){var f=e.target.files&&e.target.files[0];if(f){archivos[n]=f;limpiarError(n);var lab=e.target.parentNode;lab.classList.add('listo');lab.querySelector('b').textContent='✓ '+lab.querySelector('b').textContent.replace(/^✓ /,'');lab.querySelector('small').textContent=f.name+' · cambiar';}}
      if(e.target.type==='checkbox')datos[n]=e.target.checked;
    });
    document.getElementById('cfUbic').addEventListener('click',ubicacion);
    document.getElementById('cfMapaBtn').addEventListener('click',function(){abrirMapa(true);});
    form.addEventListener('submit',function(e){e.preventDefault();enviar();});
    pintarCoords();
    if(mapaAbierto)abrirMapa(true);
  }

  /* ---------- Ubicación del domicilio (opcional) ----------
     Mapa de OpenStreetMap con Leaflet (el mismo de la app de Sizatek, servido
     desde /assets/vendor/leaflet/). Se descarga solo si el cliente abre el
     mapa. El pin se pone tocando el mapa o con la ubicación del celular, y se
     arrastra para afinarlo; las coordenadas van a MikroWisp como
     «Coordenadas de venta». */
  var mapa=null,pin=null,cargandoMapa=null,mapaAbierto=false;
  /* Centro y acercamiento de cada localidad para abrir el mapa. */
  var CENTROS={'nuevo-casas-grandes':[30.4167,-107.9167,14],'casas-grandes':[30.3667,-107.95,15],
    'seccion-hidalgo':[30.4167,-107.9167,13],'buena-fe':[30.4167,-107.9167,13],'janos':[30.8833,-108.2,15]};

  function cargarLeaflet(){
    if(window.L)return Promise.resolve(window.L);
    if(cargandoMapa)return cargandoMapa;
    cargandoMapa=new Promise(function(ok,mal){
      var css=document.createElement('link');css.rel='stylesheet';css.href='/assets/vendor/leaflet/leaflet.css?v=1';document.head.appendChild(css);
      var js=document.createElement('script');js.src='/assets/vendor/leaflet/leaflet.js?v=1';
      js.onload=function(){ok(window.L);};js.onerror=function(){cargandoMapa=null;mal(new Error('mapa'));};
      document.head.appendChild(js);
    });
    return cargandoMapa;
  }

  function pintarCoords(){
    var p=document.getElementById('cfCoords');if(!p)return;
    if(datos.lat){
      p.innerHTML='✓ Ubicación guardada: '+Number(datos.lat).toFixed(5)+', '+Number(datos.lng).toFixed(5)+' · <button type="button" class="cf-link" id="cfQuitar">quitarla</button>';
      document.getElementById('cfQuitar').addEventListener('click',function(){datos.lat='';datos.lng='';if(pin&&mapa){mapa.removeLayer(pin);pin=null;}pintarCoords();});
    }else{
      p.innerHTML=mapaAbierto?'Toca el mapa donde está tu casa; puedes arrastrar el pin para afinarlo.':'<i class="cf-op">Opcional: así llegamos directo a tu domicilio.</i>';
    }
  }

  function abrirMapa(centrar){
    var caja=document.getElementById('cfMapa');if(!caja)return;
    caja.hidden=false;mapaAbierto=true;pintarCoords();
    cargarLeaflet().then(function(L){
      if(!document.body.contains(caja))return;
      if(mapa&&mapa.getContainer()!==caja){mapa.remove();mapa=null;pin=null;}
      var c=CENTROS[loc().id]||CENTROS['nuevo-casas-grandes'];
      var punto=datos.lat?[+datos.lat,+datos.lng]:[c[0],c[1]],zoom=datos.lat?17:c[2];
      if(!mapa){
        mapa=L.map(caja,{scrollWheelZoom:false,maxZoom:19}).setView(punto,zoom);
        /* Satélite por omisión (Jose, 6-nov: «para que los clientes se ubiquen
           mejor»), con los nombres de las calles encima; «Mapa» = OpenStreetMap.
           maxNativeZoom 18: en Nuevo Casas Grandes Esri no tiene zoom 19 (manda
           el aviso «Map data not yet available»); en 19 se agranda la de 18.
           Las imágenes son las públicas de Esri (ArcGIS). Con una llave de
           ArcGIS se pone su dirección en data-satelite del #wiz, sin tocar esto. */
        var satelite=L.layerGroup([
          L.tileLayer(wiz.getAttribute('data-satelite')||'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
            {maxZoom:19,maxNativeZoom:18,attribution:'Imágenes &copy; Esri, Maxar, Earthstar Geographics'}),
          L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}',
            {maxZoom:19,maxNativeZoom:18,opacity:.9})
        ]).addTo(mapa);
        var calles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'});
        L.control.layers({'Satélite':satelite,'Mapa':calles},null,{collapsed:false,position:'topright'}).addTo(mapa);
        mapa.on('click',function(e){ponerPin(e.latlng,true);});
      }else if(centrar){mapa.setView(punto,zoom);}
      if(datos.lat)ponerPin({lat:+datos.lat,lng:+datos.lng},false);
      setTimeout(function(){if(mapa)mapa.invalidateSize();},80);
    }).catch(function(){
      caja.hidden=true;mapaAbierto=false;
      var p=document.getElementById('cfCoords');if(p)p.textContent='No se pudo cargar el mapa. Usa «Usar mi ubicación actual» o sigue sin ubicación: es opcional.';
    });
  }

  function ponerPin(ll,guardar){
    var L=window.L;if(!mapa||!L)return;
    if(!pin){
      pin=L.marker(ll,{draggable:true,keyboard:false,icon:L.divIcon({className:'cf-pin',html:'<span></span>',iconSize:[30,30],iconAnchor:[15,30]})}).addTo(mapa);
      pin.on('dragend',function(){var p=pin.getLatLng();datos.lat=p.lat.toFixed(6);datos.lng=p.lng.toFixed(6);pintarCoords();});
    }else pin.setLatLng(ll);
    if(guardar){datos.lat=Number(ll.lat).toFixed(6);datos.lng=Number(ll.lng).toFixed(6);pintarCoords();}
  }

  function ubicacion(){
    var b=document.getElementById('cfUbic');
    if(!navigator.geolocation){b.textContent='Tu navegador no comparte la ubicación';return;}
    b.textContent='Buscando tu ubicación…';
    navigator.geolocation.getCurrentPosition(function(pos){
      datos.lat=pos.coords.latitude.toFixed(6);datos.lng=pos.coords.longitude.toFixed(6);
      b.textContent='Usar mi ubicación actual';
      abrirMapa(true);
    },function(){b.textContent='No se pudo tomar la ubicación · intentar otra vez';},{enableHighAccuracy:true,timeout:15000});
  }

  function limpiarError(n){var e=body.querySelector('[data-err="'+n+'"]');if(e)e.textContent='';}
  function marcarError(n,msg){
    var e=body.querySelector('[data-err="'+n+'"]');
    var est=document.getElementById('cfEstado');
    if(e){e.textContent=msg;var c=e.closest('label,fieldset');if(c&&c.scrollIntoView)c.scrollIntoView({behavior:'smooth',block:'center'});var inp=c&&c.querySelector('input:not([type=file])');if(inp)inp.focus({preventScroll:true});}
    if(est)est.textContent=e?'Revisa el dato marcado.':msg;
  }

  /* Fotos: se achican a 1800 px en JPEG antes de subir (una foto de celular
     pesa 4-8 MB; así sube rápido con poca señal). PDF y HEIC van tal cual. */
  function achicar(f){
    if(!f||!/^image\/(jpeg|png|webp)$/i.test(f.type||''))return Promise.resolve(f);
    return new Promise(function(ok){
      var url=URL.createObjectURL(f),img=new Image();
      img.onload=function(){
        var k=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');
        c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);
        c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);
        c.toBlob(function(b){ok(b&&b.size<f.size?b:f);},'image/jpeg',0.82);
      };
      img.onerror=function(){URL.revokeObjectURL(url);ok(f);};
      img.src=url;
    });
  }

  function necesarios(){
    if(tipo()==='casa')return datos.identificacion==='pasaporte'?['pasaporte']:['ineFrente','ineReverso'];
    if(datos.persona==='moral')return['acta'];
    if(datos.persona==='fisica')return['constancia'];
    return[];
  }
  function revisar(){
    var t=tipo(),d=datos;
    if(t==='negocio'&&!d.persona)return['persona','Escoge persona física o persona moral.'];
    if(!d.nombre||d.nombre.trim().length<3)return['nombre',t==='negocio'&&d.persona==='moral'?'Escribe la razón social.':'Escribe tu nombre completo.'];
    if(!d.calle||d.calle.trim().length<2)return['calle','Escribe tu calle.'];
    if(!d.numero||!d.numero.trim())return['numero','Escribe el número (o S/N).'];
    if(!d.colonia||d.colonia.trim().length<2)return['colonia','Escribe tu colonia.'];
    if(d.cp&&!/^\d{5}$/.test(d.cp.trim()))return['cp','El código postal tiene 5 números.'];
    if(String(d.telefono||'').replace(/\D/g,'').length<10)return['telefono','Escribe tu teléfono a 10 dígitos.'];
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(d.email||'').trim()))return['email','Escribe un correo electrónico válido.'];
    if(t==='casa'||d.refNombre||d.refTelefono){
      if(!d.refNombre||d.refNombre.trim().length<3)return['refNombre','Escribe el nombre de tu referencia.'];
      if(String(d.refTelefono||'').replace(/\D/g,'').length<10)return['refTelefono','Escribe el teléfono de tu referencia a 10 dígitos.'];
    }
    var faltan=necesarios().filter(function(n){return !archivos[n];});
    if(faltan.length)return[faltan[0],'Falta este documento.'];
    /* Mismos formatos y mensajes que revisa la app (preregistroWeb.js). */
    var c=String(d.cedula||'').toUpperCase().replace(/[\s.-]+/g,'');
    var idt=t==='casa'?(d.identificacion==='pasaporte'?'pasaporte':'ine'):(d.persona==='moral'?'acta':'constancia');
    var CED={
      ine:[/^[A-Z]{6}\d{8}[A-Z]\d{3}$/,'Revisa tu clave de elector: son 18 caracteres (6 letras, 8 números, 1 letra y 3 números) y viene en el frente de tu INE.'],
      pasaporte:[/^[A-Z0-9]{6,20}$/,'Escribe el número de tu pasaporte como viene en la hoja de datos.'],
      constancia:[/^[A-ZÑ&]{4}\d{6}[A-Z0-9]{3}$/,'Revisa tu RFC: el de persona física tiene 13 caracteres (4 letras, 6 números y 3 de homoclave) y viene en tu constancia de situación fiscal.'],
      acta:[/^[A-ZÑ&]{3}\d{6}[A-Z0-9]{3}$/,'Revisa el RFC: el de persona moral tiene 12 caracteres (3 letras, 6 números y 3 de homoclave).']};
    if(!CED[idt][0].test(c))return['cedula',CED[idt][1]];
    if(!d.acepto)return['acepto','Para enviar necesitas aceptar el aviso de privacidad.'];
    return null;
  }

  function enviar(){
    var form=document.getElementById('cf'),boton=document.getElementById('cfEnviar'),estado=document.getElementById('cfEstado');
    if(form.sitio_web&&form.sitio_web.value)return;
    var malo=revisar();if(malo)return marcarError(malo[0],malo[1]);
    boton.disabled=true;estado.textContent='Preparando tus documentos…';
    var t=tipo(),s=atajo?null:sugerencia(),nombres=necesarios();
    Promise.all(nombres.map(function(n){return achicar(archivos[n]);})).then(function(listos){
      for(var i=0;i<listos.length;i++){if(listos[i].size>MAX_MB*1024*1024){throw {campo:nombres[i],error:'Este archivo pesa más de '+MAX_MB+' MB.'};}}
      var fd=new FormData();
      var campos={tipo:t,localidad:loc().id,paquete:elegido,paqueteSugerido:s?s.plan.slug:'',persona:t==='negocio'?datos.persona:'',
        identificacion:t==='casa'?datos.identificacion:'',cedula:datos.cedula,nombre:datos.nombre,calle:datos.calle,numero:datos.numero,
        colonia:datos.colonia,cp:datos.cp,entreCalles:datos.entreCalles,referencias:datos.referencias,lat:datos.lat,lng:datos.lng,
        telefono:datos.telefono,email:datos.email,refNombre:datos.refNombre,refTelefono:datos.refTelefono,acepto:'si',
        sitio_web:form.sitio_web?form.sitio_web.value:'',cuestionario:JSON.stringify(resumen())};
      Object.keys(campos).forEach(function(k){if(campos[k]!=null&&campos[k]!=='')fd.append(k,campos[k]);});
      nombres.forEach(function(n,i){var f=listos[i];fd.append(n,f,(f.name||n+'.jpg'));});
      estado.textContent='Enviando tu solicitud…';
      return fetch(API,{method:'POST',body:fd}).then(function(r){return r.json().catch(function(){return {};}).then(function(j){
        if(!r.ok)throw {campo:j.campo,error:j.error||'No pudimos enviar tu solicitud. Inténtalo otra vez.'};
        return j;});});
    }).then(function(j){
      enviado=j;render();
    }).catch(function(err){
      boton.disabled=false;
      if(err&&err.error){if(err.campo&&body.querySelector('[data-err="'+err.campo+'"]'))marcarError(err.campo,err.error);else estado.textContent=err.error;return;}
      estado.textContent='No pudimos enviar tu solicitud. Revisa tu conexión e inténtalo otra vez, o escríbenos por WhatsApp al 656 764 6127.';
    });
  }

  function listo(){
    var j=enviado;
    swap('<div class="wiz-res"><p class="eyebrow">Solicitud recibida</p>'+
      '<h3 class="cf-titulo">Tu folio es '+esc(j.folio)+'</h3>'+
      '<p class="cf-texto">Una asesora de Sizatek revisa tus datos y te contacta para agendar tu instalación.</p>'+
      '<div class="wiz-sum"><span>'+esc(j.paquete)+'</span><span>'+esc(j.localidad)+' · instalación '+pesos(j.instalacion)+'</span></div>'+
      '<div class="wiz-links"><a class="btn btn-ghost" href="'+WA+'?text='+encodeURIComponent('Hola, envié mi solicitud de contrato en sizatek.com. Mi folio es '+j.folio+'.')+'">WhatsApp 656 764 6127</a><a class="btn btn-ghost" href="/paquetes/">Paquetes</a></div></div>');
  }

  back.addEventListener('click',function(){if(idx>0&&!enviado){idx--;render();}});
  render();
})();
