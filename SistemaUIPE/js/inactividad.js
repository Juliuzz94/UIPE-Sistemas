// --- Configuración de tiempos ---
const TIEMPO_MAX_INACTIVIDAD = 5 * 60 * 1000; // 5 minutos
const TIEMPO_ADVERTENCIA = 4 * 60 * 1000;     // A los 4 minutos aparece el modal
const CUENTA_REGRESIVA_INICIAL = 60;          // Segundos para decidir

// --- Variables de control ---
let temporizadorInactividad;
let temporizadorCuentaRegresiva;
let cuentaRegresivaSegundos;

// --- Inicia o reinicia los temporizadores de inactividad ---
function iniciarTemporizadores() {
  clearTimeout(temporizadorInactividad);
  clearInterval(temporizadorCuentaRegresiva);

  temporizadorInactividad = setTimeout(() => {
    abrirModalInactividad();
  }, TIEMPO_ADVERTENCIA);
}

// --- Muestra el modal de inactividad y arranca la cuenta regresiva ---
function abrirModalInactividad() {
  const modal = document.getElementById('modalInactividad');
  const cuentaElem = document.getElementById('cuentaRegresiva');

  if (!modal || !cuentaElem) {
    console.warn('No se encontró el modal de inactividad o el contador.');
    return;
  }

  modal.style.display = 'flex';
  cuentaRegresivaSegundos = CUENTA_REGRESIVA_INICIAL;
  cuentaElem.textContent = cuentaRegresivaSegundos;

  clearInterval(temporizadorCuentaRegresiva);
  temporizadorCuentaRegresiva = setInterval(() => {
    cuentaRegresivaSegundos--;
    cuentaElem.textContent = cuentaRegresivaSegundos;
    if (cuentaRegresivaSegundos <= 0) cerrarSesion();
  }, 1000);
}

// --- Cierra sesión automáticamente ---
function cerrarSesion() {
  clearInterval(temporizadorCuentaRegresiva);
  fetch('api/logout.php')
    .then(() => window.location.href = 'login.html')
    .catch(() => window.location.href = 'login.html'); // fallback
}

// --- Cierra el modal y reinicia la actividad ---
function cerrarModalInactividad() {
  const modal = document.getElementById('modalInactividad');
  if (modal) modal.style.display = 'none';

  clearInterval(temporizadorCuentaRegresiva);
  iniciarTemporizadores();
}

// --- Eventos para reiniciar temporizador con actividad del usuario ---
['click', 'mousemove', 'keypress', 'scroll', 'touchstart'].forEach(evento => {
  document.addEventListener(evento, iniciarTemporizadores);
});

// --- Al cargar DOM: configurar botón y arrancar temporizadores ---
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('continuarSesion');
  if (btn) {
    btn.addEventListener('click', cerrarModalInactividad);
  } else {
    console.warn('Botón continuarSesion no encontrado.');
  }

  iniciarTemporizadores();
});

// --- Exportar funciones globales (para pruebas en consola o control manual) ---
window.abrirModalInactividad = abrirModalInactividad;
window.cerrarModalInactividad = cerrarModalInactividad;
window.cerrarSesionPorInactividad = cerrarSesion;
