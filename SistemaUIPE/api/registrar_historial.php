<?php
session_start();
header('Content-Type: application/json');
include '../conexion.php';

// Solo usuarios autenticados pueden registrar historial
if (!isset($_SESSION['usuario'])) {
    echo json_encode(['success' => false, 'mensaje' => 'No autenticado']);
    exit;
}

$usuario_id = $_SESSION['usuario']['id'];

$data = json_decode(file_get_contents('php://input'), true);

// Validar acción permitida incluyendo 'login' y 'logout'
$acciones_permitidas = ['consulta', 'descarga', 'modificacion', 'registro', 'login', 'logout'];

if (!isset($data['accion']) || !in_array($data['accion'], $acciones_permitidas)) {
    echo json_encode(['success' => false, 'mensaje' => 'Acción no permitida']);
    exit;
}

// expediente_id será 0 para login y logout
$expediente_id = isset($data['expediente_id']) ? (int)$data['expediente_id'] : 0;
if (in_array($data['accion'], ['login', 'logout'])) {
    $expediente_id = 0;
}

$accion = $data['accion'];

$stmt = $mysqli->prepare("INSERT INTO historial_busqueda (usuario_id, expediente_id, accion) VALUES (?, ?, ?)");
if (!$stmt) {
    echo json_encode(['success' => false, 'mensaje' => 'Error en la preparación: ' . $mysqli->error]);
    exit;
}

$stmt->bind_param('iis', $usuario_id, $expediente_id, $accion);
$execute = $stmt->execute();

if ($execute) {
    echo json_encode(['success' => true, 'mensaje' => 'Historial registrado correctamente']);
} else {
    echo json_encode(['success' => false, 'mensaje' => 'Error al registrar historial']);
}

$stmt->close();
$mysqli->close();
