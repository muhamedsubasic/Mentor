/*
 * Admin dashboard – platform statistics from GET /dashboard (the backend answers per role).
 */
const AdminDashboardController = {
    init: function () {
        const user = Auth.getUser();
        $("#admin-dashboard-name").text(user.first_name + " " + user.last_name);
        AdminDashboardController.load();
    },

    load: function () {
        DashboardService.getStats(function (stats) {
            AdminDashboardController.render(stats);
        });
    },

    render: function (stats) {
        $("#stat-revenue").text(Utils.money(stats.revenue));
        $("#stat-users").text(stats.users);
        $("#stat-purchases").text(stats.purchases);
        $("#stat-reviews").text(stats.reviews);
        $("#stat-courses").text(stats.courses);
        $("#stat-categories").text(stats.categories);
        $("#stat-trainers").text(stats.trainers);

        if (stats.recent_purchases.length === 0) {
            $("#admin-recent-purchases").html(Utils.emptyRow(4, "No purchases yet."));
            return;
        }
        $("#admin-recent-purchases").html(stats.recent_purchases.map(purchase => `
            <tr>
                <td>${Utils.escape(purchase.user_name)}</td>
                <td>${Utils.escape(purchase.course_name)}</td>
                <td>${Utils.money(purchase.amount)}</td>
                <td>${Utils.formatDate(purchase.purchased_at)}</td>
            </tr>`).join(""));
    }
};
