// js/verificar_acceso.js
function bloquearSiNoPermitido(rolesPermitidos) {
  fetch('api/session.php', { credentials: 'include' })
    .then(res => res.json())
    .then(data => {
      if (!data.logueado) {
        // No está logueado, redirige a login
        window.location.href = 'login.html';
        throw new Error('No logueado');
      }
      if (!rolesPermitidos.includes(data.rol_id)) {
        // No tiene permiso, redirige a listaexpedientes.html
        window.location.href = 'listaexpediente.html';
        throw new Error('Acceso denegado');
      }
      // Si rol permitido, continúa normalmente (no hace nada)
    })
    .catch(error => {
      console.error('Error en verificar acceso:', error.message);
    });
}
