<?php
header('Content-Type: application/json');
include '../conexion.php';

$id = $_POST['id'] ?? null;
$estado = $_POST['estado'] ?? null;

if (!$id || !isset($estado)) {
    echo json_encode(['success' => false, 'mensaje' => 'Faltan parámetros']);
    exit;
}

// Asegurarse que estado es 0 o 1
$estado = ($estado == '1' || $estado === 1) ? 1 : 0;

$stmt = $mysqli->prepare("UPDATE sistemas SET estado = ? WHERE id = ?");
$stmt->bind_param("ii", $estado, $id);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'mensaje' => 'Estado actualizado correctamente']);
} else {
    echo json_encode(['success' => false, 'mensaje' => 'Error al actualizar estado']);
}

$stmt->close();
$mysqli->close();
?>
