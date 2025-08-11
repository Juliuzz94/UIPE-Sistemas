<?php
session_start();
header('Content-Type: application/json');
include '../conexion.php';
require_once 'funciones_historial.php'; // ✅ Incluimos la función para registrar en historial

if (!isset($_SESSION['usuario'])) {
    echo json_encode(['success' => false, 'mensaje' => 'No autenticado']);
    exit;
}

$id = $_SESSION['usuario']['id'];
$nombre = trim($_POST['nombre'] ?? '');
$apellidos = trim($_POST['apellidos'] ?? '');
$conActual = $_POST['actual'] ?? '';
$conNueva = $_POST['nueva'] ?? '';
$conConfirmar = $_POST['confirmar'] ?? '';

if (!$nombre || !$apellidos) {
    echo json_encode(['success' => false, 'mensaje' => 'Nombre y apellidos requeridos']);
    exit;
}

// Variable para registrar los cambios en detalles
$detalles = "Actualizó perfil. ";

if (!empty($conNueva)) {
    // Validar contraseña actual
    $stmt = $mysqli->prepare("SELECT contrasena FROM usuarios WHERE id = ?");
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $res = $stmt->get_result();
    $user = $res->fetch_assoc();

    if (!$user || !password_verify($conActual, $user['contrasena'])) {
        echo json_encode(['success' => false, 'mensaje' => 'Contraseña actual incorrecta']);
        exit;
    }

    if ($conNueva !== $conConfirmar) {
        echo json_encode(['success' => false, 'mensaje' => 'La nueva contraseña no coincide con la confirmación']);
        exit;
    }

    $hash = password_hash($conNueva, PASSWORD_DEFAULT);
    $stmt = $mysqli->prepare("UPDATE usuarios SET nombre = ?, apellidos = ?, contrasena = ? WHERE id = ?");
    $stmt->bind_param("sssi", $nombre, $apellidos, $hash, $id);

    $detalles .= "Nombre: '$nombre', Apellidos: '$apellidos', Contraseña cambiada";
} else {
    $stmt = $mysqli->prepare("UPDATE usuarios SET nombre = ?, apellidos = ? WHERE id = ?");
    $stmt->bind_param("ssi", $nombre, $apellidos, $id);

    $detalles .= "Nombre: '$nombre', Apellidos: '$apellidos'";
}

// Ejecutar actualización
if ($stmt->execute()) {
    // Actualizar sesión
    $_SESSION['usuario']['nombre'] = $nombre;
    $_SESSION['usuario']['apellidos'] = $apellidos;

    // Registrar acción en historial
    registrarHistorial($mysqli, $id, 0, 'perfil', $detalles);

    echo json_encode(['success' => true, 'mensaje' => 'Perfil actualizado :)']);
} else {
    echo json_encode(['success' => false, 'mensaje' => 'Error al actualizar perfil :(']);
}

$stmt->close();
$mysqli->close();
