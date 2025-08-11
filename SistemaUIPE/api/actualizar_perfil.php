<?php
session_start();
header('Content-Type: application/json');

if (!isset($_SESSION['usuario'])) {
  echo json_encode(['success' => false, 'mensaje' => 'No has iniciado sesión.']);
  exit;
}

require '../conexion.php'; // Asegúrate de que esta ruta sea correcta

$nombre = $_POST['nombre'] ?? '';
$apellidos = $_POST['apellidos'] ?? '';
$actual = $_POST['actual'] ?? '';
$nueva = $_POST['nueva'] ?? '';
$confirmar = $_POST['confirmar'] ?? '';
$num_empleado = $_SESSION['usuario']['num_empleado'];

if (empty($nombre) || empty($apellidos)) {
  echo json_encode(['success' => false, 'mensaje' => 'Nombre y apellidos son obligatorios.']);
  exit;
}

// Actualizar nombre y apellidos
$stmt = $conn->prepare("UPDATE usuarios SET nombre = ?, apellidos = ? WHERE num_empleado = ?");
$stmt->bind_param("sss", $nombre, $apellidos, $num_empleado);
$stmt->execute();
$stmt->close();

// Actualizar contraseña solo si se quiere cambiar
if (!empty($actual) && !empty($nueva) && !empty($confirmar)) {
  if ($nueva !== $confirmar) {
    echo json_encode(['success' => false, 'mensaje' => 'La nueva contraseña no coincide.']);
    exit;
  }

  $stmt = $conn->prepare("SELECT contrasena FROM usuarios WHERE num_empleado = ?");
  $stmt->bind_param("s", $num_empleado);
  $stmt->execute();
  $stmt->bind_result($contrasenaHash);
  $stmt->fetch();
  $stmt->close();

  if (!password_verify($actual, $contrasenaHash)) {
    echo json_encode(['success' => false, 'mensaje' => 'Contraseña actual incorrecta.']);
    exit;
  }

  $nuevaHash = password_hash($nueva, PASSWORD_DEFAULT);
  $stmt = $conn->prepare("UPDATE usuarios SET contrasena = ? WHERE num_empleado = ?");
  $stmt->bind_param("ss", $nuevaHash, $num_empleado);
  $stmt->execute();
  $stmt->close();
}

// Actualizar sesión
$_SESSION['usuario']['nombre'] = $nombre;
$_SESSION['usuario']['apellidos'] = $apellidos;

echo json_encode(['success' => true]);
