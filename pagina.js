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

// Al llegar, atiende un momento: así se entiende para qué son los bordes y la isla.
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
