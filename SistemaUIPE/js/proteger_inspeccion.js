function mostrarToast(mensaje, duracion = 4000) {
  const toast = document.getElementById('toastAlert');
  toast.textContent = mensaje;
  toast.classList.add('visible');

  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => {
    toast.classList.remove('visible');
  }, duracion);
}

// Ejemplo de uso con bloqueo de teclas:
document.addEventListener('keydown', (e) => {
  const key = e.key.toUpperCase();

  // Bloquear F12
  if (key === 'F12') {
    e.preventDefault();
    mostrarToast('Tecla F12 bloqueada. Se notificará al administrador.');
    return;
  }

  // Bloquear combinaciones Ctrl+Shift+[I, J, C]
  if (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(key)) {
    e.preventDefault();
    mostrarToast('Combinación de teclas bloqueada. Se notificará al administrador.');
    return;
  }

  // Bloquear combinaciones Ctrl+U, Ctrl+P
  if (e.ctrlKey && ['U', 'P'].includes(key)) {
    e.preventDefault();
    mostrarToast(key === 'U' ? 'Ver código fuente bloqueado. Se notificará al administrador.' : 'Imprimir bloqueado. Se notificará al administrador.');
    return;
  }

  // Bloquear Imprimir pantalla (PrtSc)
  if (key === 'PRINTSCREEN') {
    e.preventDefault();
    mostrarToast('Imprimir pantalla bloqueado. Se notificará al administrador.');
    return;
  }
});

// Bloquear clic derecho
document.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  mostrarToast('Clic derecho deshabilitado. Se notificará al administrador.');
});
