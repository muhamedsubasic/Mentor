/*
 * Admin – courses: list + add/edit/delete. The modal's selects are filled from the API.
 */
const AdminCoursesPage = {
    courses: [],

    init: function () {
        AdminCoursesPage.load();
        AdminCoursesPage.loadSelects();

        $("#add-course-button").off("click").on("click", function () {
            $("#course-form")[0].reset();
            $("#course-form [name=id]").val("");
            $("#course-modal-title").text("Add Course");
            Utils.showModal("#course-modal");
        });
        $("#course-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            AdminCoursesPage.save(Utils.formData("#course-form"));
        });
        $("#confirm-delete-course").off("click").on("click", AdminCoursesPage.remove);

        $("#courses-table").off("click")
            .on("click", ".btn-edit", function () { AdminCoursesPage.openEditModal($(this).data("id")); })
            .on("click", ".btn-delete", function () { AdminCoursesPage.openDeleteModal($(this).data("id")); });
    },

    load: function () {
        RestClient.get("courses", function (courses) {
            AdminCoursesPage.courses = courses;
            AdminCoursesPage.render(courses);
        });
    },

    /** Category and trainer dropdowns – always fresh, an admin may have added one meanwhile. */
    loadSelects: function () {
        RestClient.get("categories", function (categories) {
            $("#course-category").html(Utils.options(categories, "id", c => c.name, "Choose a category"));
        });
        RestClient.get("trainers", function (trainers) {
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
                <td>${course.id}</td>
                <td><strong>${Utils.escape(course.name)}</strong></td>
                <td>${Utils.escape(course.category_name)}</td>
                <td>${Utils.escape(course.trainer_name)}</td>
                <td>${Utils.money(course.price)}</td>
                <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-primary btn-edit" data-id="${course.id}" title="Edit"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-sm btn-danger btn-delete" data-id="${course.id}" title="Delete"><i class="bi bi-trash"></i></button>
                </td>
            </tr>`).join(""));
    },

    openEditModal: function (id) {
        const course = AdminCoursesPage.courses.find(c => c.id === id);
        Utils.fillForm("#course-form", {
            id: course.id, name: course.name, category_id: course.category_id, trainer_id: course.trainer_id, price: course.price
        });
        $("#course-modal-title").text("Edit Course");
        Utils.showModal("#course-modal");
    },

    save: function (course) {
        const done = function () {
            Utils.hideModal("#course-modal");
            Utils.toast("Course saved.");
            AdminCoursesPage.load();
        };
        if (course.id) {
            RestClient.put("courses/" + course.id, course, done);
        } else {
            RestClient.post("courses", course, done);
        }
    },

    openDeleteModal: function (id) {
        const course = AdminCoursesPage.courses.find(c => c.id === id);
        $("#delete-course-name").text(course.name);
        $("#confirm-delete-course").data("id", id);
        Utils.showModal("#delete-course-modal");
    },

    remove: function () {
        RestClient.delete("courses/" + $("#confirm-delete-course").data("id"), function () {
            Utils.hideModal("#delete-course-modal");
            Utils.toast("Course deleted.");
            AdminCoursesPage.load();
        }, function (message) {
            Utils.hideModal("#delete-course-modal");
            Utils.toast(message, "danger");       // e.g. "This course has 1 purchase(s) and cannot be deleted."
        });
    }
};
