<?php
$host = "127.0.0.1:3307"; 
$usuario = "root";
$contrasena = "";
$base_datos = "archivo";

$mysqli = new mysqli($host, $usuario, $contrasena, $base_datos);

if ($mysqli->connect_error) {
    die(json_encode(['error' => 'Error de conexión: ' . $mysqli->connect_error]));
}
?>
