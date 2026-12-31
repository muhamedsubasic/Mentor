/*
 * My Courses – the courses the logged-in user bought.
 * GET /purchases returns ONLY the user's own purchases (filtered in SQL on the backend).
 */
const UserCoursesController = {
    init: function () {
        UserCoursesController.load();

        $("#user-courses-list").off("click").on("click", ".course-link", function (event) {
            event.preventDefault();
            Utils.openCourse($(this).data("id"));
        });
    },

    load: function () {
        PurchaseService.getAll(function (purchases) {
            UserCoursesController.render(purchases);
        });
    },

    render: function (purchases) {
        if (purchases.length === 0) {
            $("#user-courses-list").html(`
                <div class="col-12">
                    <div class="card border-0 shadow-sm p-4 text-center text-muted">
                        You have not bought a course yet. <a href="#courses">Browse courses</a>
                    </div>
                </div>`);
            return;
        }
        $("#user-courses-list").html(purchases.map(purchase => `
            <div class="col-md-6 col-lg-4">
                <div class="card border-0 shadow-sm h-100">
                    <img src="${Utils.courseImage(purchase.course_id)}" class="card-img-top user-course-image" alt="">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${Utils.escape(purchase.course_name)}</h5>
                        <p class="card-text text-muted small">Bought on ${Utils.formatDate(purchase.purchased_at)}</p>
                        <a href="#course-details" class="btn btn-primary w-100 mt-auto course-link" data-id="${Utils.escape(purchase.course_id)}">Go to Course &amp; Review</a>
                    </div>
                </div>
            </div>`).join(""));
    }
};
