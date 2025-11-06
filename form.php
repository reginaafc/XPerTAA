<?php
// Incluir el autoloader de Composer. Este archivo cargará PHPMailer
// y sus dependencias automáticamente, lo cual es requerido en Heroku.
require 'vendor/autoload.php'; 

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

header('Content-Type: application/json');

// OBTENER CORREO DE DESTINO DE VARIABLES DE ENTORNO
// Esto es más seguro que dejarlo codificado.
$recipient_email = getenv('RECIPIENT_EMAIL'); 
// Si la variable no existe en Heroku, usa el valor por defecto:
if (empty($recipient_email)) {
    $recipient_email = "francoc.regina@yahoo.com.mx";
}


// Verificar el método de la solicitud
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "Método de solicitud no permitido."]);
    exit;
}

// Campos obligatorios
$required_fields = ["nombre", "email", "telefono", "diametro", "longitud", "mensaje"];
$missing_fields = [];
$form_data = [];

// 1. Sanitizar y validar campos obligatorios
foreach ($required_fields as $field) {
    if (empty($_POST[$field])) {
        $missing_fields[] = $field;
    }
    // Sanitización básica
    $form_data[$field] = htmlspecialchars(strip_tags(trim($_POST[$field])));
}

// 2. Sanitizar campos no obligatorios
$form_data["institucion"] = htmlspecialchars(strip_tags(trim($_POST["institucion"] ?? "")));

// 3. Revisar campos faltantes y validación de email
if (!empty($missing_fields)) {
    http_response_code(400); // Bad Request
    echo json_encode(["status" => "error", "message" => "Por favor, complete todos los campos obligatorios (*).", "missing" => $missing_fields]);
    exit;
}
if (!filter_var($form_data["email"], FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Formato de correo electrónico no válido."]);
    exit;
}


// --- Construcción del Contenido del Email ---
$subject = "Nueva Solicitud XPerTAA™: " . $form_data["nombre"];
$email_content = "Tienes una nueva solicitud de cotización/demostración de XPerTAA™:\n\n";
$email_content .= "Nombre: " . $form_data["nombre"] . "\n";
$email_content .= "Email: " . $form_data["email"] . "\n";
$email_content .= "Teléfono: " . $form_data["telefono"] . "\n";
$email_content .= "Institución/Compañía: " . ($form_data["institucion"] ?: "No Proporcionado") . "\n";
$email_content .= "Diámetro (mm): " . $form_data["diametro"] . "\n";
$email_content .= "Longitud (cm): " . $form_data["longitud"] . "\n";
$email_content .= "Mensaje:\n" . ($form_data["mensaje"] ?: "No Proporcionado") . "\n";


// --- Envío con PHPMailer (SendGrid SMTP SEGURO) ---
$mail = new PHPMailer(true); // 'true' activa las excepciones

try {
    // ** CONFIGURACIÓN SMTP (USANDO SENDGRID ADD-ON DE HEROKU) **
    $mail->isSMTP();
    $mail->Host       = 'smtp.sendgrid.net';  // Host de SendGrid
    $mail->SMTPAuth   = true;
    
    // OBTENER CREDENCIALES DE VARIABLES DE ENTORNO DE HEROKU
    // Esto es SEGURO: las claves están en Heroku, NO en el código.
    $mail->Username   = getenv('SENDGRID_USERNAME'); 
    $mail->Password   = getenv('SENDGRID_PASSWORD'); 
    
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS; 
    $mail->Port       = 587; // Puerto estándar para SendGrid/TLS
    $mail->CharSet    = 'UTF-8';

    // Remitente (Debe ser un correo verificado en SendGrid, usa tu Gmail)
    $mail->setFrom('crazybands53@gmail.com', 'Web Contact XPerTAA'); 
    $mail->addReplyTo($form_data["email"], $form_data["nombre"]);

    // Destinatario final (Tu correo de Yahoo, obtenido de la variable de entorno)
    $mail->addAddress($recipient_email);

    // Contenido del correo
    $mail->isHTML(false); 
    $mail->Subject = $subject;
    $mail->Body    = $email_content;

    $mail->send();
    // Éxito
    echo json_encode(["status" => "success", "message" => "Your request has been sent successfully. We will contact you shortly."]);
    
} catch (Exception $e) {
    // Fallo de envío
    http_response_code(500);
    error_log("PHPMailer Error: " . $e->getMessage()); 
    echo json_encode(["status" => "error", "message" => "Ocurrió un error al enviar el email. Por favor, inténtalo de nuevo más tarde."]);
}

?>