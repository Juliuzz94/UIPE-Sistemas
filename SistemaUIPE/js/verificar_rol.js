// js/verificar_rol.js
function verificarAccesoPermitido(rolesPermitidos, contenedorBloquear = null) {
  fetch('api/session.php', { credentials: 'include' })
    .then((res) => res.json())
    .then((usuario) => {
      if (!usuario.logueado || !rolesPermitidos.includes(usuario.rol_id)) {
        const bloque = contenedorBloquear ? document.querySelector(contenedorBloquear) : document.body;
        bloque.innerHTML = `
          <h2 style="color: red;">Error: Acceso denegado. Rol no autorizado</h2>
        `;
        throw new Error('Acceso denegado');
      }
    })
    .catch((err) => {
      console.error(err.message);
    });
}
