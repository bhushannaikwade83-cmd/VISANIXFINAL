<?php
// Load .env if present, otherwise use environment variables
$env = file_exists(__DIR__ . '/.env') ? parse_ini_file(__DIR__ . '/.env') : [];

define('DB_HOST', $env['DB_HOST'] ?? getenv('DB_HOST') ?: 'localhost');
define('DB_USER', $env['DB_USER'] ?? getenv('DB_USER') ?: 'digitrix_visanix');
define('DB_PASS', $env['DB_PASS'] ?? getenv('DB_PASS') ?: '');
define('DB_NAME', $env['DB_NAME'] ?? getenv('DB_NAME') ?: 'digitrix_visanix');
define('DB_PORT', $env['DB_PORT'] ?? getenv('DB_PORT') ?: 3306);

define('UPLOAD_DIR', dirname(__DIR__) . '/uploads/');
define('UPLOAD_URL', 'https://api1.digitrixmedia.com/visanix/uploads/');
define('JWT_SECRET', $env['JWT_SECRET'] ?? getenv('JWT_SECRET') ?: '');
define('ADMIN_EMAIL', $env['ADMIN_EMAIL'] ?? getenv('ADMIN_EMAIL') ?: 'info@visanix.in');

// Allowed CORS origin - restrict to your domain(s)
$allowed_origins = [$env['CORS_ORIGIN'] ?? getenv('CORS_ORIGIN') ?: 'https://www.visanix.in', 'http://localhost:5173', 'http://localhost:3000'];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowed = in_array($origin, $allowed_origins);

header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, Accept');
if ($allowed) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Access-Control-Allow-Credentials: true');
}
header('Content-Type: application/json');
header('Access-Control-Max-Age: 86400');

// Handle preflight (OPTIONS) requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(json_encode(['status' => 'ok']));
}

// Disable caching for API responses
header('Cache-Control: no-cache, no-store, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');

ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', dirname(__DIR__) . '/error.log');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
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
    // LiteSpeed / CGI hosts often drop Authorization from getallheaders(),
    // so check $_SERVER as well.
    $auth = $_SERVER['HTTP_AUTHORIZATION']
        ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
        ?? null;
    if ($auth === null && function_exists('getallheaders')) {
        $headers = getallheaders();
        $auth = $headers['Authorization'] ?? $headers['authorization'] ?? null;
    }
    if (!$auth) return null;
    $matches = [];
    if (preg_match('/Bearer\s+(.+)/', $auth, $matches)) {
        return trim($matches[1]);
    }
    return null;
}
