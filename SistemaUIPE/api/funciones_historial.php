<?php
// funciones_historial.php

/**
 * Registra una acción en el historial del sistema
 *
 * @param mysqli $mysqli        Conexión MySQLi
 * @param int    $usuario_id    ID del usuario que realiza la acción
 * @param int    $expediente_id ID del expediente (0 si no aplica)
 * @param string $accion        Tipo de acción (consulta, descarga, modificacion, registro, login, logout, perfil)
 * @param string $detalles      Información adicional (opcional)
 * @return bool                 True si se registró correctamente, False si hubo error
 */
function registrarHistorial($mysqli, $usuario_id, $expediente_id, $accion, $detalles = null) {
    // Lista de acciones válidas
    $acciones_permitidas = ['consulta', 'descarga', 'modificacion', 'registro', 'login', 'logout', 'perfil'];

    // Validar acción
    if (!in_array($accion, $acciones_permitidas)) {
        error_log("Acción no permitida en historial: $accion");
        return false;
    }

    // Para acciones sin expediente, se fuerza a 0
    if (in_array($accion, ['login', 'logout', 'perfil'])) {
        $expediente_id = 0;
    }

    // Capturar IP y User Agent
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'DESCONOCIDA';
    $user_agent = $_SERVER['HTTP_USER_AGENT'] ?? 'DESCONOCIDO';

    // Preparar consulta
    $stmt = $mysqli->prepare("INSERT INTO historial_busqueda 
        (usuario_id, expediente_id, accion, detalles, ip, user_agent) 
        VALUES (?, ?, ?, ?, ?, ?)");
        
    if (!$stmt) {
        error_log("Error al preparar la sentencia SQL: " . $mysqli->error);
        return false;
    }

    $stmt->bind_param('iissss', $usuario_id, $expediente_id, $accion, $detalles, $ip, $user_agent);
    $resultado = $stmt->execute();

    if (!$resultado) {
        error_log("Error al ejecutar la sentencia SQL: " . $stmt->error);
    }

    $stmt->close();
    return $resultado;
}
?>
