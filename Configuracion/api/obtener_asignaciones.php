<?php
header('Content-Type: application/json');
include '../conexion.php';

$usuario_id = $_GET['usuario_id'] ?? null;

if (!$usuario_id) {
    echo json_encode([]);
    exit;
}

$query = "SELECT sistema_id FROM usuarios_sistemas WHERE usuario_id = ?";
$stmt = $mysqli->prepare($query);
$stmt->bind_param("i", $usuario_id);
$stmt->execute();
$result = $stmt->get_result();

$asignados = [];
while ($row = $result->fetch_assoc()) {
    $asignados[] = (int)$row['sistema_id']; // 👈 fuerza a entero
}

echo json_encode($asignados);

$stmt->close();
$mysqli->close();
?>
