// Ruta base de la API
const apiBase = 'api/';

// Función para obtener sesión y manejar roles y menús
function manejarRolesYMenu() {
  return fetch(apiBase + 'session.php')
    .then(res => res.json())
    .then(data => {
      if (!data.logueado) {
        window.location.href = 'login.html';
        return Promise.reject('No logueado');
      }

      const rol = parseInt(data.rol_id);

      // Mostrar/ocultar botones según rol
      const btnUsuarios = document.getElementById('btnUsuarios');
      const btnRegistro = document.getElementById('btnRegistroExpedientes');

      if (rol === 3) {
        // Coordinador: sólo Usuarios
        if (btnUsuarios) btnUsuarios.style.display = 'inline-block';
        if (btnRegistro) btnRegistro.style.display = 'none';
      } else if (rol === 2) {
        // Administrador: sólo Registro de Expedientes
        if (btnUsuarios) btnUsuarios.style.display = 'none';
        if (btnRegistro) btnRegistro.style.display = 'inline-block';
      } else {
        // Usuario normal o roles no especificados: ocultan ambos
        if (btnUsuarios) btnUsuarios.style.display = 'none';
        if (btnRegistro) btnRegistro.style.display = 'none';
      }

      return rol;
    });
}

// Crear usuario
document.getElementById('formUsuario').addEventListener('submit', function(event) {
  event.preventDefault();

  const pass = document.getElementById('contrasena').value;
  const confirmar = document.getElementById('confirmar_contrasena').value;

  if (pass !== confirmar) {
    alert('Las contraseñas no coinciden.');
    return;
  }

  // Eliminar espacios en todos los campos del formulario
  const form = this;
  const inputs = form.querySelectorAll('input, select');
  for (let input of inputs) {
    input.value = input.value.trim();
  }

  const formData = new FormData(form);

  fetch(apiBase + 'crear_usuario.php', {
    method: 'POST',
    body: formData
  })
  .then(res => res.json())
  .then(data => {
    alert(data.mensaje);
    if (data.success) {
      form.reset();
      cargarUsuarios();
    }
  })
  .catch(err => {
    console.error('Error al crear usuario:', err);
    alert('Ocurrió un error al crear el usuario.');
  });
});

// Listar usuarios en la tabla
function cargarUsuarios() {
  fetch(apiBase + 'listar_usuarios.php')
    .then(res => res.json())
    .then(data => {
      const tbody = document.getElementById('usuariosTablaBody');
      tbody.innerHTML = '';

      data.forEach((usuario, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${index + 1}</td>
          <td>${usuario.nombre}</td>
          <td>${usuario.apellidos}</td>
          <td>${usuario.curp}</td>
          <td>${usuario.rfc}</td>
          <td>${usuario.num_empleado}</td>
          <td>${usuario.direccion_nombre}</td>
          <td>${usuario.rol_nombre}</td>
          <td>
            <button onclick="eliminarUsuario(${usuario.id})">🗑️</button>
          </td>
          <td>
            <button onclick="restablecerContrasena(${usuario.id}, '${usuario.nombre} ${usuario.apellidos}')">🔒</button>
          </td>
        `;
        tbody.appendChild(tr);
      });
    })
    .catch(err => {
      console.error('Error al cargar usuarios:', err);
      alert('No se pudieron cargar los usuarios.');
    });
}

// Restablecer contraseña automáticamente
function restablecerContrasena(id, nombreCompleto) {
  if (!confirm(`¿Restablecer la contraseña de ${nombreCompleto} a "UIPE1234"?`)) return;

  fetch(apiBase + 'restablecer_contrasena.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ id: id, contrasena: 'UIPE1234' })
  })
  .then(res => res.json())
  .then(data => {
    alert(data.mensaje);
  })
  .catch(err => {
    alert("Error al restablecer la contraseña.");
    console.error(err);
  });
}

// Eliminar usuario y sus datos relacionados
function eliminarUsuario(id) {
  if (!id) {
    alert('ID de usuario inválido.');
    return;
  }

  if (!confirm('¿Eliminar este usuario y todos sus datos relacionados?')) return;

  fetch(apiBase + `eliminar_usuario.php?id=${id}`)
    .then(res => res.text())
    .then(text => {
      try {
        const data = JSON.parse(text);
        alert(data.mensaje);
        if (data.success) {
          cargarUsuarios();
        }
      } catch (e) {
        console.error('Respuesta no válida JSON:', text);
        alert('Error del servidor al eliminar usuario. Revisa consola para detalles.');
      }
    })
    .catch(err => {
      console.error('Error al eliminar usuario:', err);
      alert('Error de red o servidor al eliminar usuario.');
    });
}

// Al cargar la página
document.addEventListener('DOMContentLoaded', () => {
  manejarRolesYMenu().then(() => {
    cargarUsuarios();
  });
});
