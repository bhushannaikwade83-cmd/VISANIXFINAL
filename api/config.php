<?php
// Load .env if present, otherwise use defaults
$env = file_exists(__DIR__ . '/.env') ? parse_ini_file(__DIR__ . '/.env') : [];

define('DB_HOST', $env['DB_HOST'] ?? getenv('DB_HOST') ?: 'localhost');
define('DB_USER', $env['DB_USER'] ?? getenv('DB_USER') ?: 'digitrix_visanix');
define('DB_PASS', $env['DB_PASS'] ?? getenv('DB_PASS') ?: 'visanix@70');
define('DB_NAME', $env['DB_NAME'] ?? getenv('DB_NAME') ?: 'digitrix_visanix');
define('DB_PORT', $env['DB_PORT'] ?? getenv('DB_PORT') ?: 3306);

define('UPLOAD_DIR', dirname(__DIR__) . '/uploads/');
define('UPLOAD_URL', 'https://api1.digitrixmedia.com/visanix/uploads/');
define('JWT_SECRET', $env['JWT_SECRET'] ?? getenv('JWT_SECRET') ?: 'your-secret-key-change-this-in-production');

// Security headers - allow localhost for dev, production domain for live
$allowed_origins = ['https://www.visanix.in', 'http://localhost:5175', 'http://127.0.0.1:5175'];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowed_origins)) {
    header("Access-Control-Allow-Origin: $origin");
}
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, Accept');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-cache, no-store, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('X-XSS-Protection: 1; mode=block');
header('Strict-Transport-Security: max-age=31536000; includeSubDomains');

// Enforce HTTPS (except localhost for dev)
if (strpos($_SERVER['HTTP_HOST'], 'localhost') === false && strpos($_SERVER['HTTP_HOST'], '127.0.0.1') === false) {
    if (empty($_SERVER['HTTPS']) || $_SERVER['HTTPS'] === 'off') {
        http_response_code(403);
        die(json_encode(['error' => 'HTTPS required']));
    }
}

ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', dirname(__DIR__) . '/error.log');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(json_encode(['status' => 'ok']));
}

class Database {
    private static $instance = null;
    private $connection = null;

    private function __construct() {
        $this->connection = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME, DB_PORT);
        if ($this->connection->connect_error) {
            http_response_code(500);
            error_log('DB Connection Error: ' . $this->connection->connect_error);
            die(json_encode(['error' => 'Database connection failed']));
        }
        $this->connection->set_charset('utf8mb4');
    }

    public static function getInstance() {
        if (self::$instance === null) self::$instance = new self();
        return self::$instance;
    }

    public function getConnection() { return $this->connection; }
}

function sendResponse($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function validateInput($data, $rules = []) {
    foreach ($rules as $field => $rule) {
        if (!isset($data[$field])) {
            return "Missing required field: $field";
        }
        if ($rule === 'email' && !filter_var($data[$field], FILTER_VALIDATE_EMAIL)) {
            return "Invalid email format";
        }
        if ($rule === 'string' && !is_string($data[$field])) {
            return "Invalid $field: must be string";
        }
        if (is_array($rule) && isset($rule['minlength']) && strlen($data[$field]) < $rule['minlength']) {
            return "$field must be at least {$rule['minlength']} characters";
        }
        if (is_array($rule) && isset($rule['maxlength']) && strlen($data[$field]) > $rule['maxlength']) {
            return "$field cannot exceed {$rule['maxlength']} characters";
        }
    }
    return null;
}

function sanitizeInput($data) {
    if (is_array($data)) {
        return array_map('sanitizeInput', $data);
    }
    return htmlspecialchars($data, ENT_QUOTES, 'UTF-8');
}

function generateJWT($data) {
    $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
    $payload = json_encode(array_merge($data, ['iat' => time(), 'exp' => time() + 86400]));
    $header64 = rtrim(strtr(base64_encode($header), '+/', '-_'), '=');
    $payload64 = rtrim(strtr(base64_encode($payload), '+/', '-_'), '=');
    $signature = hash_hmac('sha256', "$header64.$payload64", JWT_SECRET, true);
    $signature64 = rtrim(strtr(base64_encode($signature), '+/', '-_'), '=');
    return "$header64.$payload64.$signature64";
}

function verifyJWT($token) {
    $parts = explode('.', $token);
    if (count($parts) !== 3) return null;
    list($header64, $payload64, $signature64) = $parts;
    $signature = hash_hmac('sha256', "$header64.$payload64", JWT_SECRET, true);
    $signature64_check = rtrim(strtr(base64_encode($signature), '+/', '-_'), '=');
    if (!hash_equals($signature64, $signature64_check)) return null;
    $payload = json_decode(base64_decode(strtr($payload64, '-_', '+/')), true);
    if ($payload['exp'] < time()) return null;
    return $payload;
}

function getAuthToken() {
    $headers = getallheaders();
    if (!isset($headers['Authorization'])) return null;
    $matches = [];
    if (preg_match('/Bearer\s+(.+)/', $headers['Authorization'], $matches)) {
        return $matches[1];
    }
    return null;
}
