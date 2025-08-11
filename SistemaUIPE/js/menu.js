document.addEventListener('DOMContentLoaded', () => {
  // Esperar a que el menú esté disponible en DOM antes de aplicar lógica
  waitForElement('#btnUsuarios', 5000)  // espera máximo 5 segundos
    .then(() => {
      verificarRolYOcultarBotones();
    })
    .catch(() => {
      console.warn('Los botones del menú no se cargaron a tiempo.');
    });
});

/**
 * Espera a que un elemento con selector dado exista en el DOM
 * @param {string} selector Selector CSS
 * @param {number} timeout Tiempo máximo en ms para esperar
 * @returns {Promise}
 */
function waitForElement(selector, timeout = 3000) {
  return new Promise((resolve, reject) => {
    const intervalTime = 50;
    let elapsedTime = 0;

    const interval = setInterval(() => {
      if (document.querySelector(selector)) {
        clearInterval(interval);
        resolve();
      } else {
        elapsedTime += intervalTime;
        if (elapsedTime >= timeout) {
          clearInterval(interval);
          reject();
        }
      }
    }, intervalTime);
  });
}

async function verificarRolYOcultarBotones() {
  try {
    const res = await fetch('api/session.php', { credentials: 'include' });
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

    const data = await res.json();

    if (!data.logueado) {
      window.location.href = 'login.html';
      return;
    }

    const rol = Number(data.rol_id);

    if (rol === 1) { // Usuario normal
      ocultarBoton('btnUsuarios');
      ocultarBoton('btnNuevoExpediente');
      ocultarBoton('btnHistorial');
    } else if (rol === 2) { // Administrador
      ocultarBoton('btnUsuarios');
      ocultarBoton('btnNuevoExpediente');
      // Coordinador (3) no oculta nada
    }

  } catch (error) {
    console.error('Error al obtener sesión o verificar rol:', error);
    window.location.href = 'login.html';
  }
}

function ocultarBoton(id) {
  const boton = document.getElementById(id);
  if (boton) {
    boton.style.display = 'none';
  }
}
