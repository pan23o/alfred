const isla = document.getElementById('isla'), dentro = isla.firstElementChild;
const texto = document.getElementById('isla-texto'), nota = document.getElementById('nota');
const voz = new Audio();
let turno = 0, elegido = null;

function mostrar(modo, frase) {
  document.body.dataset.modo = isla.dataset.modo = modo;
  texto.textContent = frase;
  isla.style.width = dentro.offsetWidth + 'px';
  isla.style.height = dentro.offsetHeight + 'px';
}

function reposo() {
  elegido?.setAttribute('aria-pressed', 'false');
  elegido = null;
  mostrar('reposo', 'Alfred');
}

const espera = ms => new Promise(listo => setTimeout(listo, ms));

async function pedir(boton) {
  const mio = ++turno;
  voz.pause();
  elegido?.setAttribute('aria-pressed', 'false');
  elegido = boton;
  boton.setAttribute('aria-pressed', 'true');
  voz.src = `voz/${boton.dataset.voz}.mp3`;
  mostrar('escucha', 'Le escucho');
  await espera(700);
  if (mio !== turno) return;
  mostrar(boton.dataset.modo, boton.dataset.dice);
  // Sin sonido permitido, la respuesta se queda el tiempo de leerla.
  const fin = new Promise(listo => { voz.onended = listo; voz.onerror = () => espera(3500).then(listo); });
  await voz.play().then(() => fin, () => espera(3500));
  await espera(900);
  if (mio === turno) reposo();
}

document.getElementById('frases').addEventListener('click', evento => {
  const boton = evento.target.closest('button');
  if (boton) pedir(boton);
});

document.querySelectorAll('.boton').forEach(enlace => enlace.addEventListener('click', async () => {
  const mio = ++turno;
  voz.pause();
  mostrar('habla', 'Enseguida, señor. Los pasos para instalarlo están más abajo.');
  await espera(5000);
  if (mio === turno) reposo();
}));

const agente = navigator.userAgent;
if (/Android/.test(agente)) document.documentElement.classList.add('android');
else if (/iPhone|iPad/.test(agente)) nota.textContent = 'Alfred todavía no existe para iPhone. Puede descargarlo en un PC con Windows o en un Android.';

// Al llegar, atiende un momento: así se entiende para qué es la isla.
document.body.dataset.modo = 'reposo';
document.fonts.ready.then(async () => {
  reposo();
  const mio = ++turno;
  await espera(500);
  if (mio !== turno) return;
  mostrar('escucha', '¿Sí, señor?');
  await espera(2400);
  if (mio === turno) reposo();
});
addEventListener('resize', () => mostrar(isla.dataset.modo, texto.textContent));

// Profundidad: cada capa se mueve a su ritmo con la página y con el ratón.
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const capas = [...document.querySelectorAll('[data-fondo]')], cintas = [...document.querySelectorAll('.cinta')];
const luces = document.querySelector('.cielo'), escena = document.getElementById('escena');
let pendiente = false;
function mover() {
  pendiente = false;
  if (quieto.matches) return;
  const alto = innerHeight, y = scrollY;
  for (const capa of capas) {
    const cuanto = +capa.dataset.fondo;
    // Las luces vagan sin salir de la pantalla; lo demás se desplaza respecto a su centro.
    if (luces.contains(capa)) { capa.style.setProperty('--y', -Math.sin(y * cuanto / alto * 2.2) * alto * .55); continue; }
    const padre = capa.parentElement.getBoundingClientRect();
    if (padre.bottom < -300 || padre.top > alto + 300) continue;
    capa.style.setProperty('--y', capa.tagName === 'H1' ? y * cuanto : (padre.top + padre.height / 2 - alto / 2) * -cuanto);
  }
  // La ventana se endereza al llegar a ella.
  const llega = Math.min(1, Math.max(0, (alto - escena.getBoundingClientRect().top) / (alto * .8)));
  escena.style.setProperty('--cae', 16 * (1 - llega));
  for (const cinta of cintas) {
    const caja = cinta.getBoundingClientRect();
    if (caja.bottom < 0 || caja.top > alto) continue;
    const lista = cinta.lastElementChild, sobra = Math.max(0, lista.scrollWidth - innerWidth);
    const paso = Math.min(1, Math.max(0, 1 - caja.bottom / (alto + caja.height)));
    lista.style.setProperty('--x', -sobra * (cinta.dataset.va < 0 ? paso : 1 - paso));
  }
}
const pedirMovimiento = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(mover); } };
addEventListener('scroll', pedirMovimiento, {passive: true});
addEventListener('resize', pedirMovimiento);
document.fonts.ready.then(mover);

if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', evento => {
  if (quieto.matches) return;
  for (const pieza of [...document.querySelectorAll('[data-inclina]'), escena]) {
    const caja = pieza.getBoundingClientRect();
    if (caja.bottom < 0 || caja.top > innerHeight) continue;
    pieza.style.setProperty('--ry', (evento.clientX - caja.left - caja.width / 2) / innerWidth * 9);
    pieza.style.setProperty('--rx', (evento.clientY - caja.top - caja.height / 2) / innerHeight * -7);
  }
}, {passive: true});

const apagar = document.getElementById('apagar'), ruta = document.getElementById('ruta'), encendido = ruta.textContent;
apagar.onclick = () => {
  const fuera = apagar.getAttribute('aria-pressed') !== 'true';
  apagar.setAttribute('aria-pressed', fuera);
  apagar.lastElementChild.textContent = fuera ? 'Encender el PC' : 'Apagar el PC';
  document.getElementById('red').classList.toggle('sin-pc', fuera);
  ruta.textContent = fuera ? 'Con el PC apagado, su móvil le pregunta directamente al viejo. Lo que necesite el PC espera a que vuelva.' : encendido;
};
