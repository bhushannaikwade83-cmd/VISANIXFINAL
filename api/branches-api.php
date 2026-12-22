<?php
require_once __DIR__ . '/config.php';

$db = Database::getInstance()->getConnection();
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? null;
$id = $_GET['id'] ?? null;

$input = json_decode(file_get_contents('php://input'), true) ?? [];

try {
    // List all active branches (public endpoint)
    if ($method === 'GET' && $action === 'list') {
        $result = $db->query("
            SELECT id, name, city, address, phone, email, is_active
            FROM branches
            WHERE is_active = 1
            ORDER BY sort_order ASC, name ASC
        ");
        
        $branches = [];
        while ($row = $result->fetch_assoc()) {
            $branches[] = $row;
        }
        
        sendResponse(['success' => true, 'data' => $branches]);
    }
    
    // Get single branch (public endpoint)
    else if ($method === 'GET' && $action === 'get' && $id) {
        $id = (int)$id;
        $result = $db->query("SELECT * FROM branches WHERE id = $id AND is_active = 1");
        $branch = $result->fetch_assoc();
        
        if (!$branch) {
            sendResponse(['error' => 'Branch not found'], 404);
        }
        
        sendResponse(['success' => true, 'data' => $branch]);
    }
    
    // Admin: Get all branches (including inactive)
    else if ($method === 'GET' && $action === 'list-admin') {
        $token = getAuthToken();
        if (!$token || !verifyJWT($token)) {
            sendResponse(['error' => 'Unauthorized'], 401);
        }
        
        $result = $db->query("
            SELECT * FROM branches
            ORDER BY sort_order ASC, name ASC
        ");
        
        $branches = [];
        while ($row = $result->fetch_assoc()) {
            $branches[] = $row;
        }
        
        sendResponse(['success' => true, 'data' => $branches]);
    }
    
    // Admin: Create branch
    else if ($method === 'POST' && $action === 'create') {
        $token = getAuthToken();
        if (!$token || !verifyJWT($token)) {
            sendResponse(['error' => 'Unauthorized'], 401);
        }
        
        $validation = validateInput($input, [
            'name' => 'string',
            'city' => 'string',
            'address' => 'string'
        ]);
        
        if ($validation) {
            sendResponse(['error' => $validation], 400);
        }
        
        $name = $db->real_escape_string($input['name']);
        $city = $db->real_escape_string($input['city']);
        $address = $db->real_escape_string($input['address']);
        $phone = $db->real_escape_string($input['phone'] ?? '');
        $email = $db->real_escape_string($input['email'] ?? '');
        $is_active = $input['is_active'] ?? 1;
        $sort_order = $input['sort_order'] ?? 0;
        
        $query = "INSERT INTO branches (name, city, address, phone, email, is_active, sort_order)
                  VALUES ('$name', '$city', '$address', '$phone', '$email', $is_active, $sort_order)";
        
        if ($db->query($query)) {
            sendResponse(['success' => true, 'id' => $db->insert_id], 201);
        } else {
            sendResponse(['error' => 'Failed to create branch'], 500);
        }
    }
    
    // Admin: Update branch
    else if ($method === 'PUT' && $action === 'update' && $id) {
        $token = getAuthToken();
        if (!$token || !verifyJWT($token)) {
            sendResponse(['error' => 'Unauthorized'], 401);
        }
        
        $id = (int)$id;
        $result = $db->query("SELECT id FROM branches WHERE id = $id");
        if (!$result->fetch_assoc()) {
            sendResponse(['error' => 'Branch not found'], 404);
        }
        
        $updates = [];
        if (isset($input['name'])) $updates[] = "name = '" . $db->real_escape_string($input['name']) . "'";
        if (isset($input['city'])) $updates[] = "city = '" . $db->real_escape_string($input['city']) . "'";
        if (isset($input['address'])) $updates[] = "address = '" . $db->real_escape_string($input['address']) . "'";
        if (isset($input['phone'])) $updates[] = "phone = '" . $db->real_escape_string($input['phone']) . "'";
        if (isset($input['email'])) $updates[] = "email = '" . $db->real_escape_string($input['email']) . "'";
        if (isset($input['is_active'])) $updates[] = "is_active = " . (int)$input['is_active'];
        if (isset($input['sort_order'])) $updates[] = "sort_order = " . (int)$input['sort_order'];
        
        if (empty($updates)) {
            sendResponse(['error' => 'No fields to update'], 400);
        }
        
        $query = "UPDATE branches SET " . implode(', ', $updates) . " WHERE id = $id";
        
        if ($db->query($query)) {
            sendResponse(['success' => true]);
        } else {
            sendResponse(['error' => 'Failed to update branch'], 500);
        }
    }
    
    // Admin: Delete branch
    else if ($method === 'DELETE' && $action === 'delete' && $id) {
        $token = getAuthToken();
        if (!$token || !verifyJWT($token)) {
            sendResponse(['error' => 'Unauthorized'], 401);
        }
        
        $id = (int)$id;
        if ($db->query("DELETE FROM branches WHERE id = $id")) {
            sendResponse(['success' => true]);
        } else {
            sendResponse(['error' => 'Failed to delete branch'], 500);
        }
    }
    
    else {
        sendResponse(['error' => 'Invalid request'], 400);
    }
    
} catch (Exception $e) {
    error_log('Branches API Error: ' . $e->getMessage());
    sendResponse(['error' => 'Server error'], 500);
}
?>
