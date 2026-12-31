<?php
/*
 * Entry point of the REST API.
 *
 *   HTTP request -> [middleware] -> routes (presentation) -> services (business logic) -> dao (data access) -> MySQL
 */
require __DIR__ . '/vendor/autoload.php';

if (!file_exists(__DIR__ . '/config/config.php')) {
    http_response_code(500);
    exit('Missing backend/config/config.php – copy config.example.php to config.php and set your values.');
}

require_once __DIR__ . '/rest/services/CategoryService.php';
require_once __DIR__ . '/rest/services/CourseService.php';
require_once __DIR__ . '/rest/services/TrainerService.php';
require_once __DIR__ . '/rest/services/PurchaseService.php';
require_once __DIR__ . '/rest/services/UserService.php';
require_once __DIR__ . '/rest/services/ReviewService.php';
require_once __DIR__ . '/rest/services/CurrencyService.php';
require_once __DIR__ . '/rest/services/AuthService.php';
require_once __DIR__ . '/rest/services/DashboardService.php';
require_once __DIR__ . '/rest/services/ContactService.php';

require_once __DIR__ . '/middleware/AuthMiddleware.php';
require_once __DIR__ . '/middleware/RoleMiddleware.php';
require_once __DIR__ . '/middleware/RequestLogMiddleware.php';
require_once __DIR__ . '/middleware/ErrorMiddleware.php';
require_once __DIR__ . '/middleware/SecurityHeadersMiddleware.php';
require_once __DIR__ . '/utils/Roles.php';
require_once __DIR__ . '/utils/Logger.php';

// Register services once, use them in every route: Flight::course_service()->...
Flight::register('category_service',  'CategoryService');
Flight::register('course_service',    'CourseService');
Flight::register('trainer_service',   'TrainerService');
Flight::register('purchase_service',  'PurchaseService');
Flight::register('user_service',      'UserService');
Flight::register('review_service',    'ReviewService');
Flight::register('currency_service',  'CurrencyService');
Flight::register('auth_service',      'AuthService');
Flight::register('dashboard_service', 'DashboardService');
Flight::register('contact_service',   'ContactService');

/* ---------- Global middleware ---------- */

// 1. Request logging: every request -> logs/info.log
$request_logger = new RequestLogMiddleware();
Flight::before('start', function () use ($request_logger) {
    $request_logger->before();
});

// 2. Security headers on every response
$security_headers = new SecurityHeadersMiddleware();
Flight::before('start', function () use ($security_headers) {
    $security_headers->before();
});

// 3. Error handling: every unhandled exception -> JSON response (+ logs/error.log)
$error_handler = new ErrorMiddleware();
Flight::map('error', [$error_handler, 'handle']);
Flight::map('notFound', [$error_handler, 'not_found']);

/* ---------- Public routes (no token needed) ---------- */

Flight::route('GET /', function () {
    Flight::json(['app' => 'MentorCourses API', 'message' => 'The backend is running.', 'docs' => 'public/v1/docs/']);
});

// POST /auth/register, POST /auth/login (public); /auth/me has its own AuthMiddleware
require_once __DIR__ . '/rest/routes/AuthRoutes.php';

// POST /contact (public)
require_once __DIR__ . '/rest/routes/ContactRoutes.php';

// The catalogue: GET is public (guests browse courses), POST/PUT/DELETE have Auth + Role[admin] per route
require_once __DIR__ . '/rest/routes/CategoryRoutes.php';
require_once __DIR__ . '/rest/routes/CourseRoutes.php';
require_once __DIR__ . '/rest/routes/TrainerRoutes.php';

/* ---------- Protected routes ----------
 * AuthMiddleware runs before EVERY route in this group: written once, impossible to forget.
 * Admin-only routes additionally have  ->addMiddleware(new RoleMiddleware([Roles::ADMIN]))
 */
Flight::group('', function () {
    require_once __DIR__ . '/rest/routes/PurchaseRoutes.php';
    require_once __DIR__ . '/rest/routes/ReviewRoutes.php';
    require_once __DIR__ . '/rest/routes/UserRoutes.php';
    require_once __DIR__ . '/rest/routes/DashboardRoutes.php';
    require_once __DIR__ . '/rest/routes/CurrencyRoutes.php';
}, [new AuthMiddleware()]);

Flight::start();
