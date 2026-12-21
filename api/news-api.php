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

    $page = $_GET['page'] ?? 1;
    $limit = $_GET['limit'] ?? 10;
    $offset = ($page - 1) * $limit;

    $result = $db->query("
        SELECT id, title, slug, excerpt, featured_image, date_published, created_at
        FROM news
        WHERE is_published = 1
        ORDER BY date_published DESC
        LIMIT $offset, $limit
    ");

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

    $title = $db->real_escape_string($data['title']);
    $slug = generateSlug($data['title']);
    $excerpt = $db->real_escape_string($data['excerpt'] ?? substr(strip_tags($data['content']), 0, 200));
    $content = $db->real_escape_string($data['content']);
    $featured_image = $data['featured_image'] ?? null;
    $date_published = $db->real_escape_string($data['date_published']);
    $is_published = $data['is_published'] ?? 1;

    $featured_image_sql = $featured_image ? "'$featured_image'" : "NULL";

    $query = "INSERT INTO news (title, slug, excerpt, content, featured_image, date_published, is_published)
              VALUES ('$title', '$slug', '$excerpt', '$content', $featured_image_sql, '$date_published', $is_published)";

    if ($db->query($query)) {
        sendResponse(['success' => true, 'id' => $db->insert_id], 201);
    } else {
        sendResponse(['error' => 'Failed to create news'], 500);
    }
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
    $result = $db->query("SELECT id FROM news WHERE id = $id");
    if (!$result->fetch_assoc()) {
        sendResponse(['error' => 'News not found'], 404);
    }

    $updates = [];
    if (isset($data['title'])) $updates[] = "title = '" . $db->real_escape_string($data['title']) . "'";
    if (isset($data['excerpt'])) $updates[] = "excerpt = '" . $db->real_escape_string($data['excerpt']) . "'";
    if (isset($data['content'])) $updates[] = "content = '" . $db->real_escape_string($data['content']) . "'";
    if (isset($data['featured_image'])) $updates[] = "featured_image = '" . $db->real_escape_string($data['featured_image']) . "'";
    if (isset($data['date_published'])) $updates[] = "date_published = '" . $db->real_escape_string($data['date_published']) . "'";
    if (isset($data['is_published'])) $updates[] = "is_published = " . (int)$data['is_published'];

    if (empty($updates)) {
        sendResponse(['error' => 'No fields to update'], 400);
    }

    $query = "UPDATE news SET " . implode(', ', $updates) . " WHERE id = $id";

    if ($db->query($query)) {
        sendResponse(['success' => true]);
    } else {
        sendResponse(['error' => 'Failed to update news'], 500);
    }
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
