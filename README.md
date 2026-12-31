# Mentor

Mentor: Full-stack learning platform built as a Single Page Application. The platform provides regular users to browse courses, view trainers, read events, make course purchases and leave reviews. Administrators have access to a dedicated dashboard to manage users, courses, trainers, events and monitor website.

**Live application:** <https://mentor-courses-hjereadyb9ccewdr.austriaeast-01.azurewebsites.net/frontend/>

| Test account | Email | Password |
| :--- | :--- | :--- |
| Admin | ```admin@mentorcourses.ba``` | ```Admin123!``` |
| User | ```ema@mentorcourses.ba``` | ```Student123!``` |

The test accounts work locally too.

Roles: admin, user. 

Entities: users, courses, categories, trainers, purchases, reviews.
 
## Technology stack
- Frontend: HTML, CSS, JavaScript, jQuery, Bootstrap 5, single-page application (SPA)
- Backend: PHP with FlightPHP (REST API), PDO, MySQL
- Frontend libraries: jQuery Validation, jQuery blockUI
- Local server: XAMPP
- Hosting: Docker (Apache + PHP 8.5) on Azure App Service, Azure Database for MySQL
 
## Folder structure
- frontend/: css/, assets/, views/ (HTML only, one file per view), js/
    - js/services/: the requests, one file per resource – the only files that use RestClient
    - js/controllers/: events and DOM, one file per view, started by app.js
    - js/validation.js: the validation rules of every form
- backend/: routes/, services/, dao/, middleware/, config/, logs/
- database/: Entity Relationship Diagram and .sql db file
- docs/: AI_LOG.md
- Dockerfile, .github/workflows/: production image and automatic deployment

## Entity-Relationship Diagram

![ERD](database/ERD.png)

| Relationship | Description |
| :---: | :---: |
| Categories -> Courses | One category can contain multiple courses. |
| Trainers -> Courses | One trainer can teach multiple courses. |
| Users -> Reviews | One user can write multiple reviews. |
| Users -> Purchases | One user can make multiple purchases. |
| Courses -> Reviews | One course can receive multiple reviews. |
| Courses -> Purchases | One course can be purchased multiple times. |

## Running Locally
1. Place project folder into:
    
    - XAMPP: ```C:\xampp\htdocs\```

2. Import the ```.sql``` file:

    - Start your local server (Start Apache and MySQL in the XAMPP control panel).
    - Open your browser and go to ```http://localhost/phpmyadmin```
    - Click on the "Import" tab at the top.
    - Click "Choose File" and select ```mentorcourses.sql``` file.
    - Click "Import" (or "Go") at the bottom. You should see a green success message, and the ```mentorcourses``` database will appear in the left sidebar.

3. Create the Configuration File:

    - Create a file named ```config.php``` inside the ```backend/config``` folder and add code from ```config.example.php```
    - Set your own ```JWT_SECRET``` (at least 32 random characters), e.g. the output of ```php -r "echo bin2hex(random_bytes(32));"```

4. Install the PHP dependencies (FlightPHP, firebase/php-jwt, swagger-php):

    - Open a terminal in the ```backend``` folder and run ```composer install```

5. Open the Project:

    - Open your web browser.
    - Navigate to project folder: ```http://localhost/Mentor/frontend```
    - API documentation (Swagger UI): ```http://localhost/Mentor/backend/public/v1/docs/``` – log in with ```POST /auth/login```, click **Authorize** and paste the token (without the word Bearer).

## Validation and Security

- **Client side** (```frontend/js/validation.js```): every form is checked with the same rules as the backend; an invalid form sends no request. This is only comfort for the user.
- **Server side** (```backend/utils/Validator.php``` + services): the real protection, answers 400. Rules that need the database (e.g. "email already exists") are only here.
- **Blocked page**: ```Utils.block()``` while a form is sent, ```Utils.unblock()``` on success and on error.
- **XSS**: every value from the API goes through ```Utils.escape()``` before it becomes HTML.
- **Security headers** (```SecurityHeadersMiddleware```): ```X-Content-Type-Options```, ```X-Frame-Options```, ```Referrer-Policy```, ```Cache-Control``` on every response.
- **Internal files**: ```backend/.htaccess``` answers 403 for logs, config and source folders.
- **Contact form**: ```POST /contact``` writes the message to ```logs/info.log```; it is not stored in the database and no email is sent.

## Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Authentication and Authorization

- **Register / login**: ```POST /auth/register``` and ```POST /auth/login``` return ```{"user": {...}, "token": "..."}```. Passwords are stored only as ```password_hash()``` (bcrypt). Registration always creates a regular user (role ```student```); a ```role``` sent by the client is ignored.
- **JWT**: signed with ```JWT_SECRET``` (HS256), valid for ```JWT_EXPIRATION``` seconds (24 h). The frontend keeps it in ```localStorage``` and sends ```Authorization: Bearer <token>``` with every request (```frontend/js/rest-client.js```).
- **Middleware** (```backend/middleware/```):

| Middleware | What it does | Answer when it fails |
| :--- | :--- | :---: |
| ```AuthMiddleware``` | verifies the JWT, puts the user into ```Flight::get('user')``` | 401 |
| ```RoleMiddleware``` | reusable role check, e.g. ```new RoleMiddleware([Roles::ADMIN])``` | 403 |
| ```SecurityHeadersMiddleware``` | adds four security headers to every response | – |
| ```RequestLogMiddleware``` | writes every request to ```logs/info.log``` | – |
| ```ErrorMiddleware``` | turns every exception into JSON ```{"status", "error"}```, writes 401/403/500/503 to ```logs/error.log``` | – |

- **Ownership** (```BaseService::check_owner()```): users can only read their own purchases and edit/delete their own reviews (403 otherwise). ```user_id``` is always taken from the token, never from the request body.

### Permission matrix

| Resource | Guest | User (```student```) | Admin |
| :--- | :---: | :---: | :---: |
| categories, trainers, courses | read | read | full CRUD |
| reviews | read (per course) | read; write own (only after buying); edit/delete own | full CRUD (moderation) |
| purchases | – | buy for themselves; read own | read all, record, refund, revenue |
| users | – | only own account (```/auth/me```) | full CRUD (cannot delete own account) |
| contact message | send | send | send |
| dashboard | – | own statistics | platform statistics |
| currency conversion (external API) | – | yes | yes |

Hiding admin buttons in the frontend (```.admin-only``` in ```frontend/css/app.css```) is only user experience – the backend checks every request.

## Logging

Both files are in ```backend/logs/``` and are never committed. Passwords and tokens are never logged.

```
[2026-12-20 21:23:16] INFO LOGIN user=1 role=admin
[2026-12-20 21:23:18] INFO POST /purchases 201 user=5 role=student 23ms        <- info.log: every request
[2026-12-20 21:20:50] ERROR GET /purchases 401 user=- role=- Missing authentication token.
[2026-12-20 21:23:18] ERROR GET /purchases/1 403 user=5 role=student You can only access your own purchases.
[2026-12-20 21:20:50] ERROR LOGIN FAILED email=admin@mentorcourses.ba            <- error.log: 401/403/500 + failed logins
[2026-12-20 22:13:07] INFO EXTERNAL API ExchangeRate-API pair EUR->USD amount=10 HTTP 200 257ms
[2026-12-20 22:13:08] ERROR EXTERNAL API FAILED ExchangeRate-API pair EUR->XXX amount=10 HTTP 404 error=unsupported-code 213ms
```

External API calls are logged by `CurrencyService` with the currency pair only. The request URL is never logged because it contains the API key.
