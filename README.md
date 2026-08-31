# W.G. Ingeniería Civil

Sitio web de la empresa. Estático, sin build ni dependencias — HTML/CSS/JS servidos tal cual.

## Estructura

```
index.html   página completa (anclas: #nosotros, #servicios, #portafolio, #valores, #contacto)
css/         base.css (estructura y comportamiento) + diseno-a.css (colores y tipografía)
js/main.js   menú móvil, filtros de portafolio, lightbox, contadores y formulario
assets/img/  logo, favicon y 35 fotos de proyectos (tarjeta + versión grande para el lightbox)
```

## Ver en local

```bash
python -m http.server 5173
```

Luego abrir <http://localhost:5173>.

## Despliegue

Conectado a Vercel: cada push a la rama principal despliega automáticamente.
