<?php
require_once __DIR__ . '/config.php';

$action = $_GET['action'] ?? null;
$method = $_SERVER['REQUEST_METHOD'];

try {
    $db = Database::getInstance()->getConnection();

    if ($method === 'POST' && $action === 'submit') {
        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $error = validateInput($data, [
            'name' => ['minlength' => 2, 'maxlength' => 100],
            'email' => 'email',
            'phone' => ['minlength' => 7, 'maxlength' => 20],
            'message' => ['minlength' => 10, 'maxlength' => 2000]
        ]);
        if ($error) sendResponse(['error' => $error], 400);

        $name = sanitizeInput($data['name']);
        $email = sanitizeInput($data['email']);
        $phone = sanitizeInput($data['phone']);
        $message = sanitizeInput($data['message']);
        $service = sanitizeInput($data['service'] ?? 'General Inquiry');

        // Rate limiting: max 5 submissions per IP per hour
        $ip = $_SERVER['REMOTE_ADDR'];
        $stmt = $db->prepare("SELECT COUNT(*) as count FROM enquiries WHERE ip_address = ? AND created_at > DATE_SUB(NOW(), INTERVAL 1 HOUR)");
        $stmt->bind_param("s", $ip);
        $stmt->execute();
        $result = $stmt->get_result();
        $rate_check = $result->fetch_assoc();
        $stmt->close();

        if ($rate_check['count'] >= 5) {
            http_response_code(429);
            sendResponse(['error' => 'Too many requests. Please try again later.'], 429);
        }

        $stmt = $db->prepare("INSERT INTO enquiries (name, email, phone, message, service, ip_address, is_active) VALUES (?, ?, ?, ?, ?, ?, 1)");
        if (!$stmt) {
            error_log('Prepare failed: ' . $db->error);
            sendResponse(['error' => 'Server error'], 500);
        }

        $stmt->bind_param("ssssss", $name, $email, $phone, $message, $service, $ip);
        if (!$stmt->execute()) {
            error_log('Execute failed: ' . $stmt->error);
            sendResponse(['error' => 'Failed to submit enquiry'], 500);
        }

        $enquiry_id = $db->insert_id;
        $stmt->close();

        // Send email notification - escape headers to prevent injection
        $admin_email = ADMIN_EMAIL;
        $subject = "New Enquiry from " . str_replace(["\r", "\n"], '', $name) . " - VisaNix";
        $email_body = "Name: $name\nEmail: $email\nPhone: $phone\nService: $service\n\nMessage:\n$message";

        // Remove newlines and carriage returns from email to prevent header injection
        $safe_email = str_replace(["\r", "\n"], '', $email);
        $headers = "From: noreply@visanix.in\r\nReply-To: " . $safe_email . "\r\nContent-Type: text/plain; charset=UTF-8";

        @mail($admin_email, $subject, $email_body, $headers);

        sendResponse([
            'success' => true,
            'message' => 'Your enquiry has been submitted successfully.',
            'id' => $enquiry_id
        ], 201);
    }

    if ($method === 'GET' && $action === 'list') {
        $token = getAuthToken();
        $payload = verifyJWT($token);
        if (!$payload) {
            sendResponse(['error' => 'Unauthorized'], 401);
        }

        $status = $_GET['status'] ?? 'all';
        $page = max(1, (int)($_GET['page'] ?? 1));
        $limit = 20;
        $offset = ($page - 1) * $limit;

        $where_clause = "is_active = 1";
        $types = "";
        $params = [];

        if ($status !== 'all' && in_array($status, ['new', 'read', 'responded'])) {
            $where_clause = "status = ? AND is_active = 1";
            $types = "s";
            $params = [$status];
        }

        $count_query = "SELECT COUNT(*) as total FROM enquiries WHERE " . $where_clause;
        $count_stmt = $db->prepare($count_query);
        if ($types) {
            $count_stmt->bind_param($types, ...$params);
        }
        $count_stmt->execute();
        $count_result = $count_stmt->get_result();
        $count_row = $count_result->fetch_assoc();
        $total = $count_row['total'];
        $count_stmt->close();

        $query = "SELECT * FROM enquiries WHERE " . $where_clause . " ORDER BY created_at DESC LIMIT ?, ?";
        $stmt = $db->prepare($query);
        if (!$stmt) {
            error_log('Enquiry list prepare failed: ' . $db->error);
            sendResponse(['error' => 'Server error'], 500);
        }

        if ($types) {
            $stmt->bind_param($types . "ii", ...$params, $offset, $limit);
        } else {
            $stmt->bind_param("ii", $offset, $limit);
        }

        if (!$stmt->execute()) {
            error_log('Enquiry list execute failed: ' . $stmt->error);
            $stmt->close();
            sendResponse(['error' => 'Server error'], 500);
        }

        $result = $stmt->get_result();
        $enquiries = [];
        while ($row = $result->fetch_assoc()) {
            $enquiries[] = $row;
        }
        $stmt->close();

        sendResponse([
            'success' => true,
            'data' => $enquiries,
            'pagination' => [
                'page' => $page,
                'limit' => $limit,
                'total' => $total,
                'pages' => ceil($total / $limit)
            ]
        ]);
    }

    if ($method === 'POST' && $action === 'mark-read') {
        $token = getAuthToken();
        $payload = verifyJWT($token);
        if (!$payload) {
            sendResponse(['error' => 'Unauthorized'], 401);
        }

        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        if (!isset($data['id']) || !is_numeric($data['id'])) {
            sendResponse(['error' => 'Invalid enquiry ID'], 400);
        }

        $id = (int)$data['id'];
        $status = $data['status'] ?? 'read';

        $stmt = $db->prepare("UPDATE enquiries SET status = ? WHERE id = ? AND is_active = 1");
        $stmt->bind_param("si", $status, $id);
        $stmt->execute();
        $stmt->close();

        sendResponse(['success' => true]);
    }

    if ($method === 'POST' && $action === 'delete') {
        $token = getAuthToken();
        $payload = verifyJWT($token);
        if (!$payload) {
            sendResponse(['error' => 'Unauthorized'], 401);
        }

        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        if (!isset($data['id']) || !is_numeric($data['id'])) {
            sendResponse(['error' => 'Invalid enquiry ID'], 400);
        }

        $id = (int)$data['id'];
        $stmt = $db->prepare("UPDATE enquiries SET is_active = 0 WHERE id = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $stmt->close();

        sendResponse(['success' => true]);
    }

    sendResponse(['error' => 'Invalid action or method'], 400);
} catch (Exception $e) {
    error_log('Enquiry API Error: ' . $e->getMessage());
    sendResponse(['error' => 'Server error'], 500);
}
?>
