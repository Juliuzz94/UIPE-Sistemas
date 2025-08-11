<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);
header('Content-Type: application/json');

include '../conexion.php';
session_start();

if (!isset($_SESSION['usuario'])) {
  echo json_encode(['success' => false, 'mensaje' => 'No autenticado']);
  exit;
}

$id_usuario = $_SESSION['usuario']['id'];
$rol_id = $_SESSION['usuario']['rol_id'];
$direccion_id_usuario = $_SESSION['usuario']['direccion_id'];

// Parámetros del cliente
$page = isset($_GET['page']) ? (int) $_GET['page'] : 1;
$limit = 20;
$offset = ($page - 1) * $limit;

$busqueda = $_GET['busqueda'] ?? '';
$direccion_id = $_GET['direccion_id'] ?? null;

// Base de la consulta con CASE para permiso
$sql = "SELECT 
          id,
          nombre_expediente,
          numero_expediente,
          codigo_clasificacion,
          serie_subserie,
          ciclo_vida,
          responsable_directo,
          resumen,
          tipo_acceso,
          plazo_conservacion,
          fecha_cierre, -- ✅ Agregado
          archivo_ruta,
          direccion_id,
          CASE 
            WHEN ? IN (2,3) THEN 1
            WHEN direccion_id = ? THEN 1
            ELSE 0
          END AS tiene_permiso
        FROM expedientes
        WHERE 1=1";

$params = [];
$types = 'ii'; // rol_id, direccion_id_usuario
$params[] = $rol_id;
$params[] = $direccion_id_usuario;

// Filtros según rol
if ($rol_id === 1) {
  $sql .= " AND direccion_id = ?";
  $params[] = $direccion_id_usuario;
  $types .= 'i';
} elseif ($direccion_id) {
  $sql .= " AND direccion_id = ?";
  $params[] = $direccion_id;
  $types .= 'i';
}

// Filtro de búsqueda
if ($busqueda !== '') {
  $sql .= " AND (nombre_expediente LIKE ? OR numero_expediente LIKE ? OR responsable_directo LIKE ?)";
  $params[] = "%$busqueda%";
  $params[] = "%$busqueda%";
  $params[] = "%$busqueda%";
  $types .= 'sss';
}

// Orden y paginación
$sql .= " ORDER BY id DESC LIMIT ? OFFSET ?";
$params[] = $limit;
$params[] = $offset;
$types .= 'ii';

$stmt = $mysqli->prepare($sql);
if (!$stmt) {
  echo json_encode(['success' => false, 'mensaje' => 'Error en la preparación de la consulta: ' . $mysqli->error]);
  exit;
}

// Vincular parámetros dinámicamente
$stmt->bind_param($types, ...$params);
$stmt->execute();
$result = $stmt->get_result();

$expedientes = [];
while ($row = $result->fetch_assoc()) {
  $expedientes[] = $row;
}

// Datos del usuario para marca de agua
$nombre_usuario = $_SESSION['usuario']['nombre'] ?? 'Nombre Desconocido';
$numero_empleado = $_SESSION['usuario']['numero_empleado'] ?? '0000';

echo json_encode([
  'success' => true,
  'expedientes' => $expedientes,
  'pagina' => $page,
  'usuario' => [
    'nombre' => $nombre_usuario,
    'numero_empleado' => $numero_empleado
  ]
]);
