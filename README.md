# Phosphor · Loader

> **Un festival celebrado en la oscuridad**  
> 12–14 de marzo de 2027 · Tres noches en un lago seco

---

## Descripción

**Phosphor** es un festival inmersivo de arte, luz y sonido que se celebra durante tres noches en un lago seco. Este repositorio contiene la **pantalla de carga (loader)** oficial del sitio web del festival: una experiencia visual minimalista, oscura y elegante que prepara al visitante antes de entrar al universo completo de Phosphor.

El loader:

- Muestra un póster adaptativo según la relación de aspecto del dispositivo.
- Anima un icono SVG (círculo + línea) con trazo progresivo.
- Detecta renderizadores por software (SwiftShader, llvmpipe…) y ofrece un botón manual de entrada cuando es necesario.
- Carga el sitio principal de forma asíncrona mediante `fetch` + `iframe` con `srcdoc`.
- Gestiona la sincronización entre la iluminación del póster y la señal de “listo” enviada por el sitio principal.
- Ofrece mensajes de estado en español para conexiones lentas o errores de red.

---

## Autor

**Ivan Requena Puig**

Diseñador y desarrollador front-end centrado en experiencias visuales inmersivas, tipografía experimental y micro-interacciones de alto rendimiento.

---

## Stack tecnológico

| Tecnología              | Uso                                      |
|-------------------------|------------------------------------------|
| **HTML5**               | Estructura semántica y accesible         |
| **CSS3** (custom props) | Diseño fluido, animaciones y temas       |
| **JavaScript (ES2020+)**| Lógica del loader, detección WebGL, fetch|
| **WebGL / Canvas**      | Detección de renderizado por software    |
| **Responsive images**   | `<picture>` + `srcset` según aspect ratio|
| **Google Fonts**        | Hanken Grotesk + Martian Mono            |
| **CloudFront**          | CDN de assets e iframe del sitio principal|

No se utilizan frameworks ni librerías externas. Todo el código es vanilla y optimizado para un arranque instantáneo.

---

## Funcionalidades

### 1. Pantalla de carga cinematográfica
- Fondo oscuro (`#030506`) con tipografía monoespaciada de alto contraste.
- Color de acento fosforescente (`#8fffd0`) con glow.
- Animación de trazo SVG (círculo + línea vertical) que “dibuja” el icono.
- Barra de espera animada (“Esperando la oscuridad”).

### 2. Póster adaptativo
Se sirven distintas versiones del póster según la relación de aspecto del viewport:

| Condición                    | Versión del póster |
|-----------------------------|--------------------|
| `min-aspect-ratio: 3/2`     | Landscape          |
| `max-aspect-ratio: 31/50`   | Portrait estrecho  |
| `max-aspect-ratio: 9/10`    | Portrait           |
| Fallback                    | Versión general    |

### 3. Detección de renderizado por software
Si el navegador utiliza un renderizador por software (común en entornos virtualizados o algunos Chromium headless), se muestra el botón **“Entrar a Phosphor”** para que el usuario inicie la carga manualmente. Esto evita bloqueos y mejora la experiencia en esos entornos.

### 4. Carga asíncrona del sitio principal
- Hasta 3 reintentos con backoff progresivo.
- Inserción del HTML mediante `iframe` + `srcdoc`.
- Comunicación bidireccional mediante `postMessage` (el sitio principal envía `{ phosphor: 'ready' }`).
- Mensajes de estado en español:
  - Conexión lenta → *“Todavía está en camino. En una conexión lenta esto puede tardar un minuto.”*
  - Error → *“Phosphor no pudo cargarse (…). Por favor, recarga la página.”*

### 5. Accesibilidad y rendimiento
- `prefers-reduced-motion` respetado.
- `fetchpriority="high"` en el póster principal.
- Fuentes preconectadas.
- Sin scroll, sin overscroll, experiencia de pantalla completa.

### 6. Soporte multi-dispositivo
Media queries para móviles, tablets y monitores ultrawide. El layout se reacomoda verticalmente en pantallas altas y estrechas.

---

## Estructura del proyecto

```
phosphor-loader/
├── index.html          # Página principal (textos en español)
├── css/
│   └── styles.css      # Todos los estilos y animaciones
├── js/
│   └── loader.js       # Lógica del loader
├── assets/             # (reservado para capturas / assets locales)
└── README.md           # Este archivo
```

---

## Cómo usar

1. Abre `index.html` en un navegador moderno (Chrome, Firefox, Safari, Edge).
2. El loader se iluminará automáticamente.
3. Cuando el sitio principal esté listo, la pantalla de carga se desvanecerá y aparecerá el festival.
4. En entornos con renderizado por software verás el botón **“Entrar a Phosphor”**.

> **Nota:** El sitio principal se carga desde un CDN de CloudFront. Se necesita conexión a internet.

---

## Textos traducidos

| Original (EN)                  | Español                              |
|--------------------------------|--------------------------------------|
| A festival held in the dark    | Un festival celebrado en la oscuridad|
| 12–14 March 2027               | 12–14 de marzo de 2027               |
| Three nights on a dry lake     | Tres noches en un lago seco          |
| Waiting for dark               | Esperando la oscuridad               |
| Enter Phosphor                 | Entrar a Phosphor                    |
| Five works · One light · 1,200 people | Cinco obras · Una luz · 1.200 personas |
| Still on its way…              | Todavía está en camino…              |
| Phosphor could not load…       | Phosphor no pudo cargarse…           |

---

## Capturas de pantalla

> Las siguientes capturas ilustran los estados principales del loader.  
> (Puedes añadir tus propias capturas en la carpeta `assets/`.)

| Estado                        | Descripción                                      |
|-------------------------------|--------------------------------------------------|
| **Arranque**                  | Fondo negro, icono SVG animándose, tipografía    |
| **Póster iluminado**          | Transición suave del póster + glow fosforescente |
| **Esperando**                 | Barra de progreso animada + mensaje de espera    |
| **Botón manual**              | Visible solo en renderizadores soft              |
| **Transición de salida**      | Fade-out del loader → entrada del sitio principal|

---

## Personalización rápida

### Cambiar la URL del sitio principal
En `js/loader.js`:

```js
const SITE = 'https://tu-dominio.com/ruta-al-sitio.html';
```

### Cambiar colores
En `css/styles.css` (variables CSS):

```css
:root {
  --bg: #030506;   /* fondo */
  --ink: #e8fff5;  /* texto principal */
  --ph: #8fffd0;   /* acento fosforescente */
}
```

### Añadir más idiomas
Los textos están centralizados en `index.html` y en los mensajes de `js/loader.js`. Puedes internacionalizar fácilmente.

---

## Licencia

Código desarrollado por **Ivan Requena Puig** para el festival Phosphor.  
Uso permitido con atribución.

---

## Contacto

Ivan Requena Puig  
Diseño & Front-end

---

*Phosphor — Un festival celebrado en la oscuridad.*  
*12–14 de marzo de 2027*
