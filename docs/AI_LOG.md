# AI usage log

> Required by the project rules: one section per milestone with the AI tools used, the most
> important prompts, and **at least two cases where the AI was wrong** – what was wrong,
> how it was noticed, and how it was fixed. If you do not use AI, write that here.

## Milestone 1 – Setup, static frontend, ERD

**Tools used:** Deepseek (static HTML views, CSS layout), reviewed and adjusted by hand.

**Most important prompts**
- "Create User and Admin pages following layout of the template, reuse templates CSS where possible. Admin page should contain sidebar with dashboard, users list, courses and purchases. User sidebar should contain Overview, My Courses and Subscription. Following SPApp from app.js for navigation"
- "Implement a fix to app.js where SPApp will not break main.js animations from the template"

**Cases where the AI was wrong**
1. *What:* The sidebar was not following SPApp navigation properly.

   *How noticed:* There was page refreshes.

   *Fix:* In app.js implemented when to change the views, when the sidebar should be shown and when not. Added back Hiding sections which Ai removed.

2. *What:* Animations were not played

   *How noticed:* Animations were not played for each page.

   *Fix:* .

## Milestone 2 - Database and DAO Layer

**Tools used:** Deepseek

**Most important prompts**
- "Using mentor.sql create an updated image of entity relationship diagram"

**Cases where the AI was wrong**

1. No issues with creation

## Milestone 3 – Business logic, presentation layer, OpenAPI and external API

**Tools used:** Copilot, for the external API integration (`CurrencyService`, `CurrencyRoutes`, `CurrencyPaths`). All of it was reviewed by hand.

**Most important prompts**
- "Create a CurrencyService that converts a course price between currencies using ExchangeRate-API v6 (pair endpoint) with curl. Validate amount, from and to, and keep the API key out of the code."
- "Add a GET /currency/convert route that only calls the service, and document it in OpenAPI with 200, 400 and 503 responses"

**Cases where the AI was wrong**

1. *What:* The first version of `CurrencyService` had the API key written directly into the request URL in the service.

   *How noticed:* Reviewing the code against the project rule that keys and secrets belong only in `config.php`, which is not committed.

   *Fix:* Moved the key to `Config::EXCHANGE_API_KEY()` and `Config::EXCHANGE_API_BASE()` in `config.php`, with a placeholder (`your-key-here`) in `config.example.php`.

3. *What:* Converting a currency to itself (e.g. EUR → EUR) still called the external API, which wasted a request from the free quota.

   *How noticed:* Reviewing the service logic.

   *Fix:* When `from` and `to` are the same, the service returns the amount with rate 1.0 without calling the API.

## Milestone 4 – Authentication, authorization, middleware, logging, connected frontend

**Tools used:** Copilot, for the frontend pages and JavaScript to add more and fix existing. All of it was reviewed by hand.

**Most important prompts**
- "Connect the frontend to the backend: AJAX for every view, JWT on every request, 401 → login, 403 → message, role-based UI and no static data"
- "Do not add new libraries: use Bootstrap toasts and plain tables instead of toastr and DataTables"

**Cases where the AI was wrong**

1. *What:* `course-details.html` reused element ids (`course-name`, `course-price`, `review-form`, ...) that also exist in the admin modals. Because spapp keeps every loaded view in the DOM, `$("#review-form")` would have selected the wrong form.

   *How noticed:* A check that lists duplicate id values across all views.

   *Fix:* Renamed the course-details ids to `detail-(name-of-detail)` and updated `course-details-page.js` to match.

2. *What:* The role dropdown in the admin user modal (`admin-users.html`) only offered Admin and User, but one seed account has the `trainer` role. Editing that user would have shown the wrong role and changed it on save.

   *How noticed:* Comparing the dropdown options with the roles in the database.

   *Fix:* Added a Trainer option to the dropdown.

## Milestone 5 – Frontend MVC, validations, security, deployment

**Tools used:** Copilot, for the refactoring into services and controllers, the validation rules, the security headers and the deployment.

**Most important prompts**
- "Guide me how to deploy the application with the GitHub Student Pack" (chosen: Azure for Students)

**Cases where the AI was wrong**

1. *What:* Invalid fields on the login, register and contact forms showed a message but no red border, because the CSS of the template was stronger than Bootstrap's `is-invalid`.

   *How noticed:* Comparing the register form and the admin modal.

   *Fix:* An extra rule in `css/app.css`.
