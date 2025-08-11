<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

session_start();
header('Content-Type: application/json; charset=utf-8');

if (!isset($_SESSION['usuario'])) {
    http_response_code(401); // No autorizado
    echo json_encode(['success' => false, 'mensaje' => 'Sesión no iniciada']);
    exit;
}

// Solo permitir acceso a COORDINADORES (rol_id = 3)
if (!in_array($_SESSION['usuario']['rol_id'], [2, 3])) {
    http_response_code(403); // Prohibido
    echo json_encode([
        'success' => false,
        'mensaje' => 'Acceso denegado. Rol no autorizado',
        'rol_id' => $_SESSION['usuario']['rol_id']
    ]);
    exit;
}

require_once '../conexion.php';

$filtroUsuario = $_GET['usuario_id'] ?? null;
$filtroFecha   = $_GET['fecha'] ?? null;

$query = "SELECT h.id, u.nombre, u.num_empleado, h.accion, h.detalles,
                 h.fecha, h.ip, h.user_agent, 
                 COALESCE(e.nombre_expediente, '--') AS expediente
          FROM historial_busqueda h
          INNER JOIN usuarios u ON h.usuario_id = u.id
          LEFT JOIN expedientes e ON h.expediente_id = e.id
          WHERE 1=1";

$params = [];
$tipos  = '';

if ($filtroUsuario) {
    $query .= " AND h.usuario_id = ?";
    $params[] = $filtroUsuario;
    $tipos   .= 'i';
}

if ($filtroFecha) {
    $query .= " AND DATE(h.fecha) = ?";
    $params[] = $filtroFecha;
    $tipos   .= 's';
}

$query .= " ORDER BY h.fecha DESC";

$stmt = $mysqli->prepare($query);

if (!$stmt) {
    http_response_code(500);
    echo json_encode(['success' => false, 'mensaje' => 'Error en la preparación: ' . $mysqli->error]);
    exit;
}

if (!empty($params)) {
    $stmt->bind_param($tipos, ...$params);
}

$stmt->execute();
$result = $stmt->get_result();

$datos = [];
while ($row = $result->fetch_assoc()) {
    $datos[] = $row;
}

echo json_encode(['success' => true, 'historial' => $datos]);

$stmt->close();
$mysqli->close();
