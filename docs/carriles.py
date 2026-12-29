"""Genera los diagramas de carriles del README. Uso: python3 docs/carriles.py"""
import pathlib
from html import escape
T,C,B,V,A='#16110D','#F5E8CE','#F86D1B','#3E5641','#C88A2E'
AQUI=pathlib.Path(__file__).parent
CARRIL,ALTO,IZQ,PASO,AN,AL=124,64,170,206,176,78

def dibuja(nombre,titulo,desc,carriles,cajas,flechas,cols):
    W=IZQ+cols*PASO+14; H=ALTO+len(carriles)*CARRIL+14
    o=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="{escape(desc)}" font-family="\'DM Sans\',\'Segoe UI\',Helvetica,Arial,sans-serif">',
       f'<defs><marker id="p" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="{T}"/></marker></defs>',
       f'<rect width="{W}" height="{H}" fill="#FFFBF2"/><text x="14" y="40" font-size="24" font-weight="700" fill="{T}">{escape(titulo)}</text>']
    for i,(n,sub) in enumerate(carriles):
        y=ALTO+i*CARRIL
        o.append(f'<rect x="14" y="{y}" width="{W-28}" height="{CARRIL}" fill="{C if i%2==0 else "#FFFBF2"}" stroke="{T}"/><rect x="14" y="{y}" width="136" height="{CARRIL}" fill="{T}"/>')
        o.append(f'<text x="26" y="{y+56}" font-size="17" font-weight="700" fill="{C}">{escape(n)}</text><text x="26" y="{y+78}" font-size="13" fill="{C}">{escape(sub)}</text>')
    pos={}
    for k,(c,l,t,s,col) in cajas.items():
        pos[k]=(IZQ+c*PASO,ALTO+l*CARRIL+(CARRIL-AL)/2)
    for f in flechas:
        a,b,txt=f[:3]; modo=f[3] if len(f)>3 else ''
        (ax,ay),(bx,by)=pos[a],pos[b]; 
        if abs(ay-by)<1:
            s=1 if bx>ax else -1; x1=ax+(AN if s>0 else 0); x2=bx+(0 if s>0 else AN); y=ay+AL/2; d=f'M{x1} {y}H{x2}'; tx,ty=(x1+x2)/2,y-8
        elif abs(ax-bx)<1:
            s=1 if by>ay else -1; x=ax+AN/2; d=f'M{x} {ay+(AL if s>0 else 0)}V{by+(0 if s>0 else AL)}'; tx,ty=x+8,(ay+by+AL)/2+4
        else:  # sale de lado y entra por arriba o por abajo
            s=1 if bx>ax else -1; x1=ax+(AN if s>0 else 0); y1=ay+AL/2; x2=bx+AN/2; y2=by+(0 if by>ay else AL); d=f'M{x1} {y1}H{x2}V{y2}'; tx,ty=x2+8,(y1+y2)/2+4
        o.append(f'<path d="{d}" fill="none" stroke="{T}" stroke-width="2" marker-end="url(#p)"{" stroke-dasharray=\"6 5\"" if modo=="-" else ""}/>')
        if txt: o.append(f'<text x="{tx}" y="{ty}" font-size="13" fill="{T}" stroke="#FFFBF2" stroke-width="5" paint-order="stroke">{escape(txt)}</text>')
    for k,(c,l,t,s,col) in cajas.items():
        x,y=pos[k]; tinta=T if col in(B,A,'#FFFFFF') else C
        o.append(f'<rect x="{x}" y="{y}" width="{AN}" height="{AL}" fill="{col}" stroke="{T}" stroke-width="1.5"/><text x="{x+12}" y="{y+26}" font-size="15" font-weight="700" fill="{tinta}">{escape(t)}</text>')
        for n,r in enumerate(s.split('|')): o.append(f'<text x="{x+12}" y="{y+46+n*17}" font-size="13" fill="{tinta}">{escape(r)}</text>')
    (AQUI/nombre).write_text('\n'.join(o)+'\n</svg>\n',encoding='utf-8')

N='#FFFFFF'
dibuja('arquitectura.svg','Arquitectura: quién usa el sitio y de qué depende',
 'Carriles de arquitectura: visitante, navegador, Hostinger, servicios externos y restaurante',
 [('Visitante','Celular o PC'),('Navegador','Lo que se ejecuta'),('Hostinger','Lo que se entrega'),('Externos','Dependencias'),('Restaurante','Quien atiende')],
 {'abre':(0,0,'Abre el dominio','Desde Google, redes|o un enlace',N),'ve':(1,0,'Recorre la página','Jardín, fotos y menú',N),'aparta':(3,0,'Aparta o cotiza','Personas, día y hora',N),'va':(4,0,'Pide cómo llegar','Mapa y ruta',N),
  'html':(1,1,'index.html','Página y menú',B),'fuego':(2,1,'CSS y fuego.js','Diseño y animación',B),'pag':(3,1,'pagina.js','Arma el mensaje',B),'mapa':(4,1,'Mapa insertado','Solo en el dominio',B),
  'dns':(0,2,'Dominio y SSL','DNS y candado https',V),'pub':(1,2,'public_html','Página, estilos,|fotos y video',V),
  'font':(2,3,'Google Fonts','Oswald y DM Sans',A),'wa':(3,3,'WhatsApp','Enlace wa.me',A),'gm':(4,3,'Google Maps','Mapa y ruta',A),
  'conf':(3,4,'Confirma la mesa','Responde por WhatsApp',T),'rec':(4,4,'Recibe en el jardín','Sábado y domingo',T)},
 [('abre','dns',''),('dns','pub',''),('pub','html','Entrega'),('html','ve','Muestra'),('html','fuego',''),('font','fuego','Letras'),('aparta','pag','Datos'),('pag','wa','Abre el chat'),('wa','conf','Mensaje'),('va','mapa',''),('mapa','gm','Consulta'),('conf','rec','')],5)
dibuja('publicacion.svg','Publicación: de un cambio en el código al sitio en línea',
 'Carriles de publicación: desarrollo, revisión, GitHub, Hostinger y sitio en línea',
 [('Desarrollo','Tu computadora'),('Revisión','Vector Inside'),('GitHub','EL-MAS-CARBON'),('Hostinger','hPanel, Git'),('En línea','El dominio')],
 {'rama':(0,0,'1. Crea una rama','git switch -c|menu/precios',N),'edita':(1,0,'2. Edita y prueba','En localhost:8080',N),'push':(2,0,'3. Sube la rama','git push',N),'corr':(3,0,'Corrige','En la misma rama',N),
  'rev':(3,1,'5. Revisa','Diseño, precios|y celular',B),'ok':(5,1,'8. Verifica','En computadora|y celular',B),
  'pr':(2,2,'4. Pull request','Hacia main',V),'main':(4,2,'6. Merge a main','main es producción',V),
  'desp':(4,3,'7. Despliega solo','Copia sitio/ a|public_html',A),
  'viva':(4,4,'Sitio actualizado','Sin pasos manuales',T)},
 [('rama','edita',''),('edita','push',''),('push','pr',''),('pr','rev',''),('rev','corr','Con cambios','-'),('rev','main','Aprobado'),('main','desp','Aviso automático'),('desp','viva',''),('viva','ok','')],6)
