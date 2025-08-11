<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);
header('Content-Type: application/json');

include '../conexion.php';

$id = intval($_GET['id'] ?? 0);

if ($id <= 0) {
    echo json_encode(['success' => false, 'mensaje' => 'ID inválido']);
    exit;
}

// Comenzar transacción
$mysqli->begin_transaction();

try {
    // Primero borrar datos relacionados en tablas dependientes
    // Ajusta estos deletes según las tablas que dependan de usuarios

    // Ejemplo tabla usuarios_sistemas
    $stmt1 = $mysqli->prepare("DELETE FROM usuarios_sistemas WHERE usuario_id = ?");
    if (!$stmt1) throw new Exception("Error en prepare usuarios_sistemas: " . $mysqli->error);
    $stmt1->bind_param("i", $id);
    $stmt1->execute();
    $stmt1->close();

    // Ejemplo tabla historial_busqueda
    $stmt2 = $mysqli->prepare("DELETE FROM historial_busqueda WHERE usuario_id = ?");
    if (!$stmt2) throw new Exception("Error en prepare historial_busqueda: " . $mysqli->error);
    $stmt2->bind_param("i", $id);
    $stmt2->execute();
    $stmt2->close();

    // Ahora sí eliminar usuario
    $stmt3 = $mysqli->prepare("DELETE FROM usuarios WHERE id = ?");
    if (!$stmt3) throw new Exception("Error en prepare usuarios: " . $mysqli->error);
    $stmt3->bind_param("i", $id);
    $stmt3->execute();

    if ($stmt3->affected_rows > 0) {
        $mysqli->commit();
        echo json_encode(['success' => true, 'mensaje' => 'Usuario eliminado correctamente']);
    } else {
        // No se encontró el usuario
        $mysqli->rollback();
        echo json_encode(['success' => false, 'mensaje' => 'No se encontró el usuario']);
    }
    $stmt3->close();

} catch (mysqli_sql_exception $ex) {
    $mysqli->rollback();

    $msgError = $ex->getMessage();

    // Detectar la tabla que causa el error FK
    $tablaRelacionada = "otra tabla";

    if (strpos($msgError, 'usuarios_sistemas') !== false) {
        $tablaRelacionada = 'usuarios_sistemas';
    } elseif (strpos($msgError, 'historial_busqueda') !== false) {
        $tablaRelacionada = 'historial_busqueda';
    } // Puedes agregar más elseif para otras tablas relacionadas

    echo json_encode([
        'success' => false,
        'mensaje' => "No se puede eliminar el usuario porque tiene datos relacionados en la tabla '$tablaRelacionada'. Elimine o desvincule esos datos primero."
    ]);
} catch (Exception $ex) {
    $mysqli->rollback();
    echo json_encode(['success' => false, 'mensaje' => $ex->getMessage()]);
}

$mysqli->close();
