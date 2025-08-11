<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);
header('Content-Type: application/json');

include '../conexion.php';

$query = "
SELECT u.id, u.nombre, u.apellidos, u.curp, u.rfc, u.num_empleado,
       d.nombre AS direccion_nombre, r.nombre AS rol_nombre
FROM usuarios u
JOIN direcciones d ON u.direccion_id = d.id
JOIN roles r ON u.rol_id = r.id
";

$result = $mysqli->query($query);

if ($result) {
    $usuarios = $result->fetch_all(MYSQLI_ASSOC);
    echo json_encode($usuarios);
} else {
    echo json_encode(['error' => 'Error al consultar usuarios: ' . $mysqli->error]);
}

$mysqli->close();
?>
