# El Más Carbón: sitio web

Sitio del restaurante El Más Carbón, tacos de asada en Acolman, Estado de México. Lo desarrolla y mantiene **Vector Inside**.

**Sitio en línea:** <https://elmascarbonacolman.com/>

El sitio presenta el jardín, muestra el menú con precios y arma por WhatsApp el mensaje para apartar mesa o cotizar un evento.

> **`main` es producción.** Todo lo que llega a `main` aparece en el dominio en poco tiempo. Trabaja siempre en una rama.

## Contenido

1. [Empieza en 3 minutos](#1-empieza-en-3-minutos)
2. [Arquitectura](#2-arquitectura)
3. [Usuarios y responsables](#3-usuarios-y-responsables)
4. [Dependencias](#4-dependencias)
5. [Archivos](#5-archivos)
6. [Cambios frecuentes](#6-cambios-frecuentes)
7. [Flujo de trabajo y publicación](#7-flujo-de-trabajo-y-publicación)
8. [Conectar Hostinger por primera vez](#8-conectar-hostinger-por-primera-vez)
9. [Regresar a una versión anterior](#9-regresar-a-una-versión-anterior)
10. [Si algo falla](#10-si-algo-falla)
11. [Antes del lanzamiento](#11-antes-del-lanzamiento)
12. [Reglas de marca](#12-reglas-de-marca)

## 1. Empieza en 3 minutos

Necesitas Git y Python 3. No hay paquetes que instalar ni paso de compilación.

```bash
git clone https://github.com/VectorInside/EL-MAS-CARBON.git
cd EL-MAS-CARBON
python3 -m http.server 8080 --directory sitio
```

Abre <http://localhost:8080>. El menú está en <http://localhost:8080/#menu>.

En Windows, si `python3` no existe, usa `py`. No abras `index.html` con doble clic: el navegador bloquea las fotos de la animación y el fuego no aparece.

## 2. Arquitectura

Es un sitio estático: HTML, CSS y JavaScript sin librerías. No tiene servidor propio, base de datos, usuarios registrados ni contraseñas.

![Diagrama de carriles de la arquitectura](docs/arquitectura.svg)

Cómo leerlo:

- **Página y menú viven en el mismo `index.html`.** `pagina.js` muestra uno u otro según la dirección (`#menu`, `#fotos`, `#llegar`).
- **La reservación no se guarda en el sitio.** Los datos se escriben en el navegador, forman un mensaje y se envían solo si el visitante lo manda por WhatsApp.
- **El fuego es opcional.** Si el equipo no soporta WebGL o la persona pidió reducir el movimiento, la página se ve completa y estática.

## 3. Usuarios y responsables

| Quién | Qué hace | Dónde |
|---|---|---|
| Visitante | Ve el menú, aparta mesa, cotiza un evento o pide la ruta | El dominio, casi siempre en celular |
| Restaurante | Recibe los mensajes y confirma la mesa | WhatsApp 55 1298 6237 |
| Dirección del restaurante | Aprueba precios, fotos y textos | Con Vector Inside |
| Equipo de desarrollo | Hace cambios en ramas y abre pull requests | Este repositorio |
| Responsable en Vector Inside | Revisa, aprueba y administra Hostinger | GitHub y hPanel |

## 4. Dependencias

| Servicio | Para qué | Si falla |
|---|---|---|
| Hostinger | Alojamiento, dominio y SSL | El sitio no abre |
| GitHub | Código y aviso de publicación | El sitio sigue en línea, pero no se actualiza |
| Google Fonts | Letras Oswald y DM Sans | Se usa una letra del sistema |
| WhatsApp (`wa.me`) | Reservación y cotización | No se abre el chat; queda el teléfono visible |
| Google Maps | Mapa insertado y ruta | No carga el mapa; queda la dirección escrita |

Ninguno usa claves en el código. **Este repositorio es público: no subas contraseñas, contratos ni datos de clientes.**

## 5. Archivos

```text
EL-MAS-CARBON/
├── README.md              Esta guía
├── docs/
│   ├── arquitectura.svg   Diagrama de la sección 2
│   ├── publicacion.svg    Diagrama de la sección 7
│   └── carriles.py        Genera los dos diagramas
└── sitio/                 LO ÚNICO QUE SE PUBLICA
    ├── index.html         Textos, precios, página y menú
    ├── 404.html           Página no encontrada
    ├── .htaccess          Caché, encabezados y página 404
    ├── css/estilos.css    Diseño y versión de celular
    ├── js/pagina.js       Navegación, reservación, portada, mapa y Lealtix
    ├── js/fuego.js        Animaciones: fuego, onda, vapor y carrusel
    ├── js/inicio.js       Arranque
    ├── img/               Fotos, ilustraciones y logotipo
    └── video/             Portada: portada.mp4 y portada-cel.mp4 (celular)
```

Los scripts comparten constantes y cargan en este orden: `pagina.js`, `fuego.js`, `inicio.js`. No lo cambies.

## 6. Cambios frecuentes

**Un precio.** Está en `sitio/index.html`. Busca el platillo; cada renglón del menú es así:

```html
<div class="m-row"><span>Arrachera</span><b>$40</b></div>
```

Tacos, molcajete, parrillada y kilo de carne también aparecen en la sección "Del carbón a tu mesa". Cambia el precio en los dos lugares.

**Una foto.** Súbela a `sitio/img/` en JPG, de preferencia con menos de 300 KB, y **con un nombre nuevo**. Los navegadores guardan las fotos 7 días: con el mismo nombre, muchos visitantes seguirían viendo la anterior. Después actualiza la ruta y el texto `alt` en `index.html`. Si la foto sale en la animación, revisa también `fuego.js`.

**El horario.** Busca `10 a.m.` y `openingHours` en `index.html`, y la validación de día y hora en la función `pinta` de `pagina.js`.

**El WhatsApp.** Busca `525512986237` en `index.html` y `pagina.js`, y también el número escrito con espacios.

**La dirección o el mapa.** Busca `19.6358218` y `5 de Febrero` en `index.html`.

**La paleta de Lealtix.** Hoy la sección rota 8 paletas para que el cliente elija. Al decidir, deja esa paleta en el `style` de `<section id="lealtix">`, borra el bloque `#lx-sel` y el código marcado como Lealtix en `pagina.js`.

**Un diagrama.** Edita `docs/carriles.py` y corre `python3 docs/carriles.py`.

## 7. Flujo de trabajo y publicación

![Diagrama de carriles de la publicación](docs/publicacion.svg)

```bash
git switch main
git pull
git switch -c menu/precios-enero     # 1. Rama nueva

# 2. Edita y prueba en http://localhost:8080

git add sitio
git commit -m "Actualiza precios del menú"
git push -u origin menu/precios-enero   # 3. Sube la rama
```

4. En GitHub abre un pull request hacia `main`.
5. Otra persona lo revisa.
6. Al aprobarlo, haz merge.
7. Hostinger recibe el aviso y publica `sitio/`.
8. Abre el dominio y verifica el cambio.

Revisa siempre antes de aprobar:

- [ ] Se ve bien en computadora y en un celular real
- [ ] Los precios coinciden entre la página y el menú
- [ ] "Apartar mesa" y "Cotizar evento" arman bien el mensaje
- [ ] No hay errores en la consola del navegador
- [ ] No se subieron archivos privados

**Protege `main`.** En GitHub: Settings → Rules → Rulesets, crea una regla para `main` que pida pull request y una aprobación.

## 8. Conectar Hostinger por primera vez

**Ya está conectado** desde el 29 de diciembre de 2026. Esta sección sirve para repetirlo si se cambia de cuenta o de dominio. Lo hace quien administre Hostinger y tenga permiso de administración en la organización `VectorInside` de GitHub.

**Antes de empezar**

- El dominio está comprado y agregado como sitio en Hostinger.
- El sitio es de tipo PHP/HTML. El creador de sitios con IA de Hostinger no admite Git.
- **Respalda `public_html`.** Al publicar, Hostinger borra de esa carpeta lo que no esté en el repositorio. Si ahí hay otro sitio, detente y avisa.

**Pasos**

1. En hPanel entra a **Websites**, elige el dominio y abre su panel.
2. Ve a **Advanced → Git**.
3. Pulsa **Connect with GitHub** y autoriza la aplicación de Hostinger. Dale acceso **solo** a `VectorInside/EL-MAS-CARBON`.
4. Selecciona el repositorio y usa estos valores:

   | Campo | Valor |
   |---|---|
   | Branch | `main` |
   | Source directory | `sitio` |
   | Root / Deploy directory | `public_html` |

5. Pulsa **Deploy** y espera a que aparezca como completado.
6. Confirma que **Auto-deployment** esté activo.
7. Comprueba que el SSL esté instalado y activa la opción de forzar HTTPS.
8. Haz la prueba final: un cambio pequeño por pull request. Debe verse en el dominio sin tocar Hostinger.

**Si el dominio se compró en otro proveedor**, apunta ahí los nameservers a los que indique hPanel. El cambio puede tardar hasta 24 o 48 horas. Si el dominio ya tiene correo, copia primero sus registros MX.

No hace falta GitHub Actions, FTP ni guardar contraseñas. Guía oficial: [Deploy a website from GitHub in Hostinger](https://www.hostinger.com/support/1583302-how-to-deploy-a-git-repository-in-hostinger/).

## 9. Regresar a una versión anterior

Deshaz el cambio con otro commit. No borres historial ni uses `push --force`.

```bash
git switch main && git pull
git log --oneline                    # Busca el commit con el problema
git switch -c corrige/regresa-version
git revert CLAVE_DEL_COMMIT          # Si es un merge: git revert -m 1 CLAVE
git push -u origin corrige/regresa-version
```

Abre el pull request y haz merge. Hostinger publica la versión corregida.

## 10. Si algo falla

| Qué pasa | Qué revisar |
|---|---|
| El cambio no aparece | En hPanel, Git → **All deployments**: ¿está el último commit? Si no, pulsa **Redeploy**. Si sí está, vacía la caché de Hostinger y recarga con Ctrl+Shift+R |
| Sale un error 403 o una lista de carpetas | **Source directory** debe ser `sitio`, no la raíz |
| Una foto sigue siendo la anterior | Súbela con un nombre nuevo |
| Una foto no aparece solo en el dominio | Hostinger distingue mayúsculas: `Taco.jpg` no es `taco.jpg` |
| No se ve el fuego | Revisa que no esté activo "reducir movimiento" y que abras por `http://`, no el archivo |
| El repositorio no sale en Hostinger | En GitHub, revisa los repositorios permitidos a la aplicación de Hostinger |

## 11. Antes del lanzamiento

- [ ] Dirección del restaurante aprueba textos, precios y fotos
- [ ] Elegir la paleta de Lealtix y quitar el selector
- [ ] Completar precios de tragos y postres
- [ ] Sustituir las fotos ilustrativas por las de la sesión
- [ ] Enlazar las redes del restaurante al pie de `index.html` cuando Vector Inside las cree
- [ ] Probar la fluidez en celulares de gama media
- [ ] **Quitar `<meta name="robots" content="noindex">` de `index.html`.** Mientras exista, Google no muestra el sitio

## 12. Reglas de marca

| Color | Código | Uso |
|---|---|---|
| Tierra | `#16110D` | Fondos y texto |
| Crema | `#F5E8CE` | Fondos claros y texto sobre oscuro |
| Brasa | `#F86D1B` | Botones y acentos |
| Verde | `#3E5641` | El jardín |
| Ámbar | `#C88A2E` | Detalles |

- Letras: Oswald para títulos y precios, DM Sans para texto.
- Se habla de tú, como un anfitrión.
- No se usa: "local", "sucursal", "exprés", azul frío ni rojo de comida rápida.
- No se escribe texto pequeño en Brasa o Ámbar sobre fondo claro.

---

© Vector Inside. El código, las fotografías y la marca El Más Carbón no pueden reutilizarse sin autorización.
