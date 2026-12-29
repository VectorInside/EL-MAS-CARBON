// Animaciones con WebGL, sin librerías. Si el equipo no las soporta o pide menos movimiento, la página queda estática.
// ---------- Fuego: las escenas se queman y dejan ver la siguiente ----------
const RUIDO=`precision highp float;
uniform vec2 R;uniform float T,P;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
vec3 brasa(float x){return mix(mix(vec3(.30,.05,.01),vec3(.97,.43,.10),smoothstep(0.,.55,x)),vec3(1.,.86,.52),smoothstep(.55,1.,x));}
float chispas(vec2 p,float t){float s=0.;for(int i=0;i<3;i++){float f=float(i);vec2 q=p*(9.+f*6.);q.y-=t*(1.5+f*.8);q.x+=sin(q.y*.7+f*2.+t)*.35;vec2 c=floor(q),u=fract(q)-.5;float r=h(c+f*17.);vec2 o=(vec2(h(c+3.),h(c+7.))-.5)*.6;s+=step(.86,r)*smoothstep(.075,.0,length(u-o))*(.5+.5*sin(t*9.+r*60.));}return s;}
`;
const ESCENA=RUIDO+`uniform sampler2D A,B,V;uniform vec2 a,b,fa,fb,M;uniform float ka,kb,Mo,G;
// Vapor: el de la foto, separado del fondo, sube en dos fases que se relevan
vec3 vapor(vec2 q){
  float s=0.,h=smoothstep(0.,.2,q.y-mix(.612,.688,step(.52,q.x)));
  for(int i=0;i<2;i++){
    float f=fract(T*.085+float(i)*.5);
    vec2 d=vec2((fbm(vec2(q.x*7.+float(i)*5.,q.y*5.-T*.22))-.5)*(.02+.11*f)*h,(f*.17-.05)*h);
    float v=texture2D(V,q-d).r;
    s+=v*(1.-abs(2.*f-1.))*(.65+.7*fbm(vec2(q.x*16.,q.y*9.-T*.5)));
  }
  return vec3(1.,.79,.55)*s*1.25;
}
vec4 capa(sampler2D t,vec2 s,vec2 f,float k,vec2 uv,float z){
  if(k<.5)return vec4(0.);
  float ri=s.x/s.y,rp=R.x/R.y;vec2 e=rp>ri?vec2(1.,ri/rp):vec2(rp/ri,1.);
  e/=z;vec2 q=f*(1.-e)+uv*e+M*.012;
  vec3 x=texture2D(t,q).rgb;
  if(k>1.5)x+=vapor(q);
  float som=smoothstep(.75,0.,uv.y)*.72+smoothstep(.7,0.,uv.x)*.22*smoothstep(.9,.1,uv.y);
  return vec4(x*(1.-clamp(som,0.,.86))*mix(1.,.55,smoothstep(.86,1.,uv.y)),1.);
}
void main(){
  vec2 uv=gl_FragCoord.xy/R,p=vec2(uv.x*R.x/R.y,uv.y);vec4 c;
  if(Mo<.5){ // fuego: quema el jardín
    if(P<=0.){gl_FragColor=vec4(0.);return;}
    float campo=fbm(p*2.6+vec2(0.,-T*.02))*.62+fbm(p*9.+4.)*.16+length((uv-vec2(.62,-.05))*vec2(.62,.8))*.42;
    float x=campo-mix(.2,1.12,P),act=smoothstep(1.,.95,P);
    vec4 v=vec4(0.),w=capa(B,b,fb,kb,uv,1.1+.08*(1.-P));
    v=mix(v,vec4(vec3(.055,.038,.028)*(.6+fbm(p*26.)),1.),smoothstep(.17,.015,x));
    v.rgb+=brasa(.55)*smoothstep(.56,.72,fbm(p*22.+T*.12))*smoothstep(.12,0.,x)*.9;
    c=mix(w,v,smoothstep(-.003,.003,x));
    float vivo=.75+.45*n(p*14.+vec2(0.,-T*2.4)),borde=exp(-abs(x)*95.)*act,halo=exp(-abs(x)*16.)*act;
    vec3 g=brasa(clamp(borde*vivo,0.,1.))*borde*1.5+vec3(.97,.36,.07)*halo*.34*vivo+vec3(1.,.62,.22)*chispas(p,T)*(halo*1.6+act*.3);
    c.rgb+=g;c.a=clamp(max(c.a,max(g.r,max(g.g,g.b))),0.,1.);
    if(P>=1.)c=w;
  }else if(Mo<1.5){ // barrido fluido de izquierda a derecha
    float am=sin(P*3.14159),lin=mix(-.14,1.14,P)+am*((n(vec2(uv.y*2.6,T*.3))-.5)*.11+sin(uv.y*4.2+T*.8)*.02+(.25-pow(uv.y-.5,2.))*.22-.03);
    float x=uv.x-lin,ref=exp(-max(x,0.)*11.)*.045*am;
    vec4 v=capa(A,a,fa,ka,uv-vec2(P*.10+ref,0.),1.1+.24*P),w=capa(B,b,fb,kb,uv+vec2((1.-P)*.11,0.),1.1+.30*(1.-P));
    v.rgb*=mix(1.,mix(.42,1.,smoothstep(0.,.22,x)),am);
    w.rgb+=vec3(1.,.72,.4)*exp(-abs(x)*150.)*.22*am;
    c=mix(w,v,smoothstep(-.0015,.0015,x));
  }else c=mix(capa(A,a,fa,ka,uv,1.1),capa(B,b,fb,kb,uv,1.1+.06*(1.-P)),P);
  c.rgb+=vec3(1.,.62,.24)*chispas(p*.9,T*.55)*G;
  gl_FragColor=c;
}`;
const TELON=RUIDO+`uniform vec2 O;uniform float S;
void main(){
  vec2 uv=gl_FragCoord.xy/R,p=vec2(uv.x*R.x/R.y,uv.y),o=vec2(O.x*R.x/R.y,O.y);
  float m=length(vec2(R.x/R.y,1.));
  float x=length(p-o)/m*.95+fbm(p*3.4+S*9.)*.42+fbm(p*11.)*.12-mix(.0,1.62,P);
  float vivo=.7+.5*n(p*13.+vec2(0.,-T*3.));
  float borde=exp(-abs(x)*70.),halo=exp(-abs(x)*13.);
  float dentro=smoothstep(.004,-.004,x), tapa=mix(dentro,1.-dentro,S);
  float ceniza=mix(smoothstep(.16,0.,x)*step(0.,x),0.,S);
  vec3 c=vec3(.086,.067,.051)*(.75+.5*fbm(p*20.))*tapa;
  float veta=smoothstep(.55,.72,fbm(p*18.+T*.2))*smoothstep(.0,.0+.16,abs(x))*exp(-abs(x)*7.);
  c+=brasa(.5)*veta*tapa*1.2;
  float al=max(tapa,ceniza*.75);
  vec3 g=brasa(clamp(borde*vivo,0.,1.))*borde*1.5+vec3(.97,.36,.07)*halo*.5*vivo+vec3(1.,.62,.22)*chispas(p,T)*halo*2.;
  float vis=step(.001,P)*step(P,.999);
  if(vis<.5){gl_FragColor=(P<.5)==(S<.5)?vec4(0.):vec4(.086,.067,.051,1.);return;}
  c+=g;gl_FragColor=vec4(c,clamp(max(al,max(max(g.r,g.g),g.b)),0.,1.));
}`;
const horno=(cv,fs,transp)=>{
  const gl=cv.getContext('webgl',{alpha:!!transp,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});
  if(!gl) return null;
  const pr=gl.createProgram();
  for(const [k,s] of [[gl.VERTEX_SHADER,'attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}'],[gl.FRAGMENT_SHADER,fs]]){
    const o=gl.createShader(k); gl.shaderSource(o,s); gl.compileShader(o);
    if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){ console.warn(gl.getShaderInfoLog(o)); return null; }
    gl.attachShader(pr,o);
  }
  gl.linkProgram(pr); if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) return null;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr,0,'q'); gl.linkProgram(pr); gl.useProgram(pr); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const L={}, u=(k,...v)=>{ const l=k in L?L[k]:L[k]=gl.getUniformLocation(pr,k); gl['uniform'+v.length+'f'](l,...v); };
  const mide=()=>{ const d=Math.min(devicePixelRatio||1,innerWidth<761?1.25:1.5), w=Math.round(cv.clientWidth*d), h=Math.round(cv.clientHeight*d);
    if(w&&(cv.width!==w||cv.height!==h)){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)} u('R',cv.width,cv.height); };
  return {gl,u,mide,int:(k,v)=>gl.uniform1i(gl.getUniformLocation(pr,k),v),dibuja:()=>gl.drawArrays(gl.TRIANGLES,0,3)};
};
const raiz=document.documentElement, acota=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), suave=x=>x*x*(3-2*x);
const fuego=quieto?null:horno($('fuego'),ESCENA,true);
if(fuego){
  raiz.classList.add('cine');
  // Títulos: cada palabra sube desde su línea
  const mira=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){e.target.classList.add('visto');mira.unobserve(e.target)} }),{rootMargin:'0px 0px -12% 0px'});
  document.querySelectorAll('#jardin-s h2,#destacados h2,#lealtix h2,#fotos h2,#mesa .mesa-t h2,#llegar h2').forEach(h=>{
    const ws=h.textContent.trim().split(/\s+/); h.textContent='';
    ws.forEach((w,k)=>{ const o=document.createElement('span'), i=document.createElement('i'); o.className='w'; i.style.setProperty('--k',k); i.textContent=w; o.append(i); h.append(o,' '); });
    mira.observe(h);
  });
  // La imagen recortada no cuenta como visible: se observa su tarjeta
  document.querySelectorAll('#destacados a[href="#menu"] img').forEach((m,k)=>{
    m.classList.add('abre'); m.style.transitionDelay=(k%4)*90+'ms';
    new IntersectionObserver((e,o)=>{ if(e[0].isIntersecting){m.classList.add('visto');o.disconnect();setTimeout(()=>m.style.transitionDelay='',1700)} },{threshold:.15}).observe(m.parentElement);
  });
  // Escena principal: el jardín se quema, la costilla entra de lado y el café solo humea
  const {gl,u,int}=fuego, tarde=$('tarde'), actos=[...tarde.querySelectorAll('.acto')], jar=$('jardin-s');
  const movil=innerWidth<761;
  const capas=[{},{src:movil?'img/molcajete-brasa.jpg':'img/salsa.jpg',f:movil?[.52,.5]:[.5,.5]},{src:'img/costillas.jpg',f:movil?[.55,.5]:[.5,.5]},{src:'img/cafe-fondo.jpg',f:movil?[.36,.5]:[.5,.62],tipo:2},{src:'img/cafe-vapor.jpg'}];
  capas.forEach(k=>{ k.s=[1,1]; k.k=0; });
  int('A',0); int('B',1); int('V',2);
  let pedido=false;
  const carga=()=>{ if(pedido) return; pedido=true; document.querySelectorAll('#destacados img,.galeria img').forEach(m=>m.loading='eager'); capas.filter(k=>k.src).forEach(k=>{
    const m=new Image(); m.onload=()=>{ k.t=gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D,k.t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,m);
      for(const [p,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D,p,v);
      k.s=[m.naturalWidth,m.naturalHeight]; k.k=k.tipo||1; }; m.src=k.src; }); };
  // Recorrido en centésimas de pantalla: inicio y duración de cada cambio
  const ini=[0,92,185], dur=[48,56,36], antes=12, letras=[[32,100],[126,188],[206,1e9]];
  const pon=(q,k,un)=>{ const c=capas[k]; if(c.t){gl.activeTexture(gl['TEXTURE'+un]);gl.bindTexture(gl.TEXTURE_2D,c.t)}
    u(q,...c.s); u('f'+q,...(c.f||[.5,.5])); u('k'+q,c.k); };
  const pinta3=(z,t,mx,my)=>{ let i=0; while(i<2&&z>=ini[i+1]) i++;
    const x=acota((z-ini[i])/dur[i]);
    fuego.mide(); pon('a',i,0); pon('b',i+1,1); if(capas[4].t){gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,capas[4].t)}
    u('T',t%600); u('Mo',i); u('P',i?suave(x):x); u('G',i?.16*(1-acota((z-ini[2])/dur[2])):.16*acota((x-.8)*5)); u('M',mx,my); fuego.dibuja(); };
  const fijaJardin=()=>{ jar.style.top=Math.min(0,innerHeight-jar.offsetHeight)+'px'; };
  new ResizeObserver(fijaJardin).observe(jar); addEventListener('resize',fijaJardin); fijaJardin();
  $('fuego').addEventListener('webglcontextlost',e=>{ e.preventDefault(); raiz.classList.remove('cine'); });
  // Un solo ciclo para todo el movimiento
  const media=document.querySelector('.media'), tit=document.querySelector('.stage h1'), pata=$('pata'), tira=document.querySelector('.galeria');
  // Carrusel infinito: camina solo, se arrastra y nunca detiene el scroll
  [...tira.children].forEach(m=>{ const c=m.cloneNode(); c.alt=''; c.setAttribute('aria-hidden','true'); tira.append(c); });
  const ims=[...tira.children]; ims.forEach(m=>m.draggable=false);
  let z=0,g=null,gv=0,anda=true,arr=null,mx=0,my=0,tx=0,ty=0,ant=0,ys=scrollY,vel=0;
  tira.addEventListener('pointerdown',e=>{ if(e.button) return; arr={x:e.clientX,t:e.timeStamp}; gv=0; tira.setPointerCapture(e.pointerId); tira.classList.add('toma'); });
  tira.addEventListener('pointermove',e=>{ if(!arr) return; const d=arr.x-e.clientX, dt=Math.max(1,e.timeStamp-arr.t); g+=d; gv=gv*.6+d/dt*1000*.4; arr={x:e.clientX,t:e.timeStamp}; });
  for(const k of ['pointerup','pointercancel']) tira.addEventListener(k,e=>{ if(arr&&e.timeStamp-arr.t>90) gv=0; arr=null; tira.classList.remove('toma'); });
  document.querySelectorAll('[data-ir]').forEach(b=>b.onclick=()=>{ gv=+b.dataset.ir*Math.min(720,innerWidth*.8)*3.2; });
  $('g-pausa').onclick=()=>{ anda=!anda; $('g-pausa').textContent=anda?'Pausar':'Reproducir'; };
  addEventListener('pointermove',e=>{ tx=e.clientX/innerWidth-.5; ty=.5-e.clientY/innerHeight; },{passive:true});
  const cinta=document.querySelector('.lx-cinta svg');
  const ciclo=ms=>{
    requestAnimationFrame(ciclo);
    const dt=Math.min(.05,(ms-ant)/1000||.016); ant=ms;
    if($('principal').hidden||document.hidden||!raiz.classList.contains('cine')) return;
    const H=innerHeight, y=scrollY, e=1-Math.exp(-dt*8);
    vel+=((y-ys)/dt-vel)*.12; ys=y;
    if(y<H*1.2){ const k=acota(y/H); media.style.transform=`translateY(${k*22}%) scale(${1+k*.12})`; tit.style.transform=`translateY(${-k*70}px)`; tit.style.opacity=1-acota(k*1.5-.35); }
    const rp=pata.getBoundingClientRect();
    if(rp.top<H&&rp.bottom>0){ const k=suave(acota((H*.98-rp.top)/(H*.7))); pata.style.clipPath=`circle(${14+k*70}% at 50% 52%)`; }
    const rt=tarde.getBoundingClientRect();
    if(rt.top<H*2.5) carga();
    const m=acota((H*antes/100-rt.top)/H*100,0,999), viva=m>0&&rt.bottom>0;
    $('fuego').style.visibility=viva?'':'hidden';
    if(viva){
      z+=(m-z)*(1-Math.exp(-dt*11)); if(Math.abs(m-z)<.02) z=m;
      mx+=(tx-mx)*.06; my+=(ty-my)*.06; pinta3(z,ms/1000,mx,my);
    } else z=m;
    actos.forEach((a,k)=>{ a.classList.toggle('on',z>letras[k][0]&&z<letras[k][1]); a.classList.toggle('fue',z>=letras[k][1]); });
    const rf=tira.getBoundingClientRect();
    if(rf.top<H&&rf.bottom>0){
      const P=ims[ims.length/2].offsetLeft-ims[0].offsetLeft; if(g===null) g=-innerWidth*.05;
      if(!arr){ g+=(gv+(anda?42+vel*.22:0))*dt; gv*=Math.exp(-dt*3.2); }
      const q=((g%P)+P)%P; tira.style.transform=`translate3d(${-q}px,0,0) skewX(${acota(-(vel*.4+gv)/900,-3,3)}deg)`;
      ims.forEach(m=>{ const c=(m.offsetLeft-q+m.offsetWidth/2)/innerWidth; if(c>-.6&&c<1.6) m.style.objectPosition=`${acota(100-c*100,0,100)}% 50%`; });
    }
    const an=cinta?.getAnimations?.()[0]; if(an) an.playbackRate=1+Math.min(6,Math.abs(vel)/350);
  };
  requestAnimationFrame(ciclo);
  // Cambio entre página y menú: el carbón cubre y se abre desde donde se tocó
  const telon=$('telon'); let tl=null, ox=.5, oy=0, ocupado=false;
  addEventListener('pointerdown',e=>{ ox=e.clientX/innerWidth; oy=1-e.clientY/innerHeight; },{passive:true});
  cruza=cambio=>{
    if(ocupado){ cambio(); return; }
    telon.hidden=false; tl=tl||horno(telon.querySelector('canvas'),TELON,true);
    if(!tl){ telon.hidden=true; cambio(); return; }
    ocupado=true; let t0=0, fase=0; const D=[720,950];
    const paso=ms=>{
      t0=t0||ms; let k=acota((ms-t0)/D[fase]);
      tl.mide(); tl.u('T',ms/1000%600); tl.u('O',ox,oy); tl.u('S',fase); tl.u('P',fase?suave(k):k*k*(2-k)); tl.dibuja();
      if(k<1) return requestAnimationFrame(paso);
      if(!fase){ fase=1; telon.classList.add('lleno'); cambio(); t0=ms+420; setTimeout(()=>telon.classList.remove('lleno'),330); return requestAnimationFrame(paso); }
      telon.hidden=true; ocupado=false;
    };
    requestAnimationFrame(paso);
  };
}
