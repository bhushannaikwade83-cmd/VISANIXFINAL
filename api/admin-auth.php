<?php
// CORS Headers - MUST be FIRST before any output
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, Accept, X-Requested-With');
header('Access-Control-Max-Age: 86400');
header('Content-Type: application/json; charset=utf-8');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(json_encode(['status' => 'ok']));
}

// Admin Authentication API
error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once __DIR__ . '/config.php';

$action = $_GET['action'] ?? 'login';
$method = $_SERVER['REQUEST_METHOD'];

function generateToken($user_id, $email) {
  return generateJWT(['id' => $user_id, 'email' => $email, 'role' => 'admin']);
}

try {
    $db = Database::getInstance()->getConnection();

    if (!$db) {
        error_log('Database connection failed');
        sendResponse(['error' => 'Database connection failed', 'debug' => 'No DB connection'], 500);
    }

    if ($method === 'POST' && $action === 'login') {
        $input = file_get_contents('php://input');
        $data = json_decode($input, true) ?? [];

        if (empty($data['email']) || empty($data['password'])) {
            sendResponse(['error' => 'Email and password required'], 400);
        }

        $email = $data['email'];
        $password = $data['password'];

        $stmt = $db->prepare("SELECT id, username, email, password_hash FROM admin_users WHERE email = ? AND is_active = 1 LIMIT 1");
        if (!$stmt) {
            error_log('Login prepare failed: ' . $db->error);
            sendResponse(['error' => 'Server error'], 500);
        }

        $stmt->bind_param("s", $email);
        if (!$stmt->execute()) {
            error_log('Login execute failed: ' . $stmt->error);
            sendResponse(['error' => 'Server error'], 500);
        }

        $result = $stmt->get_result();
        $user = $result->fetch_assoc();
        $stmt->close();

        if (!$user) {
            sendResponse(['error' => 'Invalid email or password'], 401);
        }

        if (!password_verify($password, $user['password_hash'])) {
            sendResponse(['error' => 'Invalid email or password'], 401);
        }

        $token = generateToken($user['id'], $user['email']);

        $update_stmt = $db->prepare("UPDATE admin_users SET last_login = NOW() WHERE id = ?");
        if ($update_stmt) {
            $update_stmt->bind_param("i", $user['id']);
            $update_stmt->execute();
            $update_stmt->close();
        }

        sendResponse([
            'success' => true,
            'token' => $token,
            'username' => $user['username'],
            'email' => $user['email'],
            'message' => 'Login successful'
        ]);
    }

    if ($method === 'POST' && $action === 'verify') {
        $token = getAuthToken();
        if (!$token) {
            sendResponse(['error' => 'No token provided'], 401);
        }

        $payload = verifyJWT($token);
        if (!$payload) {
            sendResponse(['error' => 'Invalid or expired token'], 401);
        }

        sendResponse(['success' => true, 'user' => $payload]);
    }

    if ($method === 'POST' && $action === 'change-password') {
        $token = getAuthToken();
        $payload = verifyJWT($token);
        if (!$payload) {
            sendResponse(['error' => 'Unauthorized'], 401);
        }

        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $error = validateInput($data, [
            'current_password' => ['minlength' => 6],
            'new_password' => ['minlength' => 8],
            'confirm_password' => ['minlength' => 8]
        ]);
        if ($error) sendResponse(['error' => $error], 400);

        if ($data['new_password'] !== $data['confirm_password']) {
            sendResponse(['error' => 'Passwords do not match'], 400);
        }

        $user_id = $payload['id'];
        $stmt = $db->prepare("SELECT password_hash FROM admin_users WHERE id = ?");
        $stmt->bind_param("i", $user_id);
        $stmt->execute();
        $result = $stmt->get_result();
        $user = $result->fetch_assoc();
        $stmt->close();

        if (!password_verify($data['current_password'], $user['password_hash'])) {
            sendResponse(['error' => 'Current password is incorrect'], 401);
        }

        $new_hash = password_hash($data['new_password'], PASSWORD_BCRYPT);
        $update_stmt = $db->prepare("UPDATE admin_users SET password_hash = ? WHERE id = ?");
        $update_stmt->bind_param("si", $new_hash, $user_id);
        $update_stmt->execute();
        $update_stmt->close();

        sendResponse(['success' => true, 'message' => 'Password changed successfully']);
    }

    if ($method === 'POST' && $action === 'logout') {
        sendResponse(['success' => true]);
    }

    sendResponse(['error' => 'Invalid action or method'], 400);
} catch (Exception $e) {
    error_log('Auth API Error: ' . $e->getMessage());
    sendResponse(['error' => 'Server error'], 500);
}
?>
