// Función para cargar header, menús, modales y roles
async function cargarComponentesYVerificarRol() {
  try {
    // Cargar header
    const headerResp = await fetch('header.html');
    const headerHTML = await headerResp.text();
    document.getElementById('contenedorEncabezado').innerHTML = headerHTML;

    // Cargar menú
    const menuResp = await fetch('menu.html');
    const menuHTML = await menuResp.text();
    document.getElementById('contenedorMenu').innerHTML = menuHTML;

    // Cargar modales
    const modalPerfilResp = await fetch('modal_perfil.html');
    const modalPerfilHTML = await modalPerfilResp.text();
    document.body.insertAdjacentHTML('beforeend', modalPerfilHTML);

    const modalInacResp = await fetch('modal_inactividad.html');
    const modalInacHTML = await modalInacResp.text();
    document.body.insertAdjacentHTML('beforeend', modalInacHTML);

    await waitForElement('#btnUsuarios', 5000);
    await verificarRolYOcultarBotones();
    iniciarEncabezado();

    // Aseguramos que la pantalla de carga de salida esté oculta al inicio con fade out
    ocultarPantallaSalida();

  } catch (error) {
    console.error('Error cargando componentes:', error);
    window.location.href = 'login.html';
  }
}

function waitForElement(selector, timeout = 3000) {
  return new Promise((resolve, reject) => {
    const interval = setInterval(() => {
      if (document.querySelector(selector)) {
        clearInterval(interval);
        resolve();
      }
    }, 50);

    setTimeout(() => {
      clearInterval(interval);
      reject();
    }, timeout);
  });
}

async function verificarRolYOcultarBotones() {
  try {
    const res = await fetch('api/session.php', { credentials: 'include' });
    const data = await res.json();

    if (!data.logueado) {
      window.location.href = 'login.html';
      return;
    }

    const rol = Number(data.rol_id);
    if (rol === 1) {
      ocultarBoton('btnUsuarios');
      ocultarBoton('btnNuevoExpediente');
      ocultarBoton('btnHistorial');
    } else if (rol === 2) {
      ocultarBoton('btnUsuarios');
      ocultarBoton('btnNuevoExpediente');
    }
  } catch (error) {
    console.error('Error al verificar sesión:', error);
    window.location.href = 'login.html';
  }
}

function ocultarBoton(id) {
  const boton = document.getElementById(id);
  if (boton) boton.style.display = 'none';
}

function iniciarEncabezado() {
  fetch('api/session.php', { credentials: 'include' })
    .then(resp => resp.json())
    .then(data => {
      if (!data.logueado) {
        window.location.href = 'login.html';
        return;
      }

      const bienvenida = document.getElementById('bienvenida');
      if (bienvenida) {
        bienvenida.textContent = `Bienvenido(a), ${data.nombre} ${data.apellidos}`;
      }

      // Botón Perfil
      document.getElementById('btnEditarPerfil')?.addEventListener('click', () => {
        const modal = document.getElementById('modalPerfil');
        modal.style.display = 'flex';
        document.querySelector('#formularioPerfil [name="nombre"]').value = data.nombre;
        document.querySelector('#formularioPerfil [name="apellidos"]').value = data.apellidos;
      });

      // Botón Logout - Mostrar pantalla salida con fade
      document.getElementById('btnLogout')?.addEventListener('click', () => {
        mostrarPantallaSalida('Cerrando sesión...');
        setTimeout(() => {
          fetch('api/logout.php')
            .then(() => window.location.href = '/SistemaUIPE/login.html')
            .catch(() => window.location.href = '/SistemaUIPE/login.html');
        }, 1200);
      });

      // Botón volver al escritorio - Mostrar pantalla salida con fade
      document.getElementById('btnVolverEscritorio')?.addEventListener('click', () => {
        mostrarPantallaSalida('Saliendo de SIA...');
        setTimeout(() => {
          window.location.href = '../Escritorio/index.html';
        }, 1200);
      });

      // Guardar perfil
      document.getElementById('formularioPerfil')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        fetch('api/editar_perfil.php', {
          method: 'POST',
          body: formData
        })
          .then(resp => resp.json())
          .then(resp => {
            const msg = document.getElementById('mensajePerfil');
            msg.textContent = resp.message;
            msg.style.display = 'block';
            msg.style.color = resp.success ? 'green' : 'red';
            if (resp.success) setTimeout(() => location.reload(), 2000);
          });
      });

      // Cerrar modal perfil clic fuera o botón cancelar
      document.getElementById('modalPerfil')?.addEventListener('click', (e) => {
        if (e.target.id === 'modalPerfil') e.target.style.display = 'none';
      });

      document.getElementById('btnCancelarPerfil')?.addEventListener('click', () => {
        document.getElementById('modalPerfil').style.display = 'none';
      });
    })
    .catch(err => {
      console.error('Error al cargar encabezado:', err);
      window.location.href = 'login.html';
    });
}

// Mostrar pantalla de carga con efecto fade in
function mostrarPantallaSalida(mensaje = 'Saliendo...') {
  const pantalla = document.getElementById('pantallaCargaSalida');
  if (!pantalla) return;

  pantalla.querySelector('p').textContent = mensaje;
  pantalla.style.display = 'flex';

  // Forzar repaint para asegurar transición
  void pantalla.offsetWidth;

  pantalla.classList.add('visible');
}

// Ocultar pantalla de carga con efecto fade out
function ocultarPantallaSalida() {
  const pantalla = document.getElementById('pantallaCargaSalida');
  if (!pantalla) return;

  pantalla.classList.remove('visible');

  // Después de la transición ocultamos display para evitar que bloquee
  pantalla.addEventListener('transitionend', function handler() {
    pantalla.style.display = 'none';
    pantalla.removeEventListener('transitionend', handler);
  });
}

// Exponer globalmente
window.cargarEncabezadoYModales = cargarComponentesYVerificarRol;
