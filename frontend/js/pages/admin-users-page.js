/*
 * Admin – users: list + add/edit/delete. An empty password on edit keeps the current one.
 */
const AdminUsersPage = {
    users: [],

    init: function () {
        AdminUsersPage.load();

        $("#add-user-button").off("click").on("click", function () {
            $("#user-form")[0].reset();
            $("#user-form [name=id]").val("");
            $("#user-modal-title").text("Add User");
            $("#user-password-help").text("At least 8 characters, including a letter and a number.");
            Utils.showModal("#user-modal");
        });
        $("#user-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            AdminUsersPage.save(Utils.formData("#user-form"));
        });
        $("#confirm-delete-user").off("click").on("click", AdminUsersPage.remove);

        $("#users-table").off("click")
            .on("click", ".btn-edit", function () { AdminUsersPage.openEditModal($(this).data("id")); })
            .on("click", ".btn-delete", function () { AdminUsersPage.openDeleteModal($(this).data("id")); });
    },

    load: function () {
        RestClient.get("users", function (users) {
            AdminUsersPage.users = users;
            AdminUsersPage.render(users);
        });
    },

    render: function (users) {
        const me = Auth.getUser();
        $("#users-table").html(users.map(user => `
            <tr>
                <td>${user.id}</td>
                <td><strong>${Utils.escape(user.first_name + " " + user.last_name)}</strong></td>
                <td>${Utils.escape(user.email)}</td>
                <td>${AdminUsersPage.roleBadge(user.role)}</td>
                <td>${Utils.formatDate(user.created_at)}</td>
                <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-primary btn-edit" data-id="${user.id}" title="Edit"><i class="bi bi-pencil"></i></button>
                    ${user.id === me.id ? "" : `<button class="btn btn-sm btn-danger btn-delete" data-id="${user.id}" title="Delete"><i class="bi bi-trash"></i></button>`}
                </td>
            </tr>`).join(""));
    },

    roleBadge: function (role) {
        if (role === Constants.ADMIN_ROLE) return '<span class="badge bg-danger">Admin</span>';
        if (role === Constants.STUDENT_ROLE) return '<span class="badge bg-primary">User</span>';
        return '<span class="badge bg-secondary">' + Utils.escape(role) + "</span>";
    },

    openEditModal: function (id) {
        const user = AdminUsersPage.users.find(u => u.id === id);
        $("#user-form")[0].reset();
        Utils.fillForm("#user-form", {
            id: user.id, first_name: user.first_name, last_name: user.last_name, email: user.email, role: user.role
        });
        $("#user-password-help").text("Leave empty to keep the current password.");
        $("#user-modal-title").text("Edit User");
        Utils.showModal("#user-modal");
    },

    save: function (user) {
        const done = function () {
            Utils.hideModal("#user-modal");
            Utils.toast("User saved.");
            AdminUsersPage.load();
        };
        if (user.id) {
            RestClient.put("users/" + user.id, user, done);
        } else {
            RestClient.post("users", user, done);
        }
    },

    openDeleteModal: function (id) {
        const user = AdminUsersPage.users.find(u => u.id === id);
        $("#delete-user-name").text(user.first_name + " " + user.last_name);
        $("#confirm-delete-user").data("id", id);
        Utils.showModal("#delete-user-modal");
    },

    remove: function () {
        RestClient.delete("users/" + $("#confirm-delete-user").data("id"), function () {
            Utils.hideModal("#delete-user-modal");
            Utils.toast("User deleted.");
            AdminUsersPage.load();
        }, function (message) {
            Utils.hideModal("#delete-user-modal");
            Utils.toast(message, "danger");       // e.g. "You cannot delete your own account."
        });
    }
};
