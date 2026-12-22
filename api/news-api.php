<?php
require_once __DIR__ . '/config.php';

$db = Database::getInstance()->getConnection();
$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$segments = array_filter(explode('/', $path));

// Get action from query params or path
$action = $_GET['action'] ?? null;
$id = $_GET['id'] ?? null;

// Parse JSON body
$input = json_decode(file_get_contents('php://input'), true) ?? [];

// Merge GET and POST data
$data = array_merge($_GET, $input);

// Routes
if ($method === 'GET' && $action === 'list') {
    getNewsList();
} elseif ($method === 'GET' && $action === 'get' && $id) {
    getNewsItem($id);
} elseif ($method === 'POST' && $action === 'create') {
    createNews($data);
} elseif ($method === 'PUT' && $action === 'update' && $id) {
    updateNews($id, $data);
} elseif ($method === 'DELETE' && $action === 'delete' && $id) {
    deleteNews($id);
} else {
    sendResponse(['error' => 'Invalid request'], 400);
}

// Get all news (public endpoint)
function getNewsList() {
    global $db;

    $page = max(1, (int)($_GET['page'] ?? 1));
    $limit = max(1, min(100, (int)($_GET['limit'] ?? 10)));
    $offset = ($page - 1) * $limit;

    $result = $db->query("
        SELECT id, title, slug, content, featured_image, date_published, created_at
        FROM news
        WHERE is_published = 1
        ORDER BY date_published DESC
        LIMIT " . (int)$offset . ", " . (int)$limit . "
    ");

    if (!$result) {
        error_log('News list query failed: ' . $db->error);
        sendResponse(['error' => 'Failed to retrieve news'], 500);
    }

    $news = [];
    while ($row = $result->fetch_assoc()) {
        $news[] = $row;
    }

    // Get total count
    $count_result = $db->query("SELECT COUNT(*) as total FROM news WHERE is_published = 1");
    $count = $count_result->fetch_assoc()['total'];

    sendResponse([
        'success' => true,
        'data' => $news,
        'pagination' => [
            'page' => (int)$page,
            'limit' => (int)$limit,
            'total' => (int)$count,
            'pages' => ceil($count / $limit)
        ]
    ]);
}

// Get single news item (public endpoint)
function getNewsItem($id) {
    global $db;

    $id = (int)$id;
    $result = $db->query("SELECT * FROM news WHERE id = $id AND is_published = 1");
    $news = $result->fetch_assoc();

    if (!$news) {
        sendResponse(['error' => 'News not found'], 404);
    }

    sendResponse(['success' => true, 'data' => $news]);
}

// Create news (admin endpoint)
function createNews($data) {
    global $db;

    // Verify admin token
    $token = getAuthToken();
    if (!$token || !verifyJWT($token)) {
        sendResponse(['error' => 'Unauthorized'], 401);
    }

    // Validate required fields
    $validation = validateInput($data, [
        'title' => 'string',
        'content' => 'string',
        'date_published' => 'string'
    ]);

    if ($validation) {
        sendResponse(['error' => $validation], 400);
    }

    $title = $data['title'];
    $slug = generateSlug($data['title']);
    $content = $data['content'];
    $featured_image = $data['featured_image'] ?? null;
    $date_published = $data['date_published'];
    $is_published = (int)($data['is_published'] ?? 1);

    $stmt = $db->prepare("INSERT INTO news (title, slug, content, featured_image, date_published, is_published)
                          VALUES (?, ?, ?, ?, ?, ?)");
    if (!$stmt) {
        error_log('News create prepare failed: ' . $db->error);
        sendResponse(['error' => 'Server error'], 500);
    }

    $stmt->bind_param("sssssi", $title, $slug, $content, $featured_image, $date_published, $is_published);
    if (!$stmt->execute()) {
        error_log('News create execute failed: ' . $stmt->error);
        sendResponse(['error' => 'Failed to create news'], 500);
    }

    $id = $db->insert_id;
    $stmt->close();
    sendResponse(['success' => true, 'id' => $id], 201);
}

// Update news (admin endpoint)
function updateNews($id, $data) {
    global $db;

    // Verify admin token
    $token = getAuthToken();
    if (!$token || !verifyJWT($token)) {
        sendResponse(['error' => 'Unauthorized'], 401);
    }

    $id = (int)$id;

    // Check if news exists
    $check_stmt = $db->prepare("SELECT id FROM news WHERE id = ?");
    $check_stmt->bind_param("i", $id);
    $check_stmt->execute();
    $result = $check_stmt->get_result();
    if (!$result->fetch_assoc()) {
        $check_stmt->close();
        sendResponse(['error' => 'News not found'], 404);
    }
    $check_stmt->close();

    $updates = [];
    $types = "";
    $values = [];

    if (isset($data['title'])) {
        $updates[] = "title = ?";
        $types .= "s";
        $values[] = $data['title'];
    }
    if (isset($data['content'])) {
        $updates[] = "content = ?";
        $types .= "s";
        $values[] = $data['content'];
    }
    if (isset($data['featured_image'])) {
        $updates[] = "featured_image = ?";
        $types .= "s";
        $values[] = $data['featured_image'];
    }
    if (isset($data['date_published'])) {
        $updates[] = "date_published = ?";
        $types .= "s";
        $values[] = $data['date_published'];
    }
    if (isset($data['is_published'])) {
        $updates[] = "is_published = ?";
        $types .= "i";
        $values[] = (int)$data['is_published'];
    }

    if (empty($updates)) {
        sendResponse(['error' => 'No fields to update'], 400);
    }

    $query = "UPDATE news SET " . implode(', ', $updates) . " WHERE id = ?";
    $types .= "i";
    $values[] = $id;

    $stmt = $db->prepare($query);
    if (!$stmt) {
        error_log('News update prepare failed: ' . $db->error);
        sendResponse(['error' => 'Server error'], 500);
    }

    $stmt->bind_param($types, ...$values);
    if (!$stmt->execute()) {
        error_log('News update execute failed: ' . $stmt->error);
        $stmt->close();
        sendResponse(['error' => 'Failed to update news'], 500);
    }
    $stmt->close();
    sendResponse(['success' => true]);
}

// Delete news (admin endpoint)
function deleteNews($id) {
    global $db;

    // Verify admin token
    $token = getAuthToken();
    if (!$token || !verifyJWT($token)) {
        sendResponse(['error' => 'Unauthorized'], 401);
    }

    $id = (int)$id;

    if ($db->query("DELETE FROM news WHERE id = $id")) {
        sendResponse(['success' => true]);
    } else {
        sendResponse(['error' => 'Failed to delete news'], 500);
    }
}

// Generate URL-friendly slug
function generateSlug($title) {
    $slug = strtolower(trim($title));
    $slug = preg_replace('/[^a-z0-9]+/', '-', $slug);
    $slug = trim($slug, '-');
    return $slug;
}
?>
