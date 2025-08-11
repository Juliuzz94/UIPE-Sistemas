<?php
session_set_cookie_params([
  'path' => '/',
  'secure' => false,
  'httponly' => true,
  'samesite' => 'Lax'
]);

session_start();

include '../conexion.php';
include 'funciones_historial.php';

if (isset($_SESSION['usuario'])) {
  error_log("Registrando logout de usuario id: " . $_SESSION['usuario']['id']);
  registrarHistorial($mysqli, $_SESSION['usuario']['id'], 0, 'logout');
}

$_SESSION = [];

if (ini_get("session.use_cookies")) {
  $params = session_get_cookie_params();
  setcookie(session_name(), '', time() - 42000,
    $params["path"], $params["domain"] ?? '',
    $params["secure"], $params["httponly"]
  );
}

session_destroy();

header('Content-Type: application/json');
echo json_encode([
  'success' => true,
  'mensaje' => 'Sesión cerrada correctamente'
]);
