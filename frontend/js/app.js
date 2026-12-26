/*
 * Application bootstrap.
 *
 * spapp shows one <section> per URL hash (#courses, #admin-users...). For every view we register
 * an onReady callback: it runs EVERY time the view is shown and starts the view's controller,
 * which loads fresh data with AJAX.
 *
 * The guard below is only user experience: the backend checks every request again
 * (AuthMiddleware -> 401, RoleMiddleware -> 403).
 */
$(document).ready(function () {
    const AUTH_VIEWS = ["login", "register"];

    const CONTROLLERS = {
        "home": HomeController,
        "courses": CoursesController,
        "course-details": CourseDetailsController,
        "trainers": TrainersController,
        "contact": ContactController,
        "login": LoginController,
        "register": RegisterController,
        "admin-dashboard": AdminDashboardController,
        "admin-users": AdminUsersController,
        "admin-courses": AdminCoursesController,
        "admin-categories": AdminCategoriesController,
        "admin-trainers": AdminTrainersController,
        "admin-purchases": AdminPurchasesController,
        "admin-reviews": AdminReviewsController,
        "user-dashboard": UserDashboardController,
        "user-courses": UserCoursesController,
        "user-purchases": UserPurchasesController
    };

    const app = $.spapp({
        templateDir: "./views/",
        defaultView: "home",
        pageNotFound: false
    });

    function redirectFor(view) {
        const user = Auth.getUser();
        if (AUTH_VIEWS.includes(view)) {
            return user ? { hash: Auth.homeView() } : null;
        }
        if (view.startsWith("admin-")) {
            if (!user) return { hash: "#login", message: "Please log in first." };
            if (user.role !== Constants.ADMIN_ROLE) {
                return { hash: "#user-dashboard", message: "This page is only available to administrators." };
            }
        }
        if (view.startsWith("user-")) {
            if (!user) return { hash: "#login", message: "Please log in first." };
            if (user.role === Constants.ADMIN_ROLE) return { hash: "#admin-dashboard" };
        }
        return null;
    }

    $("main#spapp > section").each(function () {
        const view = $(this).attr("id");
        app.route({
            view: view,
            onReady: function () {
                if (typeof window.initSPAWidgets === "function") {
                    window.initSPAWidgets();
                }
                if (CONTROLLERS[view] && redirectFor(view) === null) {
                    CONTROLLERS[view].init();
                }
            }
        });
    });

    function updateRoleUI() {
        const user = Auth.getUser();
        $("body")
            .toggleClass("role-guest", user === null)
            .toggleClass("role-admin", user !== null && user.role === Constants.ADMIN_ROLE)
            .toggleClass("role-student", user !== null && user.role === Constants.STUDENT_ROLE);

        if (user) {
            const name = user.first_name + " " + user.last_name;
            $("#header-user-name").text(user.first_name);
            $("#header-account-link").attr("href", Auth.homeView());
            $(".js-sidebar-user").text(name);
        }
    }

    function onViewChange() {
        const view = location.hash.slice(1) || "home";
        if (!document.getElementById(view) || !$("#" + view).parent().is("main#spapp")) {
            return;                                   
        }

        const redirect = redirectFor(view);
        if (redirect) {
            if (redirect.message) Utils.toast(redirect.message, "warning");
            window.location.hash = redirect.hash;
            return;
        }
        updateRoleUI();

        $("main#spapp > section").css("display", "none");
        $("#" + view).css("display", "block");

        const isAdmin = view.startsWith("admin-");
        const isUser = view.startsWith("user-");
        const isAuth = AUTH_VIEWS.includes(view);

        $("#header, #footer, #admin-sidebar, #user-sidebar").hide();
        $("body").removeClass("admin-mode user-mode auth-mode");

        if (isAdmin) {
            $("#admin-sidebar").show();
            $("body").addClass("admin-mode");
        } else if (isUser) {
            $("#user-sidebar").show();
            $("body").addClass("user-mode");
        } else if (isAuth) {
            $("body").addClass("auth-mode");
        } else {
            $("#header, #footer").show();
        }

        if (isAdmin) {
            $(".admin-sidebar .nav-link").removeClass("active");
            $(".admin-sidebar .nav-link[href='#" + view + "']").addClass("active");
        } else if (isUser) {
            $(".user-sidebar .nav-link").removeClass("active");
            $(".user-sidebar .nav-link[href='#" + view + "']").addClass("active");
        } else {
            $("#main-nav .nav-link").removeClass("active");
            $("#main-nav .nav-link[href='#" + view + "']").addClass("active");
        }

        const title = $(".nav-link[href='#" + view + "']").first().text().trim() || view;
        document.title = title + " - Mentor";

        if (document.body.classList.contains("mobile-nav-active")) {
            const btn = document.querySelector(".mobile-nav-toggle");
            document.body.classList.remove("mobile-nav-active");
            if (btn) {
                btn.classList.remove("bi-x");
                btn.classList.add("bi-list");
            }
        }

        window.scrollTo(0, 0);
    }

    $(document).on("click", ".js-logout", function (event) {
        event.preventDefault();
        Auth.logout();
    });

    window.addEventListener("hashchange", onViewChange);
    onViewChange();

    app.run();
});
