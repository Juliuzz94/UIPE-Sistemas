<?php
include '../conexion.php'; // re hashig pasword

// La nueva contraseña en texto plano
$nuevaPassword = 'UIPE1234';

// Generar el hash seguro de la nueva contraseña
$hashPassword = password_hash($nuevaPassword, PASSWORD_DEFAULT);

if (!$hashPassword) {
    die("Error al generar hash de la contraseña.");
}

// Actualizar todas las contraseñas en la tabla usuarios
$sql = "UPDATE usuarios SET contrasena = ?";

$stmt = $mysqli->prepare($sql);
if (!$stmt) {
    die("Error en la preparación de la consulta: " . $mysqli->error);
}

$stmt->bind_param('s', $hashPassword);

if ($stmt->execute()) {
    echo "Contraseñas actualizadas correctamente.";
} else {
    echo "Error al actualizar contraseñas: " . $stmt->error;
}

$stmt->close();
$mysqli->close();
?>
