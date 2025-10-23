<?php
// bookStore.php
// Receives multipart/form-data with fields: title, authors, category, publisher, year, description, tags
// files: 'file' (pdf), optional 'thumbnail' (image)
// Stores files under assets/books/ and assets/thumbnail/ and inserts record into `books` table.

require_once __DIR__ . '/db.php';

// Allow CORS for local development (adjust origin as needed)
// If your frontend runs at http://localhost:3000 set that specifically for better security
header('Access-Control-Allow-Origin: http://localhost:3000');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Requested-With');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    // preflight request
    http_response_code(200);
    exit;
}

header('Content-Type: application/json');

// Turn off displaying errors to the client and use buffering so we return only JSON
ini_set('display_errors', '0');
error_reporting(E_ALL);
ob_start();

register_shutdown_function(function () {
    $err = error_get_last();
    if ($err) {
        // fatal error occurred — return a JSON error (CORS headers already sent)
        http_response_code(500);
        header('Content-Type: application/json');
        $payload = ['success' => false, 'message' => 'Server fatal error', 'error' => $err['message']];
        // flush any buffered output to logs, then return JSON
        $out = ob_get_clean();
        if ($out) error_log("Buffered output before fatal error: " . $out);
        echo json_encode($payload);
    } else {
        // no fatal error; discard any stray buffered output (prevents corrupting JSON responses)
        $out = ob_get_clean();
        if ($out) {
            // log stray output for debugging
            error_log("Stray output in bookStore.php: " . $out);
        }
    }
});

function json_resp($ok, $msg = '', $data = []) {
    echo json_encode(array_merge(['success' => $ok, 'message' => $msg], $data));
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    json_resp(false, 'Only POST allowed');
}

$uploadDir = __DIR__ . '/../public/assets/books/';
$thumbDir = __DIR__ . '/../public/assets/thumbnail/';

// ensure directories exist
if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true)) {
    json_resp(false, 'Cannot create books upload directory');
}
if (!is_dir($thumbDir) && !mkdir($thumbDir, 0755, true)) {
    json_resp(false, 'Cannot create thumbnail directory');
}

$title = $_POST['title'] ?? '';
$authors = $_POST['authors'] ?? '';
$category = $_POST['category'] ?? '';
$publisher = $_POST['publisher'] ?? '';
$year = $_POST['year'] ?? '';
$description = $_POST['description'] ?? '';
$tags = $_POST['tags'] ?? '';

if (!$title) json_resp(false, 'Title is required');

$filePath = '';
$thumbPath = '';

// handle file upload
if (!isset($_FILES['file']) || !is_uploaded_file($_FILES['file']['tmp_name'])) {
    json_resp(false, 'No file uploaded');
}

$file = $_FILES['file'];
// validate PDF
$fType = mime_content_type($file['tmp_name']);
if (stripos($fType, 'pdf') === false) {
    json_resp(false, 'Uploaded file must be a PDF');
}

$safeName = preg_replace('/[^A-Za-z0-9._-]/', '_', basename($file['name']));
$target = $uploadDir . $safeName;
if (!move_uploaded_file($file['tmp_name'], $target)) {
    json_resp(false, 'Failed to move uploaded file');
}

$filePath = "assets/books/" . $safeName; // relative to public root

// handle thumbnail optional
if (isset($_FILES['thumbnail']) && is_uploaded_file($_FILES['thumbnail']['tmp_name'])) {
    $t = $_FILES['thumbnail'];
    $tType = mime_content_type($t['tmp_name']);
    if (stripos($tType, 'image') === false) {
        // not an image, ignore
    } else {
        $safeThumb = preg_replace('/[^A-Za-z0-9._-]/', '_', basename($t['name']));
        $targ = $thumbDir . $safeThumb;
        if (move_uploaded_file($t['tmp_name'], $targ)) {
            $thumbPath = "assets/thumbnail/" . $safeThumb;
        }
    }
}

$mysqli = get_db();

$stmt = $mysqli->prepare("INSERT INTO books (title, authors, category, publisher, year, file_path, thumbnail_path, description, tags) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
if (!$stmt) json_resp(false, 'DB prepare failed');

$stmt->bind_param('sssssssss', $title, $authors, $category, $publisher, $year, $filePath, $thumbPath, $description, $tags);
$ok = $stmt->execute();
if (!$ok) {
    json_resp(false, 'DB insert failed: ' . $stmt->error);
}

$id = $stmt->insert_id;

json_resp(true, 'Uploaded', ['id' => $id, 'file_path' => $filePath, 'thumbnail_path' => $thumbPath]);
