document.addEventListener("DOMContentLoaded", () => {
  cargarUsuarios();
  cargarHistorial();

  // Botón aplicar filtros
  document.getElementById("filtrarHistorial").addEventListener("click", () => {
    cargarHistorial();
  });

  // Botón ver todo el historial
  document.getElementById("verTodoHistorial").addEventListener("click", () => {
    document.getElementById("filtroFecha").value = ""; // limpiar fecha
    cargarHistorial(true); // true indica que ignoramos la fecha por defecto
  });
});

// ========================
// Cargar usuarios (filtros)
// ========================
function cargarUsuarios() {
  fetch("./api/historial_usuarios.php", { credentials: "include" })
    .then((res) => res.json())
    .then((data) => {
      const filtroUsuario = document.getElementById("filtroUsuario");
      filtroUsuario.innerHTML = '<option value="">Todos</option>';
      data.forEach((usuario) => {
        const option = document.createElement("option");
        option.value = usuario.id;
        option.textContent = `${usuario.nombre} (${usuario.num_empleado})`;
        filtroUsuario.appendChild(option);
      });
    })
    .catch((error) => console.error("Error al cargar usuarios:", error));
}

// ==============================
// Detectar navegador desde User-Agent
// ==============================
function detectarNavegador(userAgent) {
  if (!userAgent) return { nombre: "Desconocido", icono: "🌐" };

  const ua = userAgent.toLowerCase();
  if (ua.includes("chrome") && !ua.includes("edge") && !ua.includes("opr")) {
    return { nombre: "Chrome", icono: "🌐" };
  } else if (ua.includes("firefox")) {
    return { nombre: "Firefox", icono: "🦊" };
  } else if (ua.includes("safari") && !ua.includes("chrome")) {
    return { nombre: "Safari", icono: "🍎" };
  } else if (ua.includes("edg")) {
    return { nombre: "Edge", icono: "🟦" };
  } else if (ua.includes("opr") || ua.includes("opera")) {
    return { nombre: "Opera", icono: "🔴" };
  }
  return { nombre: "Desconocido", icono: "🌐" };
}

// ==============================
// Colores por acción
// ==============================
const coloresAccion = {
  logout: "#e74c3c",        // Rojo
  login: "#27ae60",         // Verde
  consulta: "#e67e22",      // Naranja
  perfil: "#9b59b6",        // Morado
  registro: "#8e44ad",      // Morado oscuro
  descarga: "#3498db",      // Azul brillante
  modificacion: "#f1c40f",  // Amarillo vibrante
  default: "#2980b9"        // Azul por defecto
};

// ==============================
// Cargar historial (con filtros)
// ==============================
function cargarHistorial(ignorarFecha = false) {
  const usuarioId = document.getElementById("filtroUsuario").value;
  let fecha = document.getElementById("filtroFecha").value;

  // Si no hay fecha seleccionada y no se ignora, usar hoy
  if (!fecha && !ignorarFecha) {
    const hoy = new Date();
    const yyyy = hoy.getFullYear();
    const mm = String(hoy.getMonth() + 1).padStart(2, "0");
    const dd = String(hoy.getDate()).padStart(2, "0");
    fecha = `${yyyy}-${mm}-${dd}`;
    document.getElementById("filtroFecha").value = fecha;
  }

  const params = new URLSearchParams();
  if (usuarioId) params.append("usuario_id", usuarioId);
  if (fecha) params.append("fecha", fecha);

  fetch("./api/historial.php?" + params.toString(), { credentials: "include" })
    .then(async (res) => {
      const text = await res.text();
      try {
        return JSON.parse(text);
      } catch {
        throw new Error("Respuesta no es JSON válido: " + text);
      }
    })
    .then((data) => {
      const contenedor = document.getElementById("contenedorHistorial");
      contenedor.innerHTML = "";

      if (data.success) {
        if (data.historial.length > 0) {
          const template = document.getElementById("mensajeTemplate");
          data.historial.forEach((registro, index) => {
            const clone = template.content.cloneNode(true);

            // Usuario
            clone.querySelector(".nombre-usuario").textContent =
              `${registro.nombre} (${registro.num_empleado})`;

            // Traducir acción
            let textoAccion;
            switch (registro.accion) {
              case "login":
                textoAccion = "inició sesión";
                break;
              case "logout":
                textoAccion = "cerró sesión";
                break;
              case "consulta":
                textoAccion = "consultó";
                break;
              case "descarga":
                textoAccion = "descargó";
                break;
              case "modificacion":
                textoAccion = "modificó";
                break;
              case "registro":
                textoAccion = "registró";
                break;
              case "perfil":
                textoAccion = "actualizó su perfil";
                break;
              default:
                textoAccion = registro.accion || "acción desconocida";
            }
            clone.querySelector(".tipo-accion").textContent = textoAccion;

            // Color por acción
            const colorBorde = coloresAccion[registro.accion] || coloresAccion.default;
            clone.querySelector(".mensaje").style.borderLeftColor = colorBorde;

            // Contenido
            let contenido = "";
            if (registro.accion !== "login" && registro.accion !== "logout") {
              contenido = registro.detalles || registro.expediente || "--";
            }

            if (registro.ip || registro.user_agent) {
              const navegador = detectarNavegador(registro.user_agent);
              contenido += (contenido ? "\n" : "") +
                `(IP: ${registro.ip || "Desconocida"} | Navegador: ${navegador.icono} ${navegador.nombre})`;
            }

            clone.querySelector(".contenido").textContent = contenido || "";
            clone.querySelector(".fecha").textContent = registro.fecha;

            // Alternar burbujas izquierda/derecha
            const mensajeDiv = clone.querySelector(".mensaje");
            if (index % 2 === 0) {
              mensajeDiv.classList.add("derecha");
              // Para el borde, ya asignado como border-left, dejamos así
            } else {
              mensajeDiv.classList.add("izquierda");
              // Cambiamos el borde a border-right para burbujas izquierda:
              mensajeDiv.style.borderLeftColor = "transparent";
              mensajeDiv.style.borderRight = `6px solid ${colorBorde}`;
            }

            contenedor.appendChild(clone);
          });
        } else {
          contenedor.innerHTML = "<p>No hay registros para mostrar.</p>";
        }
      } else {
        contenedor.innerHTML = `<p style="color:red;">Error: ${
          data.mensaje || "No se pudo cargar el historial"
        }</p>`;
      }
    })
    .catch((error) => {
      console.error("Error al cargar historial:", error);
      const contenedor = document.getElementById("contenedorHistorial");
      contenedor.innerHTML = `<p style="color:red;">Error al cargar historial: ${error.message}</p>`;
    });
}
