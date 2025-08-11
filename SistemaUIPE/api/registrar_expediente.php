<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);
header('Content-Type: application/json');
include '../conexion.php';
session_start();

$response = ['success' => false, 'mensaje' => 'Error inesperado'];

// Validar sesión
if (!isset($_SESSION['usuario'])) {
  $response['mensaje'] = 'No autenticado';
  echo json_encode($response);
  exit;
}

$id_usuario = $_SESSION['usuario']['id'];
$rol_id = $_SESSION['usuario']['rol_id'];

// Solo Coordinador (3) y Administrador (2) pueden registrar
if (!in_array($rol_id, [2, 3])) {
  $response['mensaje'] = 'No tienes permisos para registrar expedientes.';
  echo json_encode($response);
  exit;
}

// Verifica que venga dirección
$direccion_id = $_POST['direccion_id'] ?? null;
if (!$direccion_id) {
  $response['mensaje'] = 'Dirección no especificada.';
  echo json_encode($response);
  exit;
}

// Limpieza de datos
$nombreExpediente = trim($_POST['nombre_expediente'] ?? '');
$numeroExpediente = trim($_POST['numero_expediente'] ?? '');
$indice_entrega = $_POST['indice_entrega'] ?? '';
$codigo_clasificacion = $_POST['codigo_clasificacion'] ?? '';
$serie_subserie = $_POST['serie_subserie'] ?? '';
$ciclo = isset($_POST['ciclo_vida']) ? implode(',', $_POST['ciclo_vida']) : null;
$responsable_directo = $_POST['responsable_directo'] ?? '';
$fecha_cierre = $_POST['fecha_cierre'] ?? null;
$plazo_conservacion = $_POST['plazo_conservacion'] ?? '';
$resumen = $_POST['resumen'] ?? '';
$numero_fojas = is_numeric($_POST['numero_fojas']) ? intval($_POST['numero_fojas']) : null;
$ubicacion_fisica = $_POST['ubicacion_fisica'] ?? '';
$tipo_acceso = $_POST['tipo_acceso'] ?? '';
$disposicion_final = $_POST['disposicion_final'] ?? '';
$fecha_disposicion = $_POST['fecha_disposicion'] ?? null;
$tomo = $_POST['tomo'] ?? '';

// 🐞 Log de los datos recibidos (opcional)
file_put_contents('log_debug.txt', print_r($_POST, true));

// Verifica duplicado
$verifica = $mysqli->prepare("SELECT id FROM expedientes WHERE nombre_expediente = ? AND numero_expediente = ?");
$verifica->bind_param("ss", $nombreExpediente, $numeroExpediente);
$verifica->execute();
$verifica->store_result();

if ($verifica->num_rows > 0) {
  $response['mensaje'] = 'Este expediente ya fue registrado.';
  echo json_encode($response);
  exit;
}
$verifica->close();

// Crear carpeta por año y dirección
$año = date('Y');
$nombreLimpio = preg_replace('/[^a-zA-Z0-9_\-]/', '_', $nombreExpediente);
$carpetaBase = "../uploads/$año/$direccion_id";

if (!is_dir($carpetaBase)) {
  mkdir($carpetaBase, 0777, true);
}

// Subida del archivo PDF
if (isset($_FILES['archivo_pdf']) && $_FILES['archivo_pdf']['error'] === 0) {
  $archivoFinal = $nombreLimpio . '.pdf';
  $rutaRelativa = "uploads/$año/$direccion_id/$archivoFinal";
  $rutaAbsoluta = "../" . $rutaRelativa;

  if (!move_uploaded_file($_FILES['archivo_pdf']['tmp_name'], $rutaAbsoluta)) {
    $response['mensaje'] = 'Error al guardar el archivo PDF.';
    echo json_encode($response);
    exit;
  }
} else {
  $response['mensaje'] = 'Archivo PDF requerido.';
  echo json_encode($response);
  exit;
}

// Inserción en base de datos
$stmt = $mysqli->prepare("INSERT INTO expedientes (
  nombre_expediente, numero_expediente, indice_entrega, codigo_clasificacion,
  serie_subserie, ciclo_vida, responsable_directo, fecha_cierre,
  plazo_conservacion, resumen, numero_fojas, ubicacion_fisica,
  tipo_acceso, disposicion_final, fecha_disposicion, tomo,
  archivo_nombre, archivo_ruta, direccion_id, id_usuario
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");

if (!$stmt) {
  $response['mensaje'] = 'Error al preparar el INSERT: ' . $mysqli->error;
  echo json_encode($response);
  exit;
}

$stmt->bind_param("sssssssssssissssssii",
  $nombreExpediente,
  $numeroExpediente,
  $indice_entrega,
  $codigo_clasificacion,
  $serie_subserie,
  $ciclo,
  $responsable_directo,
  $fecha_cierre,
  $plazo_conservacion,
  $resumen,
  $numero_fojas,
  $ubicacion_fisica,
  $tipo_acceso,
  $disposicion_final,
  $fecha_disposicion,
  $tomo,
  $archivoFinal,
  $rutaRelativa,
  $direccion_id,
  $id_usuario
);

if ($stmt->execute()) {
  $expediente_id = $mysqli->insert_id;

  // Registrar en historial
  $accion = 'registro';
  $fecha = date('Y-m-d H:i:s');

  $historialStmt = $mysqli->prepare("INSERT INTO historial_busqueda (usuario_id, expediente_id, accion, fecha) VALUES (?, ?, ?, ?)");
  if ($historialStmt) {
    $historialStmt->bind_param("iiss", $id_usuario, $expediente_id, $accion, $fecha);
    $historialStmt->execute();
    $historialStmt->close();
  }

  $response['success'] = true;
  $response['mensaje'] = 'Expediente registrado correctamente.';
} else {
  $response['mensaje'] = 'Error al ejecutar el INSERT: ' . $stmt->error;
}


$stmt->close();
$mysqli->close();

echo json_encode($response);
