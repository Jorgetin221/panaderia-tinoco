# panaderia-tinoco

Sitio web de Panadería Tinoco, pan artesanal en Ario de Rosales, Michoacán, desde 2001.

Publicado con GitHub Pages: https://jorgetin221.github.io/panaderia-tinoco/

## Estructura (basada en HTML5 Boilerplate 9)

```
index.html          Página principal (historia, pan, Rosca de Reyes, favoritos, horario, preguntas)
404.html            Página de error para GitHub Pages
css/style.css       Base de HTML5 Boilerplate + estilos propios ("Author's custom styles")
js/app.js           Animaciones al hacer scroll (cielo que cambia con el día, reparto, rosca), menú móvil, aviso abierto/cerrado, visor de fotos
js/vendor/          GSAP 3 y ScrollTrigger
fonts/              Young Serif, Figtree y Caveat (autoalojadas)
img/                Logotipo y fotos (WebP) tomadas de la página de Facebook de la panadería
favicon.ico, icon.png, icon-512.png, apple-touch-icon.png, site.webmanifest
robots.txt, sitemap.xml, llms.txt, humans.txt
```

## Cambiar horario o precios

El horario y los precios aparecen en `index.html` (secciones visibles y JSON-LD), en `llms.txt` y en `js/app.js` (función `turnosDe`). Actualiza los cuatro lugares para que buscadores y asistentes de IA reciban la misma información.
