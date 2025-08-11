<?php
session_start();

// Incluir conexión usando ruta absoluta con __DIR__
require_once __DIR__ . "/../conexion.php";

// Verificar sesión
if (!isset($_SESSION['usuario_id'])) {
    http_response_code(401);
    echo json_encode(["error" => "No autorizado"]);
    exit;
}

$usuario_id = $_SESSION['usuario_id'];

try {
    $sql = "
        SELECT s.id, s.nombre, s.icono, s.ruta
        FROM sistemas s
        INNER JOIN asignaciones a ON s.id = a.sistema_id
        WHERE a.usuario_id = :usuario_id
          AND s.estado = 1
        ORDER BY s.nombre ASC
    ";

    $stmt = $pdo->prepare($sql);
    $stmt->execute(["usuario_id" => $usuario_id]);
    $sistemas = $stmt->fetchAll(PDO::FETCH_ASSOC);

    header("Content-Type: application/json; charset=utf-8");
    echo json_encode($sistemas);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Error en la consulta: " . $e->getMessage()]);
}
