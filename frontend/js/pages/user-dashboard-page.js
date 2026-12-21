/*
 * User dashboard – personal statistics (GET /dashboard) and the own profile (GET/PUT /auth/me).
 */
const UserDashboardPage = {
    init: function () {
        $("#user-dashboard-name").text(Auth.getUser().first_name);
        UserDashboardPage.load();

        $("#profile-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            UserDashboardPage.saveProfile(Utils.formData("#profile-form"));
        });

        $("#user-recent-purchases").off("click").on("click", ".course-link", function (event) {
            event.preventDefault();
            Utils.openCourse($(this).data("id"));
        });
    },

    load: function () {
        RestClient.get("dashboard", function (stats) {
            UserDashboardPage.render(stats);
        });
        RestClient.get("auth/me", function (user) {
            Utils.fillForm("#profile-form", { email: user.email, first_name: user.first_name, last_name: user.last_name });
        });
    },

    render: function (stats) {
        $("#stat-courses-owned").text(stats.courses_owned);
        $("#stat-total-spent").text(Utils.money(stats.total_spent));
        $("#stat-my-reviews").text(stats.reviews);

        if (stats.recent_purchases.length === 0) {
            $("#user-recent-purchases").html('<li class="list-group-item text-muted">You have not bought a course yet. <a href="#courses">Browse courses</a></li>');
            return;
        }
        $("#user-recent-purchases").html(stats.recent_purchases.map(purchase => `
            <li class="list-group-item d-flex justify-content-between align-items-center">
                <a href="#course-details" class="course-link" data-id="${purchase.course_id}">${Utils.escape(purchase.course_name)}</a>
                <span class="text-muted small">${Utils.formatDate(purchase.purchased_at)} · ${Utils.money(purchase.amount)}</span>
            </li>`).join(""));
    },

    saveProfile: function (profile) {
        RestClient.put("auth/me", profile, function (user) {
            $("#profile-password, #profile-password-confirm").val("");
            $("#user-dashboard-name").text(user.first_name);
            Utils.toast("Profile saved. Your new name is shown everywhere after the next login.");
        }, function (message) {
            Utils.toast(message, "danger");
        });
    }
};
