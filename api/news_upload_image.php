<?php
require_once __DIR__ . '/config.php';

// Verify admin token
$token = getAuthToken();
if (!$token || !verifyJWT($token)) {
    sendResponse(['error' => 'Unauthorized'], 401);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(['error' => 'Only POST requests allowed'], 400);
}

if (!isset($_FILES['image'])) {
    sendResponse(['error' => 'No image file provided'], 400);
}

$file = $_FILES['image'];

// Validate file
$allowed_types = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
if (!in_array($file['type'], $allowed_types)) {
    sendResponse(['error' => 'Invalid file type. Only JPEG, PNG, GIF, WebP allowed'], 400);
}

$max_size = 5 * 1024 * 1024; // 5MB
if ($file['size'] > $max_size) {
    sendResponse(['error' => 'File too large. Maximum 5MB'], 400);
}

if ($file['error'] !== UPLOAD_ERR_OK) {
    sendResponse(['error' => 'Upload error: ' . $file['error']], 500);
}

// Create uploads directory if it doesn't exist
if (!is_dir(UPLOAD_DIR)) {
    mkdir(UPLOAD_DIR, 0755, true);
}

// Generate unique filename
$ext = pathinfo($file['name'], PATHINFO_EXTENSION);
$filename = 'news_' . time() . '_' . bin2hex(random_bytes(8)) . '.' . $ext;
$filepath = UPLOAD_DIR . $filename;

// Move uploaded file
if (move_uploaded_file($file['tmp_name'], $filepath)) {
    $url = UPLOAD_URL . $filename;
    sendResponse([
        'success' => true,
        'url' => $url,
        'filename' => $filename
    ]);
} else {
    sendResponse(['error' => 'Failed to save file'], 500);
}
?>
