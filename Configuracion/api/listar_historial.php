<?php
header('Content-Type: application/json');
include '../conexion.php';

$usuario_id = $_GET['usuario_id'] ?? null;
$fecha = $_GET['fecha'] ?? null;

$sql = "SELECT h.id, u.nombre AS usuario_nombre, u.apellidos AS usuario_apellidos, s.nombre AS sistema_nombre, h.fecha 
        FROM historial_accesos h
        INNER JOIN usuarios u ON h.usuario_id = u.id
        INNER JOIN sistemas s ON h.sistema_id = s.id
        WHERE 1=1";

$params = [];
$types = '';

if ($usuario_id) {
    $sql .= " AND h.usuario_id = ?";
    $params[] = $usuario_id;
    $types .= 'i';
}

if ($fecha) {
    $sql .= " AND DATE(h.fecha) = ?";
    $params[] = $fecha;
    $types .= 's';
}

$sql .= " ORDER BY h.fecha DESC";

$stmt = $mysqli->prepare($sql);

if ($params) {
    $stmt->bind_param($types, ...$params);
}

$stmt->execute();
$result = $stmt->get_result();

$historial = [];
while ($row = $result->fetch_assoc()) {
    $historial[] = [
        'id' => $row['id'],
        'usuario_nombre' => $row['usuario_nombre'] . ' ' . $row['usuario_apellidos'],
        'sistema_nombre' => $row['sistema_nombre'],
        'fecha' => $row['fecha']
    ];
}

echo json_encode($historial);

$mysqli->close();
?>
