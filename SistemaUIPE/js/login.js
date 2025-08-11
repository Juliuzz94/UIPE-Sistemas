document.getElementById('formLogin').addEventListener('submit', function (e) {
  e.preventDefault();

  const formData = new FormData(this);

  fetch('./api/login.php', {
    method: 'POST',
    body: formData
  })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        mostrarToast("Bienvenido, acceso exitoso.");
        
        // Registrar login en historial
        registrarLogin();

        setTimeout(() => {
          window.location.href = data.redirect;
        }, 1500);
      } else {
        mostrarToast(data.mensaje || "Credenciales incorrectas", true);
      }
    })
    .catch(error => {
      console.error("Error en login:", error);
      mostrarToast("Error al procesar la solicitud.", true);
    });
});

function mostrarToast(mensaje, esError = false) {
  const toast = document.getElementById('toast');
  toast.textContent = mensaje;
  toast.className = 'toast mostrar' + (esError ? ' error' : '');
  setTimeout(() => {
    toast.classList.remove('mostrar');
  }, 3000);
}

function registrarLogin() {
  fetch('./api/registrar_historial.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      expediente_id: 0,
      accion: 'login'
    })
  })
  .then(res => res.json())
  .then(data => {
    if (!data.success) {
      console.warn('No se pudo registrar login:', data.mensaje);
    }
  })
  .catch(err => console.error('Error al registrar login:', err));
}
