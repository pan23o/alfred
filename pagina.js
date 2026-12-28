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

// Demostraciones dibujadas: no usan el micrófono ni la cámara.
const porId = id => document.getElementById(id);
const sinPrisa = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
async function decir(modo, frase, rato = 2600) {
  const mio = ++turno;
  voz.pause();
  elegido?.setAttribute('aria-pressed', 'false');
  mostrar(modo, frase);
  await espera(rato);
  if (mio === turno) reposo();
}

const lecturas = ['Alfred, apunta leche, huevos y pan en la lista de la compra', 'Ponme un vídeo de recetas en YouTube', 'Recuérdame a las ocho que saque la basura', 'Baja la música un poquito'];
let leidas = 0;
porId('leida').onclick = () => {
  leidas = (leidas + 1) % lecturas.length;
  porId('leer').textContent = lecturas[leidas];
  porId('leido').style.width = (leidas + 1) / lecturas.length * 100 + '%';
};

porId('corregir').onclick = evento => {
  const boton = evento.currentTarget, oido = porId('oido'), bien = boton.getAttribute('aria-pressed') !== 'true';
  boton.setAttribute('aria-pressed', bien);
  boton.textContent = bien ? 'Probar otra vez' : 'No me ha entendido';
  oido.classList.toggle('bien', bien);
  oido.firstElementChild.textContent = bien ? 'Corregido: dijo' : 'Ha entendido';
  oido.lastElementChild.textContent = bien ? 'Abre el Discord' : 'Abre el disco';
  if (bien) decir('habla', 'Aprendido, señor.');
};

porId('solo').onclick = evento => {
  const si = evento.currentTarget.getAttribute('aria-checked') !== 'true', ajena = porId('ajena');
  evento.currentTarget.setAttribute('aria-checked', si);
  ajena.classList.toggle('sorda', si);
  ajena.querySelector('em').textContent = si ? 'Ni caso' : 'Pide permiso';
};

const pasos = [...porId('pasos').children];
let serie = 0;
async function encadenar() {
  const mia = ++serie;
  pasos.forEach(p => p.className = 'pendiente');
  for (const [n, paso] of pasos.entries()) {
    await espera(sinPrisa() ? 0 : 800);
    if (mia !== serie) return;
    paso.className = n < pasos.length - 1 ? 'hecho' : 'espera';
  }
  decir('permiso', 'Necesito su autorización para el mensaje, señor.', 3200);
}
porId('encadenar').onclick = encadenar;
porId('pasos').addEventListener('click', evento => {
  const boton = evento.target.closest('button');
  if (!boton) return;
  const si = boton.hasAttribute('data-si');
  pasos.at(-1).className = si ? 'hecho' : '';
  decir('habla', si ? 'Enviado, señor. Es solo un ejemplo.' : 'No lo envío, señor.');
});

document.querySelector('.pares').addEventListener('click', evento => {
  const elegida = evento.target.closest('button');
  if (!elegida) return;
  porId('visor').dataset.ve = elegida.dataset.ve;
  for (const boton of elegida.parentElement.children) boton.setAttribute('aria-pressed', boton === elegida);
});

let respuesta = 0;
porId('responder').onclick = async () => {
  const mia = ++respuesta, frases = [...porId('flujo').children];
  frases.forEach(f => f.className = 'pendiente');
  for (const frase of frases) {
    await espera(sinPrisa() ? 0 : 900);
    if (mia !== respuesta) return;
    frase.className = '';
  }
};

porId('desbloquear').onclick = evento => {
  const boton = evento.currentTarget, abierto = boton.getAttribute('aria-pressed') !== 'true';
  boton.setAttribute('aria-pressed', abierto);
  boton.textContent = abierto ? 'Volver a bloquear' : 'Desbloquear';
  porId('alba').classList.toggle('abierto', abierto);
  porId('alba').lastElementChild.textContent = abierto ? 'Buenos días, señor. Le cuento cómo viene el día.' : 'Móvil bloqueado';
};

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
  encender();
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
// Las palabras se encienden una a una según se baja; la que se está encendiendo arde un poco.
const promesa = porId('promesa'), palabras = promesa.firstElementChild.textContent.trim().split(/\s+/).map(p => Object.assign(document.createElement('span'), {textContent: p}));
promesa.firstElementChild.replaceChildren(...palabras.flatMap(p => [p, ' ']));
function encender() {
  const caja = promesa.getBoundingClientRect(), alto = innerHeight;
  if (quieto.matches || caja.bottom < 0 || caja.top > alto) return;
  const va = Math.min(1, Math.max(0, (alto * .25 - caja.top) / (caja.height - alto * .95))) * (palabras.length + 4);
  palabras.forEach((p, i) => p.style.setProperty('--k', Math.min(1, Math.max(0, (va - i) / 4)).toFixed(3)));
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
