<?php
header('Content-Type: application/json');
include '../conexion.php';

$query = "SELECT id, nombre, icono, ruta, estado FROM sistemas WHERE 1";
$result = $mysqli->query($query);

$sistemas = [];
while ($row = $result->fetch_assoc()) {
    $sistemas[] = $row;
}

echo json_encode($sistemas);
$mysqli->close();
?>
