<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

header('Content-Type: application/json');

// Conexión (ajusta según tu conexión)
include '../conexion.php';

$nombre = $_POST['nombre'] ?? '';
$icono = $_POST['icono'] ?? '';
$ruta = $_POST['ruta'] ?? '';

if (!$nombre || !$icono || !$ruta) {
    echo json_encode(["success" => false, "mensaje" => "Faltan datos requeridos"]);
    exit;
}

$nombre = $mysqli->real_escape_string($nombre);
$icono = $mysqli->real_escape_string($icono);
$ruta = $mysqli->real_escape_string($ruta);

$query = "INSERT INTO sistemas (nombre, icono, ruta, estado) VALUES ('$nombre', '$icono', '$ruta', 1)";

if ($mysqli->query($query)) {
    echo json_encode(["success" => true, "mensaje" => "Sistema creado correctamente"]);
} else {
    echo json_encode(["success" => false, "mensaje" => "Error al crear sistema: " . $mysqli->error]);
}

$mysqli->close();
