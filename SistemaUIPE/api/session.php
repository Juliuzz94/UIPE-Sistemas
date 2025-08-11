<?php
// Mostrar errores para depurar
ini_set('display_errors', 1);
error_reporting(E_ALL);

session_set_cookie_params([
  'path' => '/',
  'secure' => false,
  'httponly' => true,
  'samesite' => 'Lax'
]);

session_start();

// ✅ Solo imprime JSON si se accede directamente por URL (no cuando se hace include/require)
if (basename($_SERVER['SCRIPT_FILENAME']) === basename(__FILE__)) {
  header('Content-Type: application/json');

  if (isset($_SESSION['usuario'])) {
    echo json_encode([
      'logueado' => true,
      'nombre' => $_SESSION['usuario']['nombre'] ?? '',
      'apellidos' => $_SESSION['usuario']['apellidos'] ?? '',
      'numero_empleado' => $_SESSION['usuario']['num_empleado'] ?? '',
      'rol_id' => $_SESSION['usuario']['rol_id'] ?? null,
      'direccion_id' => $_SESSION['usuario']['direccion_id'] ?? null
    ]);
  } else {
    echo json_encode(['logueado' => false]);
  }

  exit; // Solo cuando se accede directamente
}
