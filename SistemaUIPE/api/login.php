<?php
session_set_cookie_params([
  'path' => '/',
  'secure' => false,
  'httponly' => true,
  'samesite' => 'Lax'
]);

session_start();
header('Content-Type: application/json');
include '../conexion.php';
include 'funciones_historial.php'; // Usamos la función directamente

ini_set('display_errors', 1);
error_reporting(E_ALL);

$num_empleado = $_POST['num_empleado'] ?? '';
$password = $_POST['password'] ?? '';

if (!$num_empleado || !$password) {
  echo json_encode(['success' => false, 'mensaje' => 'Campos incompletos']);
  exit;
}

$stmt = $mysqli->prepare("SELECT id, nombre, apellidos, contrasena, rol_id, direccion_id FROM usuarios WHERE num_empleado = ?");
$stmt->bind_param("s", $num_empleado);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 1) {
  $usuario = $result->fetch_assoc();

  if (password_verify($password, $usuario['contrasena'])) {
    $_SESSION['usuario'] = [
      'id' => $usuario['id'],
      'nombre' => $usuario['nombre'],
      'apellidos' => $usuario['apellidos'],
      'num_empleado' => $num_empleado,
      'rol_id' => $usuario['rol_id'],
      'direccion_id' => $usuario['direccion_id']
    ];

    registrarHistorial($mysqli, $usuario['id'], 0, 'login'); // ✅ Historial login
    echo json_encode(['success' => true, 'mensaje' => 'Bienvenido', 'redirect' => '../Escritorio/index.html']);
  } else {
    echo json_encode(['success' => false, 'mensaje' => 'Contraseña incorrecta']);
  }
} else {
  echo json_encode(['success' => false, 'mensaje' => 'Usuario no encontrado']);
}

$stmt->close();
$mysqli->close();
?>
