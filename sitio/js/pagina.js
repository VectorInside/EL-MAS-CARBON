// Navegación entre página y menú, reservación por WhatsApp, video de portada, mapa y sección Lealtix.
// Se carga primero: fuego.js e inicio.js usan sus constantes.
const $=i=>document.getElementById(i), vistas=[$('principal'),$('menu')];
const ver=()=>{
  const h=location.hash.slice(1)||'inicio', el=$(h)||$('inicio'), v=vistas.find(x=>x.contains(el))||vistas[0], cambia=v.hidden;
  vistas.forEach(x=>x.hidden=x!==v);
  document.title=v.id==='menu'?'Menú de El Más Carbón':'El Más Carbón, tacos de asada en Acolman';
  if(v.id==='principal'&&cambia) dispatchEvent(new Event('resize'));
  if(h==='menu'||h==='inicio') scrollTo({top:0,behavior:'instant'});
  else if(cambia) el.scrollIntoView({behavior:'instant'});
};
let cruza=null;
addEventListener('hashchange',()=>{
  const el=$(location.hash.slice(1)||'inicio'), v=vistas.find(x=>x.contains(el))||vistas[0];
  if(cruza&&v.hidden) cruza(ver); else ver();
});
let personas=6, evento=false;
const pinta=()=>{
  $('apartar-t').textContent=evento?'Cotiza tu evento':'Aparta tu mesa';
  $('festejo').parentElement.hidden=evento;
  $('personas').textContent=personas;
  let cuando='',aviso='';
  const d=$('dia').value?new Date($('dia').value+'T12:00:00'):null;
  if(d&&!isNaN(d)){
    cuando+=' el '+d.toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long'}).replace(',','');
    if(d.getDay()%6) aviso='Abrimos sábado y domingo. Elige uno de esos días.';
  }
  if($('hora').value){
    const [h,m]=$('hora').value.split(':').map(Number);
    cuando+=(h%12===1?' a la ':' a las ')+(h%12||12)+':'+String(m).padStart(2,'0')+(h<12?' a.m.':' p.m.');
    if(!aviso&&(h<10||h>=19)) aviso='Te recibimos de 10 a.m. a 7 p.m.';
  }
  const base='¡Hola! Quiero '+(evento?'cotizar un evento':'apartar mesa')+' en El Más Carbón para '+(personas===1?'1 persona':personas+' personas')+cuando, n=$('nombre').value.trim();
  const t=base+(base.endsWith('.')?'':'.')+($('festejo').checked?(evento?'':' Es un festejo.'):'')+(n?' Soy '+n+'.':'');
  $('mensaje').textContent=t; $('aviso').textContent=aviso; $('aviso').hidden=!aviso;
  $('liga').href='https://wa.me/525512986237?text='+encodeURIComponent(t);
};
const dlg=$('apartar');
document.querySelectorAll('[data-apartar]').forEach(b=>b.onclick=()=>{
  const ev=b.dataset.apartar==='evento';
  if(ev!==evento){ evento=ev; personas=ev?20:6; $('festejo').checked=ev; }
  
  pinta(); dlg.showModal();
});
$('cerrar').onclick=()=>dlg.close();
dlg.onclick=e=>{ if(e.target===dlg) dlg.close(); };
$('menos').onclick=()=>{personas=Math.max(1,personas-1);pinta()};
$('mas').onclick=()=>{personas=Math.min(60,personas+1);pinta()};
$('reserva').oninput=pinta; $('reserva').onsubmit=e=>e.preventDefault();
const peli=$('pelicula'), quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
let entrada=!quieto&&/^(#inicio)?$/.test(location.hash);
const corre=()=>{ if(!quieto&&!entrada&&!$('principal').hidden) peli.play().catch(()=>{}); };
if(entrada){
  $('stage').classList.add('play');
  setTimeout(()=>{entrada=false;corre()},2700);
  setTimeout(()=>$('stage').classList.remove('play'),4800);
}else corre();
addEventListener('hashchange',corre);
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) corre(); });
// Mapa interactivo: solo en el dominio propio, la vista previa no lo permite
if(/^https?:$/.test(location.protocol)&&!/claude|anthropic/.test(location.hostname)){
  const f=document.createElement('iframe');
  f.title='Mapa de El Más Carbón'; f.loading='lazy'; f.referrerPolicy='no-referrer-when-downgrade';
  f.src='https://www.google.com/maps?q='+$('mapa').dataset.punto+'&z=17&hl=es-419&output=embed';
  $('mapa').replaceChildren(f);
}
// Lealtix: las 8 colorimetrías. Al elegir una, se fija su paleta en la sección y se borra #lx-sel
const lx=$('lealtix'), lxB=[...document.querySelectorAll('[data-lx]')];
let lxI=5, lxT=0;
const lxPon=i=>{
  lxI=i; lx.style.cssText=lxB[i].style.cssText;
  lxB.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  $('lx-nom').textContent=lxB[i].title;
};
const lxCorre=si=>{
  clearInterval(lxT); lxT=si?setInterval(()=>lxPon((lxI+1)%8),3200):0;
  lx.classList.toggle('quieta',!si); $('lx-pausa').textContent=si?'Pausar':'Reproducir';
};
lxB.forEach((b,i)=>b.onclick=()=>{lxCorre(false);lxPon(i)});
$('lx-pausa').onclick=()=>lxCorre(!lxT);
lxPon(5); lxCorre(!quieto);
