<?php
// Mostrar errores para debug (quitar en producción)
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

header('Content-Type: application/json');

// Ajusta la ruta real a conexion.php
require_once __DIR__ . "/../../conexion.php";

// Leer el JSON enviado
$inputJSON = file_get_contents("php://input");

// Guardar en archivo para debug (opcional)
file_put_contents(__DIR__ . "/debug_input.txt", $inputJSON);

$input = json_decode($inputJSON, true);

if ($input === null) {
    echo json_encode([
        "success" => false,
        "mensaje" => "JSON inválido o vacío",
        "debug_input" => $inputJSON
    ]);
    exit;
}

if (!isset($input["usuario_id"]) || empty($input["usuario_id"])) {
    echo json_encode([
        "success" => false,
        "mensaje" => "Usuario no especificado",
        "debug_input" => json_encode($input)
    ]);
    exit;
}

$usuario_id = intval($input["usuario_id"]);
$sistemas = $input["sistemas"] ?? [];

try {
    // Validar conexión
    if (!$mysqli) throw new Exception("Conexión a BD no disponible");

    // Eliminar asignaciones anteriores
    $stmt = $mysqli->prepare("DELETE FROM usuarios_sistemas WHERE usuario_id = ?");
    if (!$stmt) throw new Exception("Error en prepare DELETE: " . $mysqli->error);
    $stmt->bind_param("i", $usuario_id);
    $stmt->execute();

    // Insertar nuevas asignaciones si hay
    if (!empty($sistemas)) {
        $stmtInsert = $mysqli->prepare("INSERT INTO usuarios_sistemas (usuario_id, sistema_id) VALUES (?, ?)");
        if (!$stmtInsert) throw new Exception("Error en prepare INSERT: " . $mysqli->error);

        foreach ($sistemas as $sis) {
            $sis_id = intval($sis);
            $stmtInsert->bind_param("ii", $usuario_id, $sis_id);
            $stmtInsert->execute();
        }
        $stmtInsert->close();
    }

    $stmt->close();

    echo json_encode([
        "success" => true,
        "mensaje" => "Asignaciones guardadas correctamente"
    ]);
} catch (Exception $e) {
    echo json_encode([
        "success" => false,
        "mensaje" => "Error al guardar asignaciones: " . $e->getMessage()
    ]);
}
