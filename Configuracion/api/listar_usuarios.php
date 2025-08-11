<?php
header('Content-Type: application/json');
include '../conexion.php';

$query = "
SELECT 
    u.id,
    u.nombre,
    u.apellidos,
    u.num_empleado,
    d.nombre AS direccion,
    r.nombre AS rol
FROM usuarios u
JOIN direcciones d ON u.direccion_id = d.id
JOIN roles r ON u.rol_id = r.id
ORDER BY u.nombre ASC
";

$result = $mysqli->query($query);

$usuarios = [];
if ($result) {
    while ($row = $result->fetch_assoc()) {
        $usuarios[] = $row;
    }
    echo json_encode($usuarios);
} else {
    echo json_encode(["error" => "Error al obtener usuarios: " . $mysqli->error]);
}

$mysqli->close();
?>
