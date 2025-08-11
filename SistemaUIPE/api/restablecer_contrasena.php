<?php
header('Content-Type: application/json');
error_reporting(E_ALL);
ini_set('display_errors', 1);

include '../conexion.php';

// Leer JSON recibido desde JavaScript
$data = json_decode(file_get_contents('php://input'), true);

// Validar estructura de datos
$id = isset($data['id']) ? intval($data['id']) : 0;
$contrasena = trim($data['contrasena'] ?? '');

if ($id <= 0 || empty($contrasena)) {
    echo json_encode(['success' => false, 'mensaje' => 'Datos incompletos o inválidos']);
    exit;
}

// Encriptar contraseña
$hash = password_hash($contrasena, PASSWORD_DEFAULT);

// Preparar consulta
$stmt = $mysqli->prepare("UPDATE usuarios SET contrasena = ? WHERE id = ?");
if (!$stmt) {
    echo json_encode(['success' => false, 'mensaje' => 'Error en la preparación: ' . $mysqli->error]);
    exit;
}

$stmt->bind_param("si", $hash, $id);
$stmt->execute();

if ($stmt->affected_rows > 0) {
    echo json_encode(['success' => true, 'mensaje' => 'Contraseña actualizada correctamente']);
} else {
    echo json_encode(['success' => false, 'mensaje' => 'No se actualizó la contraseña. Verifica que el ID exista.']);
}

$stmt->close();
$mysqli->close();
?>
