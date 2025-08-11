document.addEventListener('DOMContentLoaded', () => {
  // Variables para controlar paginación, filtros y datos de sesión
  let paginaActual = 1;
  let direccionSeleccionada = null;
  let terminoBusqueda = '';
  let rol_id, direccion_id, nombre_usuario, numero_empleado;
  let intervalContador;

  // Referencias a elementos del DOM para manipular la tabla, botones, modal, etc.
  const tablaBody = document.getElementById('tablaExpedientesBody');
  const mensaje = document.getElementById('mensajeCargado');
  const contenedorBotones = document.getElementById('filtrosDirecciones');
  const inputBusqueda = document.getElementById('inputBusqueda');
  const btnPrev = document.getElementById('btnPagAnterior');
  const btnNext = document.getElementById('btnPagSiguiente');
  const modal = document.getElementById('modalPDF');
  const iframe = document.getElementById("iframePDF");
  const marca = document.getElementById("marcaAgua");
  const overlay = document.getElementById("overlayBloqueo");

  // Audio que se reproduce para las notificaciones
  const alertaSonido = new Audio('js/sounds/ah_ah_ah.mp3');

  /**
   * Función para mostrar notificaciones visuales y sonoras en pantalla.
   * @param {string} mensajeTexto - Texto que se mostrará en la notificación.
   * @param {string} tipo - Tipo de notificación: 'info' (por defecto), 'error', o 'success'.
   */
  function mostrarNotificacion(mensajeTexto, tipo = 'info') {
    let notificacion = document.getElementById('notificacion');
    let mensajeNotificacion = document.getElementById('mensajeNotificacion');

    // Crear el contenedor de notificación si no existe aún
    if (!notificacion) {
      notificacion = document.createElement('div');
      notificacion.id = 'notificacion';
      notificacion.innerHTML = `<span class="icono">🔔</span><span id="mensajeNotificacion"></span>`;
      document.body.appendChild(notificacion);

      // Agrega estilos rápidos para el contenedor de notificación
      const estilo = document.createElement('style');
      estilo.textContent = `
        #notificacion {
          position: fixed; bottom: 30px; right: 30px;
          background: #2c3e50; color: #fff; padding: 15px 20px;
          border-radius: 10px; font-size: 1rem;
          box-shadow: 0 5px 15px rgba(0,0,0,0.3);
          opacity: 0; transform: translateY(30px);
          transition: opacity 0.4s ease, transform 0.4s ease;
          z-index: 2000; display: flex; align-items: center; gap: 10px;
        }
        #notificacion.mostrar { opacity: 1; transform: translateY(0); }
      `;
      document.head.appendChild(estilo);

      mensajeNotificacion = document.getElementById('mensajeNotificacion');
    }

    // Cambia el color de fondo según tipo de notificación
    if (tipo === 'error') {
      notificacion.style.background = '#e74c3c';  // rojo
    } else if (tipo === 'success') {
      notificacion.style.background = '#27ae60';  // verde
    } else {
      notificacion.style.background = '#2c3e50';  // azul oscuro por defecto
    }

    // Asigna el texto al span de mensaje
    mensajeNotificacion.textContent = mensajeTexto;

    // Reproduce el sonido de alerta
    alertaSonido.currentTime = 0;
    alertaSonido.play();

    // Muestra la notificación con animación y la oculta después de 4 segundos
    notificacion.classList.add('mostrar');
    setTimeout(() => {
      notificacion.classList.remove('mostrar');
    }, 4000);
  }

  /**
   * Carga los datos de sesión del usuario desde la API.
   * Redirige a login si no está autenticado.
   * Si está autenticado, almacena datos y carga expedientes.
   */
  fetch('/SistemaUIPE/api/session.php', { credentials: 'include' })
    .then(res => res.json())
    .then(data => {
      if (!data.logueado) {
        // Si no está logueado, redirigir a login (sin notificación)
        window.location.href = '/login.html';
        return;
      }

      // Guardar datos importantes de sesión para filtros y visualización
      rol_id = Number(data.rol_id);
      direccion_id = Number(data.direccion_id);
      nombre_usuario = `${data.nombre} ${data.apellidos || ''}`.trim();
      numero_empleado = data.numero_empleado;

      // Genera botones para filtrar expedientes según direcciones permitidas
      generarBotonesDirecciones();

      // Si es usuario (rol 1), solo puede ver su dirección, sino puede elegir todas
      direccionSeleccionada = (rol_id === 1) ? direccion_id : null;

      // Carga la tabla de expedientes con los filtros iniciales
      cargarExpedientes();
    })
    .catch(err => {
      // Error al obtener sesión, loguear en consola (sin notificación)
      console.error('Error al cargar sesión:', err);
    });

  // Listado fijo de direcciones que se usan para filtrar expedientes
  const direcciones = [
    { id: 1, nombre: "Jurídico" },
    { id: 2, nombre: "TI" },
    { id: 3, nombre: "Análisis" },
    { id: 4, nombre: "Administrativa" },
    { id: 5, nombre: "Transparencia" },
    { id: 6, nombre: "Archivo" }
  ];

  /**
   * Genera los botones para filtrar expedientes por dirección.
   * Si el rol es 1 (usuario), solo muestra el botón de su dirección.
   * Si es otro rol, muestra todos los botones.
   */
  function generarBotonesDirecciones() {
    contenedorBotones.innerHTML = '';
    if (rol_id === 1) {
      const dir = direcciones.find(d => d.id === direccion_id);
      if (dir) crearBotonDireccion(dir);
    } else {
      direcciones.forEach(dir => crearBotonDireccion(dir));
    }
  }

  /**
   * Crea un botón para una dirección específica y lo añade al contenedor.
   * @param {object} dir - Objeto con id y nombre de la dirección.
   */
  function crearBotonDireccion(dir) {
    const btn = document.createElement('button');
    btn.textContent = dir.nombre;
    btn.className = 'btnDireccion';
    btn.dataset.id = dir.id;

    // Evento al hacer click: filtra por esta dirección y recarga expedientes
    btn.addEventListener('click', () => {
      direccionSeleccionada = dir.id;
      paginaActual = 1;
      cargarExpedientes();
      marcarBotonActivo(btn);
      mostrarNotificacion(`Filtrado por: ${dir.nombre}`, 'info');
    });

    contenedorBotones.appendChild(btn);

    // Si esta dirección está seleccionada, marcarla activa
    if (direccionSeleccionada === dir.id) marcarBotonActivo(btn);
  }

  /**
   * Marca visualmente un botón como activo y desmarca los demás.
   * @param {HTMLElement} botonActivo - Botón que debe quedar activo.
   */
  function marcarBotonActivo(botonActivo) {
    contenedorBotones.querySelectorAll('button').forEach(btn => {
      btn.classList.toggle('activo', btn === botonActivo);
    });
  }

  /**
   * Formatea el tiempo restante para el plazo de conservación del expediente.
   * Calcula años, meses, días y horas restantes hasta que venza el expediente.
   * @param {string} fechaCierre - Fecha base para iniciar el plazo.
   * @param {string|number} plazo - Plazo en años.
   * @returns {string} Texto con tiempo restante o mensaje de vencido.
   */
  function formatoTiempoRestante(fechaCierre, plazo) {
    if (!fechaCierre || !plazo) return 'N/D';

    const cierre = new Date(fechaCierre);
    if (isNaN(cierre)) return 'N/D';

    // Fecha final sumando los años del plazo
    const final = new Date(cierre);
    final.setFullYear(final.getFullYear() + parseInt(plazo));

    // Diferencia en milisegundos
    const diff = final - new Date();
    if (diff <= 0) return '<span style="color:red;">Expediente vencido</span>';

    const minutosTotales = Math.floor(diff / (1000 * 60));
    const dias = Math.floor(minutosTotales / (60 * 24));
    const años = Math.floor(dias / 365);
    const meses = Math.floor((dias % 365) / 30);
    const diasRest = (dias % 365) % 30;
    const horas = Math.floor((minutosTotales % (60 * 24)) / 60);

    return `${años} años ${meses} meses ${diasRest} días ${horas} horas restantes`;
  }

  /**
   * Actualiza en la tabla el plazo restante de todos los expedientes visibles.
   */
  function actualizarPlazos() {
    document.querySelectorAll('.plazoRestante').forEach(td => {
      td.innerHTML = formatoTiempoRestante(td.dataset.fecha, td.dataset.plazo);
    });
  }

  /**
   * Solicita al backend la lista de expedientes según filtros y página.
   * Actualiza la tabla con los datos recibidos y configura botones para ver PDFs.
   */
  function cargarExpedientes() {
    mensaje.style.display = 'block';
    mensaje.textContent = 'Cargando expedientes...';
    clearInterval(intervalContador);

    const url = new URL('/SistemaUIPE/api/listar_expediente.php', window.location.origin);
    url.searchParams.append('page', paginaActual);
    if (direccionSeleccionada) url.searchParams.append('direccion_id', direccionSeleccionada);
    if (terminoBusqueda.trim()) url.searchParams.append('busqueda', terminoBusqueda.trim());

    fetch(url, { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        tablaBody.innerHTML = '';
        if (!data.success || !Array.isArray(data.expedientes) || data.expedientes.length === 0) {
          mensaje.textContent = 'No se encontraron expedientes.';
          mostrarNotificacion('No se encontraron expedientes.', 'error');
          return;
        }

        mensaje.textContent = `Mostrando página ${data.pagina}`;
        data.expedientes.forEach((exp, index) => {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td>${(paginaActual - 1) * 20 + index + 1}</td>
            <td>${exp.nombre_expediente}</td>
            <td>${exp.codigo_clasificacion}</td>
            <td>${exp.serie_subserie}</td>
            <td>${exp.ciclo_vida}</td>
            <td>${exp.responsable_directo}</td>
            <td>${exp.resumen}</td>
            <td>${exp.tipo_acceso}</td>
            <td class="plazoRestante" data-fecha="${exp.fecha_cierre}" data-plazo="${parseInt(exp.plazo_conservacion)}">
              ${formatoTiempoRestante(exp.fecha_cierre, exp.plazo_conservacion)}
            </td>
            <td>
              ${exp.tiene_permiso == 1
                ? `<button class="btnVerPDF" 
                    data-url="${exp.archivo_ruta}" 
                    data-id="${exp.id}" 
                    data-nombre="${nombre_usuario}" 
                    data-num="${numero_empleado}" 
                    data-permiso="1">Ver PDF</button>`
                : '<em>Sin permiso</em>'}
            </td>
          `;
          tablaBody.appendChild(tr);
        });

        // Agregar evento a cada botón "Ver PDF"
        tablaBody.querySelectorAll('.btnVerPDF').forEach(btn => {
          btn.addEventListener('click', () => {
            if (btn.dataset.permiso === '1') {
              mostrarModalPDF(btn.dataset.url, btn.dataset.nombre, btn.dataset.num);
              registrarHistorial(btn.dataset.id, 'consulta');
            } else {
              mostrarNotificacion('No tienes permiso para ver este PDF', 'error');
            }
          });
        });

        // Actualizar plazos cada 60 segundos
        intervalContador = setInterval(actualizarPlazos, 60000);
      })
      .catch(err => {
        mensaje.textContent = 'Error al cargar expedientes.';
        console.error(err);
        mostrarNotificacion('Error al cargar expedientes.', 'error');
      });
  }

  // Evento para búsqueda dinámica mientras se escribe
  if (inputBusqueda) {
    inputBusqueda.addEventListener('input', () => {
      terminoBusqueda = inputBusqueda.value;
      paginaActual = 1;
      cargarExpedientes();
    });
  }

  // Botón de página anterior: solo si no estamos en la primera página
  if (btnPrev) btnPrev.addEventListener('click', () => {
    if (paginaActual > 1) {
      paginaActual--;
      cargarExpedientes();
    }
  });

  // Botón de página siguiente: siempre avanza página y recarga
  if (btnNext) btnNext.addEventListener('click', () => {
    paginaActual++;
    cargarExpedientes();
  });

  /**
   * Muestra el modal para visualizar el PDF con marca de agua personalizada.
   * @param {string} urlPDF - URL del archivo PDF.
   * @param {string} nombreEmpleado - Nombre del usuario para marca.
   * @param {string} numEmpleado - Número de empleado para marca.
   */
  function mostrarModalPDF(urlPDF, nombreEmpleado, numEmpleado) {
  iframe.src = urlPDF + "#toolbar=0&navpanes=0&scrollbar=0";
  marca.innerHTML = '';

  const texto = `${nombreEmpleado} - ${numEmpleado}`;
  for (let f = 0; f < 3; f++) {
    for (let c = 0; c < 4; c++) {
      const span = document.createElement('span');
      span.textContent = texto;
      Object.assign(span.style, {
        position: 'absolute',
        top: `${(f + 0.5) * 33}%`,
        left: `${(c + 0.5) * 25}%`,
        transform: 'translate(-50%, -50%) rotate(-45deg)',
        color: 'rgba(50,50,100,0.4)',
        pointerEvents: 'none',
        userSelect: 'none',
        fontSize: '18px'
      });
      marca.appendChild(span);
    }
  }

  modal.classList.remove('oculto');
  modal.classList.add('mostrar');

  // Añadir clase en body para bloquear impresión visible
  document.body.classList.add('modal-abierto');

  // Cerrar modal si se hace click fuera del iframe (en el fondo)
  modal.addEventListener('click', function handler(e) {
    if (e.target === modal) {
      cerrarModalPDF();
      // Remover este mismo listener para evitar duplicados
      modal.removeEventListener('click', handler);
    }
  });

  // Bloquear clic derecho en el overlay del PDF
  if (overlay) {
    overlay.addEventListener('contextmenu', e => {
      e.preventDefault();
      mostrarNotificacion('El clic derecho está deshabilitado en este documento', 'error');
    });
  }
}

function cerrarModalPDF() {
  iframe.src = '';
  marca.innerHTML = '';
  modal.classList.remove('mostrar');
  modal.classList.add('oculto');

  // Quitar clase en body para permitir impresión normal
  document.body.classList.remove('modal-abierto');
}

  /**
   * Registra la acción realizada en el historial de la base de datos.
   * @param {number} expedienteId - ID del expediente afectado.
   * @param {string} accion - Tipo de acción ('consulta', 'descarga', etc).
   */
  function registrarHistorial(expedienteId, accion) {
    if (!expedienteId) return;
    fetch('api/registrar_historial.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expediente_id: expedienteId, accion }),
      credentials: 'include'
    }).catch(err => console.error('Error al registrar historial:', err));
  }

  // Bloquear teclas como F12, Ctrl+Shift+I, Ctrl+U, Ctrl+S, etc.
  document.addEventListener('keydown', function (e) {
    // Bloquea F12
    if (e.key === 'F12') {
      e.preventDefault();
      mostrarNotificacion('Función bloqueada', 'error');
    }

    // Bloquea Ctrl+Shift+I (Inspección)
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'i') {
      e.preventDefault();
      mostrarNotificacion('Función bloqueada', 'error');
    }

    // Bloquea Ctrl+U (Ver código fuente)
    if (e.ctrlKey && e.key.toLowerCase() === 'u') {
      e.preventDefault();
      mostrarNotificacion('Función bloqueada', 'error');
    }

    // Bloquea Ctrl+S (Guardar página)
    if (e.ctrlKey && e.key.toLowerCase() === 's') {
      e.preventDefault();
      mostrarNotificacion('Función bloqueada', 'error');
    }

    // Bloquea Ctrl+P (Imprimir)
    if (e.ctrlKey && e.key.toLowerCase() === 'p') {
      e.preventDefault();
      mostrarNotificacion('La impresión está deshabilitada', 'error');
    }
  });

  // Bloquea clic derecho en todo el documento
  document.addEventListener('contextmenu', function (e) {
    e.preventDefault();
    mostrarNotificacion('El clic derecho está deshabilitado', 'error');
  });

  // También se puede bloquear arrastrar o copiar texto
  document.addEventListener('copy', function (e) {
    e.preventDefault();
    mostrarNotificacion('Copiar está deshabilitado', 'error');
  });

  document.addEventListener('dragstart', function (e) {
    e.preventDefault();
    mostrarNotificacion('Arrastrar está deshabilitado', 'error');
  });


});
