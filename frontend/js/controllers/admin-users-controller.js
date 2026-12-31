/*
 * Admin – users: list + add/edit/delete. An empty password on edit keeps the current one.
 */
const AdminUsersController = {
    users: [],

    init: function () {
        AdminUsersController.load();

        $("#add-user-button").off("click").on("click", function () {
            Validation.reset("#user-form");
            $("#user-modal-title").text("Add User");
            $("#user-password-help").text("At least 8 characters, including a letter and a number.");
            Utils.showModal("#user-modal");
        });
        Validation.attach("#user-form", Validation.RULES.user, AdminUsersController.save);
        $("#confirm-delete-user").off("click").on("click", AdminUsersController.remove);

        $("#users-table").off("click")
            .on("click", ".btn-edit", function () { AdminUsersController.openEditModal($(this).data("id")); })
            .on("click", ".btn-delete", function () { AdminUsersController.openDeleteModal($(this).data("id")); });
    },

    load: function () {
        UserService.getAll(function (users) {
            AdminUsersController.users = users;
            AdminUsersController.render(users);
        });
    },

    render: function (users) {
        const me = Auth.getUser();
        $("#users-table").html(users.map(user => `
            <tr>
                <td>${Utils.escape(user.id)}</td>
                <td><strong>${Utils.escape(user.first_name + " " + user.last_name)}</strong></td>
                <td>${Utils.escape(user.email)}</td>
                <td>${AdminUsersController.roleBadge(user.role)}</td>
                <td>${Utils.formatDate(user.created_at)}</td>
                <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-primary btn-edit" data-id="${Utils.escape(user.id)}" title="Edit"><i class="bi bi-pencil"></i></button>
                    ${user.id === me.id ? "" : `<button class="btn btn-sm btn-danger btn-delete" data-id="${Utils.escape(user.id)}" title="Delete"><i class="bi bi-trash"></i></button>`}
                </td>
            </tr>`).join(""));
    },

    roleBadge: function (role) {
        if (role === Constants.ADMIN_ROLE) return '<span class="badge bg-danger">Admin</span>';
        if (role === Constants.STUDENT_ROLE) return '<span class="badge bg-primary">User</span>';
        return '<span class="badge bg-secondary">' + Utils.escape(role) + "</span>";
    },

    openEditModal: function (id) {
        const user = AdminUsersController.users.find(u => u.id === id);
        Validation.reset("#user-form");
        Utils.fillForm("#user-form", {
            id: user.id, first_name: user.first_name, last_name: user.last_name, email: user.email, role: user.role
        });
        $("#user-password-help").text("Leave empty to keep the current password.");
        $("#user-modal-title").text("Edit User");
        Utils.showModal("#user-modal");
    },

    save: function (user) {
        const done = function () {
            Utils.unblock();
            Utils.hideModal("#user-modal");
            Utils.toast("User saved.");
            AdminUsersController.load();
        };
        const failed = function (message) {
            Utils.unblock();
            Utils.toast(message, "danger");       // rules only the server can check
        };

        Utils.block();
        if (user.id) {
            UserService.update(user.id, user, done, failed);
        } else {
            UserService.create(user, done, failed);
        }
    },

    openDeleteModal: function (id) {
        const user = AdminUsersController.users.find(u => u.id === id);
        $("#delete-user-name").text(user.first_name + " " + user.last_name);
        $("#confirm-delete-user").data("id", id);
        Utils.showModal("#delete-user-modal");
    },

    remove: function () {
        Utils.block();
        UserService.remove($("#confirm-delete-user").data("id"), function () {
            Utils.unblock();
            Utils.hideModal("#delete-user-modal");
            Utils.toast("User deleted.");
            AdminUsersController.load();
        }, function (message) {
            Utils.unblock();
            Utils.hideModal("#delete-user-modal");
            Utils.toast(message, "danger");       // e.g. "You cannot delete your own account."
        });
    }
};
