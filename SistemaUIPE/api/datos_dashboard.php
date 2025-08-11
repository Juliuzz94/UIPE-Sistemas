<?php
header('Content-Type: application/json');
require_once '../conexion.php'; // Salimos de la carpeta /api para incluir la conexión

$data = [];

// Total de usuarios
$sql = "SELECT COUNT(*) AS total_usuarios FROM usuarios";
$result = $mysqli->query($sql);
$data['total_usuarios'] = $result ? $result->fetch_assoc()['total_usuarios'] : 0;

// Total de expedientes
$sql2 = "SELECT COUNT(*) AS total_expedientes FROM expedientes";
$result2 = $mysqli->query($sql2);
$data['total_expedientes'] = $result2 ? $result2->fetch_assoc()['total_expedientes'] : 0;

// Expedientes por dirección
$sql3 = "SELECT d.nombre AS direccion, COUNT(e.id) AS total
         FROM expedientes e
         INNER JOIN direcciones d ON e.direccion_id = d.id
         GROUP BY e.direccion_id";
$result3 = $mysqli->query($sql3);

$data['por_direccion'] = [];
if ($result3) {
    while ($fila = $result3->fetch_assoc()) {
        $data['por_direccion'][] = $fila;
    }
}

echo json_encode($data);
?>
