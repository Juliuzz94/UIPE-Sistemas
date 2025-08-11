document.addEventListener("DOMContentLoaded", () => {
 
  // DASHBOARD: Obtener datos
  fetch("api/datos_dashboard.php")
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return response.json();
    })
    .then((data) => {
      // Mostrar datos en tarjetas
      document.getElementById("totalExpedientes").textContent = data.total_expedientes || 0;
      document.getElementById("totalUsuarios").textContent = data.total_usuarios || 0;

      // Mostrar gráfico
      const chartPreview = document.getElementById("chartPreview");
      const chartLarge = document.getElementById("chartLarge");

      if (chartPreview && chartLarge) {

        // Mapa fijo de colores por Dirección
        const colorPorDireccion = {
          "Dirección Jurídica y de Procesos Legales": "#800000", // vino
          "Dirección de TIC": "#006400", // verde oscuro
          "Dirección de Análisis Patrimonial Económico y Fiscal": "#1E90FF", // azul
          "Unidad Administrativa": "#FF8C00", // naranja
          "Unidad de Transparencia": "#8A2BE2", // morado
          "Coordinación de Archivo": "#2F4F4F" // gris oscuro
        };

        const obtenerColor = (direccion) => {
          return colorPorDireccion[direccion] || "#CCCCCC"; // gris si no está en el mapa
        };

        const labels = (data.por_direccion || []).map(item => item.direccion);
        const values = (data.por_direccion || []).map(item => item.total);
        const colors = labels.map(dir => obtenerColor(dir));

        const config = {
          type: "bar",
          data: {
            labels,
            datasets: [{
              label: "Expedientes",
              data: values,
              backgroundColor: colors,
              borderRadius: 6
            }]
          },
          options: {
            responsive: true,
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: ctx => `${ctx.raw} expediente(s)`
                }
              }
            },
            scales: {
              y: { beginAtZero: true }
            }
          }
        };

        // Instanciar gráficas
        new Chart(chartPreview.getContext("2d"), config);
        new Chart(chartLarge.getContext("2d"), config);
      }
    })
    .catch((error) => {
      console.error("Error al cargar datos del dashboard:", error);
    });

  // Modal de gráfica
  const btnAbrirGrafica = document.getElementById("btnAbrirGrafica");
  const btnCerrarGrafica = document.getElementById("btnCerrarGrafica");
  const modalGrafica = document.getElementById("modalGrafica");

  if (btnAbrirGrafica && btnCerrarGrafica && modalGrafica) {
    btnAbrirGrafica.addEventListener("click", () => {
      modalGrafica.style.display = "flex";
    });

    btnCerrarGrafica.addEventListener("click", () => {
      modalGrafica.style.display = "none";
    });

    window.addEventListener("click", (e) => {
      if (e.target === modalGrafica) {
        modalGrafica.style.display = "none";
      }
    });
  }

  // LLENAR SELECT DE AÑOS DINÁMICAMENTE
  const selectAnio = document.getElementById("selectAnio");
  if (selectAnio) {
    fetch("api/obtener_anios.php")
      .then((response) => {
        if (!response.ok) throw new Error("No se pudo obtener los años");
        return response.json();
      })
      .then((anios) => {
        const currentYear = new Date().getFullYear();

        anios.forEach((anio) => {
          const option = document.createElement("option");
          option.value = anio;
          option.textContent = anio;
          if (parseInt(anio) === currentYear) {
            option.selected = true;
          }
          selectAnio.appendChild(option);
        });
      })
      .catch((error) => {
        console.error("Error al llenar el select de años:", error);
      });
  }
});
