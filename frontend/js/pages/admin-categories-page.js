/*
 * Admin – categories: list + add/edit/delete with modals.
 */
const AdminCategoriesPage = {
    categories: [],

    init: function () {
        AdminCategoriesPage.load();

        $("#add-category-button").off("click").on("click", function () {
            $("#category-form")[0].reset();
            $("#category-form [name=id]").val("");
            $("#category-modal-title").text("Add Category");
            Utils.showModal("#category-modal");
        });
        $("#category-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            AdminCategoriesPage.save(Utils.formData("#category-form"));
        });
        $("#confirm-delete-category").off("click").on("click", AdminCategoriesPage.remove);

        // the buttons are created later by render() – so the click is caught on the container
        $("#categories-table").off("click")
            .on("click", ".btn-edit", function () { AdminCategoriesPage.openEditModal($(this).data("id")); })
            .on("click", ".btn-delete", function () { AdminCategoriesPage.openDeleteModal($(this).data("id")); });
    },

    load: function () {
        RestClient.get("categories", function (categories) {
            AdminCategoriesPage.categories = categories;
            AdminCategoriesPage.render(categories);
        });
    },

    render: function (categories) {
        if (categories.length === 0) {
            $("#categories-table").html(Utils.emptyRow(4, "No categories yet."));
            return;
        }
        $("#categories-table").html(categories.map(category => `
            <tr>
                <td>${category.id}</td>
                <td><strong>${Utils.escape(category.name)}</strong></td>
                <td><span class="badge text-bg-light">${category.course_count}</span></td>
                <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-primary btn-edit" data-id="${category.id}" title="Edit"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-sm btn-danger btn-delete" data-id="${category.id}" title="Delete"><i class="bi bi-trash"></i></button>
                </td>
            </tr>`).join(""));
    },

    openEditModal: function (id) {
        const category = AdminCategoriesPage.categories.find(c => c.id === id);
        Utils.fillForm("#category-form", { id: category.id, name: category.name });
        $("#category-modal-title").text("Edit Category");
        Utils.showModal("#category-modal");
    },

    save: function (category) {
        const done = function () {
            Utils.hideModal("#category-modal");
            Utils.toast("Category saved.");
            AdminCategoriesPage.load();
        };
        if (category.id) {
            RestClient.put("categories/" + category.id, category, done);
        } else {
            RestClient.post("categories", category, done);
        }
    },

    openDeleteModal: function (id) {
        const category = AdminCategoriesPage.categories.find(c => c.id === id);
        $("#delete-category-name").text(category.name);
        $("#confirm-delete-category").data("id", id);
        Utils.showModal("#delete-category-modal");
    },

    remove: function () {
        RestClient.delete("categories/" + $("#confirm-delete-category").data("id"), function () {
            Utils.hideModal("#delete-category-modal");
            Utils.toast("Category deleted.");
            AdminCategoriesPage.load();
        }, function (message) {
            Utils.hideModal("#delete-category-modal");
            Utils.toast(message, "danger");       // e.g. "This category still contains 2 course(s)."
        });
    }
};
