<?php
include '../conexion.php';

try {
    $sql = "SELECT DISTINCT YEAR(fecha_registro) AS anio FROM expedientes ORDER BY anio DESC";
    $stmt = $conn->query($sql);
    $anios = $stmt->fetchAll(PDO::FETCH_COLUMN);
    echo json_encode($anios);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Error al obtener los años: ' . $e->getMessage()]);
}
?>
