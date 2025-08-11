document.addEventListener("DOMContentLoaded", () => {
  // Cambiar secciones al hacer clic en el menú lateral
  document.querySelectorAll(".menu-lateral li").forEach(item => {
    item.addEventListener("click", () => {
      document.querySelectorAll(".menu-lateral li").forEach(li => li.classList.remove("active"));
      item.classList.add("active");

      document.querySelectorAll("main section").forEach(sec => sec.style.display = "none");
      document.getElementById(`seccion-${item.dataset.seccion}`).style.display = "block";

      if (item.dataset.seccion === "usuarios") cargarUsuarios();
      if (item.dataset.seccion === "sistemas") cargarSistemas();
      if (item.dataset.seccion === "historial") cargarHistorial();
    });
  });

  // === Cargar Usuarios ===
  async function cargarUsuarios() {
    try {
      const res = await fetch("api/listar_usuarios.php");
      const usuarios = await res.json();

      const tbody = document.getElementById("tablaUsuarios");
      tbody.innerHTML = "";

      for (const user of usuarios) {
        const tr = document.createElement("tr");

        // Obtener sistemas asignados
        const resAsign = await fetch(`api/obtener_asignaciones.php?usuario_id=${user.id}`);
        const asignaciones = await resAsign.json();
        const idsAsignados = asignaciones;


        // Obtener todos los sistemas
        const resSistemas = await fetch("api/listar_sistemas.php");
        const sistemas = await resSistemas.json();

        const checks = sistemas.map(sis => {
          const checked = idsAsignados.includes(parseInt(sis.id)) ? "checked" : "";
          return `
            <label>
              <input type="checkbox" value="${sis.id}" ${checked}> 
              ${sis.icono ? sis.icono : "🔹"} ${sis.nombre}
            </label>
          `;
        }).join("<br>");

        tr.innerHTML = `
          <td>${user.nombre} ${user.apellidos}</td>
          <td>${user.direccion}</td>
          <td>${user.rol}</td>
          <td>${checks}</td>
          <td><button class="guardarBtn" data-id="${user.id}">💾 Guardar</button></td>
        `;

        tbody.appendChild(tr);
      }

      asignarListenersGuardar();

    } catch (error) {
      console.error("Error cargando usuarios:", error);
    }
  }

  // Función para asignar eventos click a botones Guardar sin duplicar listeners
  function asignarListenersGuardar() {
    document.querySelectorAll(".guardarBtn").forEach(btn => {
      btn.onclick = async () => {
        const usuario_id = btn.dataset.id;
        const checkboxes = btn.closest("tr").querySelectorAll("input[type='checkbox']:checked");
        const sistemas = Array.from(checkboxes).map(cb => parseInt(cb.value));

        btn.disabled = true;
        const originalText = btn.textContent;
        btn.textContent = "⏳ Guardando...";

        try {
          const res = await fetch("api/guardar_asignacion.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ usuario_id, sistemas })
          });

          const data = await res.json();

          if (data.success) {
            btn.textContent = "✅ Guardado";
            setTimeout(() => {
              btn.textContent = originalText;
              btn.disabled = false;
            }, 2000);
          } else {
            btn.textContent = "❌ Error";
            alert(data.mensaje);
            setTimeout(() => {
              btn.textContent = originalText;
              btn.disabled = false;
            }, 2000);
          }
        } catch (error) {
          console.error("Error guardando asignaciones:", error);
          btn.textContent = "❌ Error";
          alert("Error al guardar asignaciones");
          setTimeout(() => {
            btn.textContent = originalText;
            btn.disabled = false;
          }, 2000);
        }
      };
    });
  }

  // === Cargar Sistemas ===
  async function cargarSistemas() {
    try {
      const res = await fetch("api/listar_sistemas.php");
      const sistemas = await res.json();

      const tbody = document.getElementById("tablaSistemas");
      tbody.innerHTML = "";

      sistemas.forEach(sis => {
        const tr = document.createElement("tr");

        let iconoHTML = "🔹";
        if (sis.icono && sis.icono.startsWith("http")) {
          iconoHTML = `<img src="${sis.icono}" alt="icono" style="width:25px;height:25px;">`;
        } else if (sis.icono && sis.icono.trim() !== "") {
          iconoHTML = sis.icono;
        }

        tr.innerHTML = `
          <td style="text-align:center;">${iconoHTML}</td>
          <td>${sis.nombre}</td>
          <td>${sis.ruta || "No definida"}</td>
          <td>${sis.estado == 1 ? "✅ Activo" : "❌ Inactivo"}</td>
          <td>
            <button onclick="toggleEstado(${sis.id}, ${sis.estado})">${sis.estado == 1 ? "🔴 Desactivar" : "🟢 Activar"}</button>
            <button onclick="eliminarSistema(${sis.id})">🗑️</button>
          </td>
        `;

        tbody.appendChild(tr);
      });
    } catch (error) {
      console.error("Error cargando sistemas:", error);
    }
  }

  // Crear nuevo sistema
  const formSistema = document.getElementById("formSistema");
  formSistema.addEventListener("submit", async e => {
    e.preventDefault();
    const formData = new FormData(e.target);

    if (!formData.get("icono")) {
      alert("Por favor selecciona un ícono para el sistema.");
      return;
    }

    const res = await fetch("api/crear_sistema.php", {
      method: "POST",
      body: formData
    });

    const data = await res.json();
    alert(data.mensaje);
    if (data.success) {
      e.target.reset();
      document.querySelectorAll("#iconosSelector .icono-opcion").forEach(el => el.style.border = "none");
      cargarSistemas();
    }
  });

  // Eliminar sistema
  window.eliminarSistema = async (id) => {
    if (!confirm("¿Eliminar este sistema?")) return;
    const res = await fetch(`api/eliminar_sistema.php?id=${id}`);
    const data = await res.json();
    alert(data.mensaje);
    if (data.success) cargarSistemas();
  };

  // Alternar estado activo/inactivo
  window.toggleEstado = async (id, estadoActual) => {
    const nuevoEstado = estadoActual == 1 ? 0 : 1;

    const formData = new FormData();
    formData.append("id", id);
    formData.append("estado", nuevoEstado);

    try {
      const res = await fetch("api/actualizar_estado_sistema.php", {
        method: "POST",
        body: formData
      });
      const data = await res.json();
      alert(data.mensaje);
      if (data.success) cargarSistemas();
    } catch (error) {
      alert("Error al actualizar estado");
      console.error(error);
    }
  };

  // === Historial ===
  async function cargarHistorial() {
    try {
      const usuario = document.getElementById("filtroUsuario").value;
      const fecha = document.getElementById("filtroFecha").value;

      const url = new URL("api/listar_historial.php", window.location.origin);
      if (usuario) url.searchParams.append("usuario", usuario);
      if (fecha) url.searchParams.append("fecha", fecha);

      const res = await fetch(url);
      const historial = await res.json();

      const tbody = document.getElementById("tablaHistorial");
      tbody.innerHTML = "";

      historial.forEach(h => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${h.usuario}</td>
          <td>${h.sistema}</td>
          <td>${h.fecha}</td>
        `;
        tbody.appendChild(tr);
      });
    } catch (error) {
      console.error("Error cargando historial:", error);
    }
  }

  document.getElementById("btnFiltrarHistorial").addEventListener("click", cargarHistorial);

  // Cargar la primera sección por defecto
  document.querySelector(".menu-lateral li.active").click();
});
