document.addEventListener('DOMContentLoaded', async () => {
  const loader = document.getElementById("loader");
  const sidebar = document.getElementById('sidebar');
  const sidebarItems = sidebar.querySelectorAll('ul li');
  const cards = document.querySelectorAll('.card');
  const welcomeMessage = document.getElementById("welcomeMessage");

  // Función para mostrar modal de acceso denegado
  function mostrarModalPermiso() {
    const modal = document.getElementById("modalPermiso");
    modal.style.display = "flex";
  }

  // Cerrar modal al hacer clic en el botón o fuera del contenido
  const modal = document.getElementById("modalPermiso");
  document.getElementById("cerrarModal").addEventListener("click", () => {
    modal.style.display = "none";
  });
  window.addEventListener("click", (e) => {
    if (e.target === modal) modal.style.display = "none";
  });

  // Validar sesión
  try {
    const res = await fetch('api/session.php');
    const data = await res.json();

    if (!data.logueado) {
      alert("Debes iniciar sesión en el SIA para acceder al Escritorio.");
      window.location.href = "login.html";
      return;
    }

    window.nombreCompleto = data.nombre + " " + data.apellidos;
    welcomeMessage.textContent = `Bienvenido, ${window.nombreCompleto}`;

  } catch (error) {
    console.error("Error validando sesión:", error);
    alert("No se pudo validar la sesión.");
    window.location.href = "login.html";
    return;
  }

  // Inicializar partículas
  particlesJS("particles-js", {
    particles: {
      number: { value: 70 },
      color: { value: "#C9B39E" },
      shape: { type: "circle" },
      opacity: { value: 0.5 },
      size: { value: 3 },
      line_linked: {
        enable: true,
        distance: 120,
        color: "#C9B39E",
        opacity: 0.4,
        width: 1
      },
      move: { enable: true, speed: 2 }
    }
  });

  // Toggle Sidebar
  const btnToggleSidebar = document.getElementById('btnToggleSidebar');
  btnToggleSidebar.addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
  });

  // Función para seleccionar sistema
  function seleccionarSistema(sistema) {
    sidebarItems.forEach(item =>
      item.classList.toggle('active', item.dataset.sistema === sistema)
    );
    cards.forEach(card =>
      card.classList.toggle('activo', card.dataset.sistema === sistema)
    );

    console.log("Sistema seleccionado:", sistema);

    if (sistema === "sia") {
      loader.style.display = "flex";
      loader.querySelector("p").textContent = "Abriendo SIA...";
      setTimeout(() => {
        window.location.href = "../SistemaUIPE/listaexpediente.html";
      }, 1500);
    } else if (sistema === "configuracion") {
      if (window.nombreCompleto === "Julio Cesar Espinosa Ramos") {
        loader.style.display = "flex";
        loader.querySelector("p").textContent = "Abriendo Configuración...";
        setTimeout(() => {
          window.location.href = "../Configuracion/configuracion.html";
        }, 1500);
      } else {
        mostrarModalPermiso();
      }
    } else {
      mostrarModalPermiso();
    }
  }

  // Eventos
  sidebarItems.forEach(item =>
    item.addEventListener('click', () => seleccionarSistema(item.dataset.sistema))
  );
  cards.forEach(card =>
    card.addEventListener('click', () => seleccionarSistema(card.dataset.sistema))
  );

  // Renderizar íconos Lucide
  lucide.createIcons();
});
