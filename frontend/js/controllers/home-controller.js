/*
 * Home – counters, categories, popular courses and trainers from the public API.
 */
const HomeController = {
    ICONS: ["bi-code-slash", "bi-graph-up", "bi-palette", "bi-cpu", "bi-camera", "bi-translate", "bi-briefcase", "bi-heart-pulse"],

    init: function () {
        HomeController.load();

        $("#home-categories").off("click").on("click", ".category-link", function (event) {
            event.preventDefault();
            sessionStorage.setItem(Constants.CATEGORY_KEY, $(this).data("id"));
            window.location.hash = "#courses";
        });
        $("#home-courses").off("click").on("click", ".course-link", function (event) {
            event.preventDefault();
            Utils.openCourse($(this).data("id"));
        });
    },

    load: function () {
        CourseService.getAll(function (courses) {
            $("#home-count-courses").text(courses.length);
            HomeController.renderCourses(courses.slice(0, 3));
        });
        CategoryService.getAll(function (categories) {
            $("#home-count-categories").text(categories.length);
            HomeController.renderCategories(categories);
        });
        TrainerService.getAll(function (trainers) {
            $("#home-count-trainers").text(trainers.length);
            HomeController.renderTrainers(trainers.slice(0, 3));
        });
    },

    renderCourses: function (courses) {
        $("#home-courses").html(courses.length ? courses.map(CoursesController.card).join("")
            : '<div class="col-12 text-center text-muted">No courses yet.</div>');
    },

    renderCategories: function (categories) {
        $("#home-categories").html(categories.map((category, index) => `
            <div class="col-lg-3 col-md-4">
                <div class="features-item">
                    <i class="bi ${HomeController.ICONS[index % HomeController.ICONS.length]} text-accent"></i>
                    <h3><a href="#courses" class="stretched-link category-link" data-id="${Utils.escape(category.id)}">${Utils.escape(category.name)}</a></h3>
                </div>
            </div>`).join(""));
    },

    renderTrainers: function (trainers) {
        $("#home-trainers").html(trainers.map(trainer => `
            <div class="col-lg-4 col-md-6 d-flex">
                <div class="member w-100">
                    <img src="${Utils.trainerImage(trainer.id)}" class="img-fluid trainer-photo" alt="">
                    <div class="member-content">
                        <h4>${Utils.escape(trainer.first_name + " " + trainer.last_name)}</h4>
                        <span>${Utils.escape(trainer.specialty || "Trainer")}</span>
                        <p><a href="#trainers">See all trainers and their courses</a></p>
                    </div>
                </div>
            </div>`).join(""));
    }
};
