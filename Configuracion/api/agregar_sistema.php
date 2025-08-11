<?php
header('Content-Type: application/json');
include '../conexion.php';

$data = json_decode(file_get_contents("php://input"), true);

$nombre = trim($data['nombre'] ?? '');
$icono = trim($data['icono'] ?? '');
$ruta = trim($data['ruta'] ?? '');

if ($nombre === '') {
    echo json_encode(["success" => false, "mensaje" => "El nombre del sistema es obligatorio"]);
    exit;
}

// Evitar duplicados
$stmt_check = $mysqli->prepare("SELECT id FROM sistemas WHERE nombre = ?");
$stmt_check->bind_param("s", $nombre);
$stmt_check->execute();
$stmt_check->store_result();

if ($stmt_check->num_rows > 0) {
    echo json_encode(["success" => false, "mensaje" => "Ya existe un sistema con ese nombre"]);
    exit;
}

// Insertar nuevo sistema
$stmt = $mysqli->prepare("INSERT INTO sistemas (nombre, icono, ruta, estado) VALUES (?, ?, ?, 1)");
$stmt->bind_param("sss", $nombre, $icono, $ruta);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "mensaje" => "Sistema agregado correctamente"]);
} else {
    echo json_encode(["success" => false, "mensaje" => "Error al agregar el sistema"]);
}

$mysqli->close();
?>
