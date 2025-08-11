<?php
header('Content-Type: application/json');
include '../conexion.php';

$usuario_id = $_GET['usuario_id'] ?? null;
if (!$usuario_id) {
    echo json_encode([]);
    exit;
}

$query = "SELECT sistema_id FROM usuarios_sistemas WHERE usuario_id = $usuario_id";
$result = $mysqli->query($query);

$asignados = [];
while ($row = $result->fetch_assoc()) {
    $asignados[] = $row;
}

echo json_encode($asignados);
$mysqli->close();
?>
