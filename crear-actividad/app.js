// Togetherly · Crear actividad
// Valida el formulario de la organizadora. Los mensajes de error aparecen
// debajo de cada campo, en español sencillo, y el texto escrito se conserva.

const MIN_PLAZAS = 2;
const MAX_PLAZAS = 12;

const form = document.getElementById('form');
const estado = { tipo: null, duracion: '1 h 30', plazas: 6, intentado: false };

// ---------- Reglas de validación ----------

function validarTitulo(texto) {
  const t = texto.trim();
  if (!t) return 'Escribe un título para la actividad';
  if (t.length < 4) return 'El título es demasiado corto';
  return '';
}

function validarTipo(tipo) {
  return tipo ? '' : 'Elige un tipo de actividad';
}

// Compara día Y hora con el momento actual: hoy a una hora que ya ha pasado
// también cuenta como fecha pasada.
function validarFecha(fecha, hora, ahora = new Date()) {
  if (!fecha) return 'Elige el día de la actividad';
  if (!hora) return 'Elige la hora de la actividad';
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const [h, min] = hora.split(':').map(Number);
  const momento = new Date(anio, mes - 1, dia, h, min);
  if (Number.isNaN(momento.getTime())) return 'Escribe una fecha válida';
  if (momento < ahora) return 'La fecha no puede ser anterior a hoy';
  return '';
}

function validarLugar(texto) {
  const t = texto.trim();
  if (!t) return 'Escribe el punto de encuentro';
  if (t.length < 5) return 'Escribe un lugar más concreto. Ejemplo: Plaza Mayor, junto a la estatua';
  return '';
}

function validarPlazas(n) {
  if (n < MIN_PLAZAS) return 'Mínimo 2 personas';
  if (n > MAX_PLAZAS) return 'Máximo 12 personas';
  return '';
}

// ---------- Mostrar errores ----------

function marcar(id, mensaje) {
  const campo = document.getElementById('campo-' + id);
  const msg = document.getElementById('msg-' + id);
  campo.classList.toggle('error', !!mensaje);
  campo.classList.toggle('ok', !mensaje);
  campo.querySelectorAll('input').forEach(i => i.setAttribute('aria-invalid', mensaje ? 'true' : 'false'));
  if (msg) { msg.textContent = mensaje; msg.hidden = !mensaje; }
  return !mensaje;
}

function comprobarTodo() {
  const v = id => document.getElementById(id).value;
  const resultados = [
    ['titulo', marcar('titulo', validarTitulo(v('titulo')))],
    ['tipo',   marcar('tipo',   validarTipo(estado.tipo))],
    ['fecha',  marcar('fecha',  validarFecha(v('fecha'), v('hora')))],
    ['lugar',  marcar('lugar',  validarLugar(v('lugar')))],
  ];
  const errores = resultados.filter(([, ok]) => !ok).map(([id]) => id);
  const resumen = document.getElementById('resumen-errores');
  resumen.hidden = errores.length === 0;
  document.getElementById('resumen-texto').textContent =
    errores.length === 1 ? 'Revisa el campo marcado en naranja.' : `Revisa los ${errores.length} campos marcados en naranja.`;
  return errores;
}

// ---------- Controles ----------

// Tipo de actividad y duración (botones tipo "radio")
document.querySelectorAll('[role="radiogroup"]').forEach(grupo => {
  grupo.addEventListener('click', e => {
    const b = e.target.closest('[role="radio"]');
    if (!b) return;
    grupo.querySelectorAll('[role="radio"]').forEach(x => x.setAttribute('aria-checked', x === b));
    if (grupo.classList.contains('tipos')) estado.tipo = b.dataset.valor;
    else estado.duracion = b.dataset.valor;
    if (estado.intentado) comprobarTodo();
  });
});

// Plazas: − y + (se desactivan en los límites)
const salida = document.getElementById('plazas');
const pista = document.getElementById('pista-plazas');
function pintarPlazas() {
  salida.textContent = estado.plazas;
  document.getElementById('menos').disabled = estado.plazas <= MIN_PLAZAS;
  document.getElementById('mas').disabled = estado.plazas >= MAX_PLAZAS;
  // En los límites se explica por qué el botón está desactivado
  const aviso = estado.plazas <= MIN_PLAZAS ? validarPlazas(MIN_PLAZAS - 1)
              : estado.plazas >= MAX_PLAZAS ? validarPlazas(MAX_PLAZAS + 1) : '';
  pista.textContent = aviso || 'Entre 2 y 12';
  pista.style.fontWeight = aviso ? '700' : '400';
}
document.getElementById('menos').addEventListener('click', () => { estado.plazas = Math.max(MIN_PLAZAS, estado.plazas - 1); pintarPlazas(); });
document.getElementById('mas').addEventListener('click', () => { estado.plazas = Math.min(MAX_PLAZAS, estado.plazas + 1); pintarPlazas(); });

// La fecha mínima del calendario es hoy
const hoy = new Date();
document.getElementById('fecha').min =
  `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;

// Tras el primer intento, se revisa cada campo al salir de él
form.addEventListener('focusout', () => { if (estado.intentado) comprobarTodo(); });

// ---------- Enviar ----------

form.addEventListener('submit', e => {
  e.preventDefault();
  estado.intentado = true;
  const errores = comprobarTodo();
  if (errores.length) {
    const primero = document.querySelector(`#campo-${errores[0]} input, #campo-${errores[0]} [role="radio"]`);
    primero.focus();
    return; // no se borra nada de lo escrito
  }
  mostrarConfirmacion();
});

function fechaBonita(fecha, hora) {
  const [a, m, d] = fecha.split('-').map(Number);
  const f = new Date(a, m - 1, d);
  const dia = f.toLocaleDateString('es-ES', { weekday: 'long' });
  const mes = f.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '');
  return `${dia[0].toUpperCase() + dia.slice(1)} ${d} ${mes} · ${hora}`;
}

function mostrarConfirmacion() {
  const v = id => document.getElementById(id).value.trim();
  const filas = [
    ['Actividad', `${estado.tipo} · ${v('titulo')}`],
    ['Cuándo', fechaBonita(v('fecha'), v('hora'))],
    ['Duración', estado.duracion],
    ['Lugar', v('lugar')],
    ['Plazas', String(estado.plazas)],
  ];
  const resumen = document.getElementById('resumen');
  resumen.innerHTML = '';
  filas.forEach(([k, val]) => {
    const p = document.createElement('p');
    p.className = 'fila';
    const b = document.createElement('b'); b.textContent = k + ':';
    p.append(b, ' ', val); // textContent: el texto del usuario nunca se interpreta como HTML
    resumen.appendChild(p);
  });
  document.getElementById('pantalla-form').hidden = true;
  document.getElementById('pantalla-ok').hidden = false;
  document.getElementById('titulo-ok').focus?.();
}

// "Cancelar" vacía el formulario; "Crear otra actividad" vuelve a empezar
form.addEventListener('reset', () => setTimeout(reiniciar));
document.getElementById('otra').addEventListener('click', () => { form.reset(); });

function reiniciar() {
  estado.tipo = null; estado.duracion = '1 h 30'; estado.plazas = 6; estado.intentado = false;
  document.querySelectorAll('.tipo').forEach(b => b.setAttribute('aria-checked', 'false'));
  document.querySelectorAll('.seg [role="radio"]').forEach(b => b.setAttribute('aria-checked', b.dataset.valor === '1 h 30'));
  document.querySelectorAll('.campo').forEach(c => c.classList.remove('error', 'ok'));
  document.querySelectorAll('.msg').forEach(m => { m.hidden = true; });
  document.getElementById('resumen-errores').hidden = true;
  document.getElementById('pantalla-form').hidden = false;
  document.getElementById('pantalla-ok').hidden = true;
  pintarPlazas();
}

pintarPlazas();
