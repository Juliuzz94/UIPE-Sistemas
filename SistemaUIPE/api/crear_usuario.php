<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);
header('Content-Type: application/json');

// ✅ Control de sesión y rol
require_once 'verificar_rol.php';
verificarRol(3); // Solo COORDINADOR puede crear usuarios

include '../conexion.php';

// Recibir datos del formulario
$nombre        = trim($_POST['nombre'] ?? '');
$apellidos     = trim($_POST['apellidos'] ?? '');
$curp          = trim($_POST['curp'] ?? '');
$rfc           = trim($_POST['rfc'] ?? '');
$num_empleado  = trim($_POST['num_empleado'] ?? '');
$direccion_id  = intval($_POST['direccion_id'] ?? 0);
$rol_id        = intval($_POST['rol_id'] ?? 0);
$contrasena_raw = $_POST['contrasena'] ?? '';

if (!$nombre || !$apellidos || !$curp || !$rfc || !$num_empleado || !$direccion_id || !$rol_id || !$contrasena_raw) {
    echo json_encode(['success' => false, 'mensaje' => 'Todos los campos son obligatorios']);
    exit;
}

// Encriptar la contraseña
$contrasena = password_hash($contrasena_raw, PASSWORD_DEFAULT);

// Preparar consulta
$stmt = $mysqli->prepare("
    INSERT INTO usuarios 
    (nombre, apellidos, curp, rfc, num_empleado, direccion_id, rol_id, contrasena) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
");

if (!$stmt) {
    echo json_encode(['success' => false, 'mensaje' => 'Error en la preparación: ' . $mysqli->error]);
    exit;
}

// Enlazar y ejecutar
$stmt->bind_param("sssssiis", $nombre, $apellidos, $curp, $rfc, $num_empleado, $direccion_id, $rol_id, $contrasena);
$stmt->execute();

if ($stmt->affected_rows > 0) {
    echo json_encode(['success' => true, 'mensaje' => 'Usuario registrado con éxito']);
} else {
    echo json_encode(['success' => false, 'mensaje' => 'No se pudo registrar el usuario']);
}

$stmt->close();
$mysqli->close();
?>
