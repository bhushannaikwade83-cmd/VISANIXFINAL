<?php
require_once __DIR__ . '/config.php';

$db = Database::getInstance()->getConnection();
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? null;

// Routes
if ($method === 'GET' && $action === 'contact') {
    getContactInfo();
} elseif ($method === 'GET' && $action === 'social') {
    getSocialMedia();
} elseif ($method === 'PUT' && $action === 'contact') {
    updateContactInfo(json_decode(file_get_contents('php://input'), true) ?? []);
} elseif ($method === 'PUT' && $action === 'social') {
    updateSocialMedia(json_decode(file_get_contents('php://input'), true) ?? []);
} else {
    sendResponse(['error' => 'Invalid request'], 400);
}

// Get contact info
function getContactInfo() {
    global $db;
    $result = $db->query("SELECT * FROM contact_info WHERE id = 1");
    $contact = $result->fetch_assoc();

    if (!$contact) {
        sendResponse(['error' => 'Contact info not found'], 404);
    }

    sendResponse(['success' => true, 'data' => $contact]);
}

// Get social media links
function getSocialMedia() {
    global $db;
    $result = $db->query("SELECT * FROM social_media WHERE active = 1 ORDER BY platform ASC");
    $social = [];

    while ($row = $result->fetch_assoc()) {
        $social[] = $row;
    }

    sendResponse(['success' => true, 'data' => $social]);
}

// Update contact info (admin only)
function updateContactInfo($data) {
    global $db;

    $token = getAuthToken();
    if (!$token) {
        sendResponse(['error' => 'Unauthorized'], 401);
    }

    $payload = verifyJWT($token);
    if (!$payload) {
        sendResponse(['error' => 'Invalid token'], 401);
    }

    $phone = $db->real_escape_string($data['phone'] ?? '');
    $email = $db->real_escape_string($data['email'] ?? '');
    $alt_email = $db->real_escape_string($data['alt_email'] ?? '');
    $address = $db->real_escape_string($data['address'] ?? '');
    $city = $db->real_escape_string($data['city'] ?? '');
    $state = $db->real_escape_string($data['state'] ?? '');
    $zip = $db->real_escape_string($data['zip'] ?? '');
    $country = $db->real_escape_string($data['country'] ?? '');
    $website = $db->real_escape_string($data['website'] ?? '');

    $query = "UPDATE contact_info SET
        phone = '$phone',
        email = '$email',
        alt_email = '$alt_email',
        address = '$address',
        city = '$city',
        state = '$state',
        zip = '$zip',
        country = '$country',
        website = '$website'
        WHERE id = 1";

    if ($db->query($query)) {
        sendResponse(['success' => true, 'message' => 'Contact info updated']);
    } else {
        sendResponse(['error' => 'Failed to update contact info'], 500);
    }
}

// Update social media links (admin only)
function updateSocialMedia($data) {
    global $db;

    $token = getAuthToken();
    if (!$token) {
        sendResponse(['error' => 'Unauthorized'], 401);
    }

    $payload = verifyJWT($token);
    if (!$payload) {
        sendResponse(['error' => 'Invalid token'], 401);
    }

    if (!isset($data['id']) || !isset($data['url'])) {
        sendResponse(['error' => 'Missing required fields'], 400);
    }

    $id = (int)$data['id'];
    $url = $db->real_escape_string($data['url']);
    $active = isset($data['active']) ? (int)$data['active'] : 1;

    $query = "UPDATE social_media SET url = '$url', active = $active WHERE id = $id";

    if ($db->query($query)) {
        sendResponse(['success' => true, 'message' => 'Social media link updated']);
    } else {
        sendResponse(['error' => 'Failed to update social media link'], 500);
    }
}
?>
