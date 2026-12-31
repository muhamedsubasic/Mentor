/*
 * Admin – courses: list + add/edit/delete. The modal's selects are filled from the API.
 */
const AdminCoursesController = {
    courses: [],

    init: function () {
        AdminCoursesController.load();
        AdminCoursesController.loadSelects();

        $("#add-course-button").off("click").on("click", function () {
            Validation.reset("#course-form");
            $("#course-modal-title").text("Add Course");
            Utils.showModal("#course-modal");
        });
        Validation.attach("#course-form", Validation.RULES.course, AdminCoursesController.save);
        $("#confirm-delete-course").off("click").on("click", AdminCoursesController.remove);

        $("#courses-table").off("click")
            .on("click", ".btn-edit", function () { AdminCoursesController.openEditModal($(this).data("id")); })
            .on("click", ".btn-delete", function () { AdminCoursesController.openDeleteModal($(this).data("id")); });
    },

    load: function () {
        CourseService.getAll(function (courses) {
            AdminCoursesController.courses = courses;
            AdminCoursesController.render(courses);
        });
    },

    /** Category and trainer dropdowns – always fresh, an admin may have added one meanwhile. */
    loadSelects: function () {
        CategoryService.getAll(function (categories) {
            $("#course-category").html(Utils.options(categories, "id", c => c.name, "Choose a category"));
        });
        TrainerService.getAll(function (trainers) {
            $("#course-trainer").html(Utils.options(trainers, "id", t => t.first_name + " " + t.last_name, "Choose a trainer"));
        });
    },

    render: function (courses) {
        if (courses.length === 0) {
            $("#courses-table").html(Utils.emptyRow(6, "No courses yet."));
            return;
        }
        $("#courses-table").html(courses.map(course => `
            <tr>
                <td>${Utils.escape(course.id)}</td>
                <td><strong>${Utils.escape(course.name)}</strong></td>
                <td>${Utils.escape(course.category_name)}</td>
                <td>${Utils.escape(course.trainer_name)}</td>
                <td>${Utils.money(course.price)}</td>
                <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-primary btn-edit" data-id="${Utils.escape(course.id)}" title="Edit"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-sm btn-danger btn-delete" data-id="${Utils.escape(course.id)}" title="Delete"><i class="bi bi-trash"></i></button>
                </td>
            </tr>`).join(""));
    },

    openEditModal: function (id) {
        const course = AdminCoursesController.courses.find(c => c.id === id);
        Validation.reset("#course-form");
        Utils.fillForm("#course-form", {
            id: course.id, name: course.name, category_id: course.category_id, trainer_id: course.trainer_id, price: course.price
        });
        $("#course-modal-title").text("Edit Course");
        Utils.showModal("#course-modal");
    },

    save: function (course) {
        const done = function () {
            Utils.unblock();
            Utils.hideModal("#course-modal");
            Utils.toast("Course saved.");
            AdminCoursesController.load();
        };
        const failed = function (message) {
            Utils.unblock();
            Utils.toast(message, "danger");       // rules only the server can check
        };

        Utils.block();
        if (course.id) {
            CourseService.update(course.id, course, done, failed);
        } else {
            CourseService.create(course, done, failed);
        }
    },

    openDeleteModal: function (id) {
        const course = AdminCoursesController.courses.find(c => c.id === id);
        $("#delete-course-name").text(course.name);
        $("#confirm-delete-course").data("id", id);
        Utils.showModal("#delete-course-modal");
    },

    remove: function () {
        Utils.block();
        CourseService.remove($("#confirm-delete-course").data("id"), function () {
            Utils.unblock();
            Utils.hideModal("#delete-course-modal");
            Utils.toast("Course deleted.");
            AdminCoursesController.load();
        }, function (message) {
            Utils.unblock();
            Utils.hideModal("#delete-course-modal");
            Utils.toast(message, "danger");       // e.g. "This course has 1 purchase(s) and cannot be deleted."
        });
    }
};
