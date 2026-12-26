/*
 * Courses – public catalogue: category filter + search, both answered by the API.
 */
const CoursesController = {
    init: function () {
        CoursesController.loadCategories();             // calls load() when the dropdown is ready

        Validation.attach("#courses-filter-form", Validation.RULES.courseFilter, CoursesController.load);
        $("#courses-category").off("change").on("change", function () {
            $("#courses-search").val("");
            CoursesController.load();
        });
        $("#courses-list").off("click").on("click", ".course-link", function (event) {
            event.preventDefault();
            Utils.openCourse($(this).data("id"));
        });
    },

    /** A category clicked on the home page wins over the one selected before. */
    loadCategories: function () {
        const selected = sessionStorage.getItem(Constants.CATEGORY_KEY) || $("#courses-category").val();
        sessionStorage.removeItem(Constants.CATEGORY_KEY);
        if (selected) $("#courses-search").val("");
        CategoryService.getAll(function (categories) {
            $("#courses-category").html(Utils.options(categories, "id", c => c.name + " (" + c.course_count + ")", "All categories"));
            $("#courses-category").val(selected || "");
            CoursesController.load();
        });
    },

    /** Search text wins over the category filter; otherwise the category, otherwise everything. */
    load: function () {
        const q = $("#courses-search").val().trim();
        const categoryId = $("#courses-category").val();

        if (q) CourseService.search(q, CoursesController.render);
        else if (categoryId) CourseService.getByCategory(categoryId, CoursesController.render);
        else CourseService.getAll(CoursesController.render);
    },

    render: function (courses) {
        if (courses.length === 0) {
            $("#courses-list").html('<div class="col-12 text-center text-muted py-5">No courses found.</div>');
            return;
        }
        $("#courses-list").html(courses.map(CoursesController.card).join(""));
    },

    /** One course card in the template's style – also used by the home page. */
    card: function (course) {
        return `
            <div class="col-lg-4 col-md-6 d-flex align-items-stretch">
                <div class="course-item w-100">
                    <a href="#course-details" class="course-link" data-id="${Utils.escape(course.id)}">
                        <img src="${Utils.courseImage(course.id)}" class="img-fluid course-image" alt="">
                    </a>
                    <div class="course-content">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <p class="category">${Utils.escape(course.category_name)}</p>
                            <p class="price">${Utils.money(course.price)}</p>
                        </div>
                        <h3><a href="#course-details" class="course-link" data-id="${Utils.escape(course.id)}">${Utils.escape(course.name)}</a></h3>
                        <div class="trainer d-flex justify-content-between align-items-center">
                            <div class="trainer-profile d-flex align-items-center">
                                <img src="${Utils.trainerImage(course.trainer_id)}" class="img-fluid" alt="">
                                <span class="trainer-link">${Utils.escape(course.trainer_name)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>`;
    }
};
