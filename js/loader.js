/**
 * Phosphor Loader
 * Autor: Ivan Requena Puig
 *
 * Gestiona la pantalla de carga, detección de renderizado por software,
 * carga del sitio principal mediante iframe y transición de entrada.
 */

// URL del sitio principal (embebido vía iframe)
const SITE = 'https://d2ol7oe51mr4n9.cloudfront.net/user_3J67H3vgQ355aUFRZ9ODVdI77wt/16205c63-a84d-4098-8db3-8d28df247a48.html';

const D = document;
const $ = (id) => D.getElementById(id);
const de = D.documentElement;

// Detectar si se está ejecutando dentro de un iframe
try {
  if (top !== window) de.classList.add('framed');
} catch (e) {
  de.classList.add('framed');
}

const L = $('loader');
const P = $('poster');
const btn = L.querySelector('.lgo');
const msg = L.querySelector('.lmsg');

let f;          // referencia al iframe
let ok = 0;     // el sitio principal ha señalado que está listo
let lit = 0;    // momento en que se iluminó el póster
let gone = 0;   // el loader ya se ha ocultado
let due = 0;    // la transición de salida está programada
let want = 0;   // el usuario ha pulsado "Entrar"

/**
 * Detecta si el navegador está usando un renderizador por software
 * (SwiftShader, llvmpipe, etc.). En ese caso se fuerza el botón manual.
 */
const SOFT = (() => {
  try {
    const c = () => D.createElement('canvas');
    const g = c().getContext('webgl2') || c().getContext('webgl');
    if (!g) return 1;

    const d = g.getExtension('WEBGL_debug_renderer_info');
    const r = d ? String(g.getParameter(d.UNMASKED_RENDERER_WEBGL)) : '';
    const x = g.getExtension('WEBGL_lose_context');
    if (x) x.loseContext();

    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(r) ? 1 : 0;
  } catch (e) {
    return 1;
  }
})();

/** Oculta el loader y enfoca el iframe */
const reveal = () => {
  if (gone) return;
  gone = 1;
  L.classList.add('done');
  if (f) f.focus();
  setTimeout(() => L.remove(), 1300);
};

/**
 * Decide si es el momento de revelar el sitio.
 * En dispositivos con renderizado por software espera a que el usuario pulse el botón.
 */
const go = () => {
  if (!lit || gone || due || location.hash === '#cover') return;
  if (SOFT && !want) {
    btn.hidden = false;
    return;
  }
  if (!ok) return;
  due = 1;
  setTimeout(reveal, Math.max(0, lit + 1700 - performance.now()));
};

/** Ilumina el póster de fondo */
const up = () => {
  if (lit) return;
  L.classList.add('lit');
  lit = performance.now();
  go();
};

// Arranque de la iluminación del póster
if (P.complete && P.naturalWidth) {
  up();
} else {
  P.onload = P.onerror = up;
  setTimeout(up, 4000); // fallback
}

// Botón manual de entrada (usado principalmente en renderizadores soft)
btn.onclick = () => {
  want = 1;
  btn.hidden = true;
  start();
  go();
};

// Escucha el mensaje "ready" enviado por el sitio principal
onmessage = (e) => {
  if (!ok && f && e.source === f.contentWindow && e.data && e.data.phosphor === 'ready') {
    ok = 1;
    go();
  }
};

// Mantener el foco en el iframe al interactuar
onpointerdown = () => {
  if (f) f.focus();
};

// Esperar a que el documento esté completamente cargado
const loaded = new Promise((resolve) => {
  if (D.readyState === 'complete') {
    resolve();
  } else {
    addEventListener('load', () => setTimeout(resolve, 120), { once: true });
  }
});

/**
 * Descarga el HTML del sitio principal e inserta el iframe.
 * Reintenta hasta 3 veces en caso de error de red.
 */
const start = async () => {
  if (start.on) return;
  start.on = 1;

  try {
    let r;
    for (let i = 0; i < 3; i++) {
      try {
        r = await fetch(SITE);
        if (r.ok) break;
      } catch (e) {
        if (i === 2) throw e;
      }
      await new Promise((z) => setTimeout(z, 800 * (i + 1)));
    }

    if (!r.ok) throw new Error('HTTP ' + r.status);

    const page = await r.text();
    await loaded;

    f = D.createElement('iframe');
    Object.assign(f, {
      id: 'site',
      name: 'phosphor-cover',
      title: 'Phosphor',
      allow: 'autoplay; fullscreen',
      srcdoc: page,
    });
    D.body.insertBefore(f, L);

    // Mensaje de paciencia si tarda demasiado
    setTimeout(() => {
      if (!ok) {
        msg.textContent =
          'Todavía está en camino. En una conexión lenta esto puede tardar un minuto.';
      }
    }, 20000);
  } catch (e) {
    msg.textContent =
      'Phosphor no pudo cargarse (' + e.message + '). Por favor, recarga la página.';
  }
};

// Arrancar automáticamente si no es un renderizador por software
if (!SOFT) start();
