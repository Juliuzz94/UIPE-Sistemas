<?php
require_once 'session.php';

function verificarRol($rolesPermitidos) {
    if (!isset($_SESSION['usuario']['rol_id'])) {
        http_response_code(401); // No autorizado
        echo json_encode([
            'success' => false,
            'mensaje' => 'Sesión no iniciada'
        ]);
        exit;
    }

    $rolUsuario = $_SESSION['usuario']['rol_id'];

    if (is_array($rolesPermitidos)) {
        if (!in_array($rolUsuario, $rolesPermitidos)) {
            http_response_code(403);
            echo json_encode([
                'success' => false,
                'mensaje' => 'Acceso denegado',
                'rol_id' => $rolUsuario
            ]);
            exit;
        }
    } else {
        if ($rolUsuario != $rolesPermitidos) {
            http_response_code(403);
            echo json_encode([
                'success' => false,
                'mensaje' => 'Acceso denegado',
                'rol_id' => $rolUsuario
            ]);
            exit;
        }
    }
}
