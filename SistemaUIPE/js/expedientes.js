document.getElementById('formExpediente').addEventListener('submit', function (e) {
  e.preventDefault();

  const form = this;
  const formData = new FormData(form);
  const mensaje = document.getElementById('mensajeExito');

  fetch('api/registrar_expediente.php', {
    method: 'POST',
    body: formData
  })
    .then(res => res.text()) // Leer como texto para detectar errores
    .then(texto => {
      try {
        const data = JSON.parse(texto); // Intentar parsear JSON

        if (data.success) {
          mensaje.textContent = data.mensaje;
          mensaje.style.display = 'block';
          form.reset();

          setTimeout(() => {
            mensaje.style.display = 'none';
          }, 5000);

          // Recargar tabla si existe la función cargarExpedientes
          if (typeof cargarExpedientes === 'function') {
            if (typeof direccionUsuario !== 'undefined') {
              cargarExpedientes(direccionUsuario);
            } else {
              // Si no está definida, obtener dirección desde sesión
              fetch('api/session.php')
                .then(res => res.json())
                .then(session => {
                  if (session.logueado && session.direccion_id) {
                    cargarExpedientes(parseInt(session.direccion_id));
                  }
                });
            }
          }
        } else {
          alert(data.mensaje || "Error al registrar expediente.");
        }
      } catch (err) {
        console.error("❌ Error interpretando respuesta JSON:", texto);
        alert("Error inesperado al registrar expediente:\n" + texto);
      }
    })
    .catch(err => {
      console.error("❌ Error de red:", err);
      alert("Error de red al registrar expediente.");
    });
});
