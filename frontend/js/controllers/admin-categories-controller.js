/*
 * Admin – categories: list + add/edit/delete with modals.
 */
const AdminCategoriesController = {
    categories: [],

    init: function () {
        AdminCategoriesController.load();

        $("#add-category-button").off("click").on("click", function () {
            Validation.reset("#category-form");
            $("#category-modal-title").text("Add Category");
            Utils.showModal("#category-modal");
        });
        Validation.attach("#category-form", Validation.RULES.category, AdminCategoriesController.save);
        $("#confirm-delete-category").off("click").on("click", AdminCategoriesController.remove);

        // the buttons are created later by render() – so the click is caught on the container
        $("#categories-table").off("click")
            .on("click", ".btn-edit", function () { AdminCategoriesController.openEditModal($(this).data("id")); })
            .on("click", ".btn-delete", function () { AdminCategoriesController.openDeleteModal($(this).data("id")); });
    },

    load: function () {
        CategoryService.getAll(function (categories) {
            AdminCategoriesController.categories = categories;
            AdminCategoriesController.render(categories);
        });
    },

    render: function (categories) {
        if (categories.length === 0) {
            $("#categories-table").html(Utils.emptyRow(4, "No categories yet."));
            return;
        }
        $("#categories-table").html(categories.map(category => `
            <tr>
                <td>${Utils.escape(category.id)}</td>
                <td><strong>${Utils.escape(category.name)}</strong></td>
                <td><span class="badge text-bg-light">${Utils.escape(category.course_count)}</span></td>
                <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-primary btn-edit" data-id="${Utils.escape(category.id)}" title="Edit"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-sm btn-danger btn-delete" data-id="${Utils.escape(category.id)}" title="Delete"><i class="bi bi-trash"></i></button>
                </td>
            </tr>`).join(""));
    },

    openEditModal: function (id) {
        const category = AdminCategoriesController.categories.find(c => c.id === id);
        Validation.reset("#category-form");
        Utils.fillForm("#category-form", { id: category.id, name: category.name });
        $("#category-modal-title").text("Edit Category");
        Utils.showModal("#category-modal");
    },

    save: function (category) {
        const done = function () {
            Utils.unblock();
            Utils.hideModal("#category-modal");
            Utils.toast("Category saved.");
            AdminCategoriesController.load();
        };
        const failed = function (message) {
            Utils.unblock();
            Utils.toast(message, "danger");       // rules only the server can check
        };

        Utils.block();
        if (category.id) {
            CategoryService.update(category.id, category, done, failed);
        } else {
            CategoryService.create(category, done, failed);
        }
    },

    openDeleteModal: function (id) {
        const category = AdminCategoriesController.categories.find(c => c.id === id);
        $("#delete-category-name").text(category.name);
        $("#confirm-delete-category").data("id", id);
        Utils.showModal("#delete-category-modal");
    },

    remove: function () {
        Utils.block();
        CategoryService.remove($("#confirm-delete-category").data("id"), function () {
            Utils.unblock();
            Utils.hideModal("#delete-category-modal");
            Utils.toast("Category deleted.");
            AdminCategoriesController.load();
        }, function (message) {
            Utils.unblock();
            Utils.hideModal("#delete-category-modal");
            Utils.toast(message, "danger");       // e.g. "This category still contains 2 course(s)."
        });
    }
};
