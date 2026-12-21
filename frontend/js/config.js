/*
 * Frontend configuration.
 *
 * The backend folder lives next to the frontend folder (XAMPP):
 *   http://localhost/Mentor/frontend/index.html  ->  http://localhost/Mentor/backend/
 * so the API URL is calculated from the current page – no editing needed after deployment.
 */
const Constants = {
    API_BASE_URL: window.location.origin + window.location.pathname.replace(/frontend\/.*$/, "backend/"),
    ADMIN_ROLE: "admin",
    STUDENT_ROLE: "student",          // the regular "user" role of Mentor
    TOKEN_KEY: "mentor_token",
    COURSE_KEY: "mentor_course_id",   // which course the course-details view shows
    CATEGORY_KEY: "mentor_category_id" // category chosen on the home page -> courses view
};
