<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);
header('Content-Type: application/json');

include '../conexion.php';

$query = "SELECT id, nombre, num_empleado FROM usuarios";

$result = $mysqli->query($query);

if ($result) {
    $usuarios = $result->fetch_all(MYSQLI_ASSOC);
    echo json_encode($usuarios);
} else {
    echo json_encode(['error' => 'Error al consultar usuarios: ' . $mysqli->error]);
}

$mysqli->close();
?>
