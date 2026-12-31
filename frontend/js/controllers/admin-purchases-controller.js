/*
 * Admin – purchases: every purchase + revenue, record a purchase for a user, refund (delete).
 * Purchases cannot be edited (business rule in PurchaseService).
 */
const AdminPurchasesController = {
    purchases: [],

    init: function () {
        AdminPurchasesController.load();

        $("#add-purchase-button").off("click").on("click", function () {
            Validation.reset("#purchase-form");
            AdminPurchasesController.loadSelects();
            Utils.showModal("#purchase-modal");
        });
        Validation.attach("#purchase-form", Validation.RULES.purchase, AdminPurchasesController.save);
        $("#confirm-delete-purchase").off("click").on("click", AdminPurchasesController.remove);

        $("#purchases-table").off("click")
            .on("click", ".btn-delete", function () { AdminPurchasesController.openDeleteModal($(this).data("id")); });
    },

    load: function () {
        PurchaseService.getAll(function (purchases) {
            AdminPurchasesController.purchases = purchases;
            AdminPurchasesController.render(purchases);
        });
        PurchaseService.getRevenue(function (revenue) {
            $("#purchases-revenue").text(Utils.money(revenue.total));
        });
    },

    loadSelects: function () {
        UserService.getAll(function (users) {
            $("#purchase-user").html(Utils.options(users, "id", u => u.first_name + " " + u.last_name + " (" + u.email + ")", "Choose a user"));
        });
        CourseService.getAll(function (courses) {
            $("#purchase-course").html(Utils.options(courses, "id", c => c.name + " – " + Utils.money(c.price), "Choose a course"));
        });
    },

    render: function (purchases) {
        if (purchases.length === 0) {
            $("#purchases-table").html(Utils.emptyRow(6, "No purchases yet."));
            return;
        }
        $("#purchases-table").html(purchases.map(purchase => `
            <tr>
                <td>${Utils.escape(purchase.id)}</td>
                <td>${Utils.escape(purchase.user_name)}<br><small class="text-muted">${Utils.escape(purchase.user_email)}</small></td>
                <td>${Utils.escape(purchase.course_name)}</td>
                <td>${Utils.money(purchase.amount)}</td>
                <td>${Utils.formatDate(purchase.purchased_at)}</td>
                <td class="text-end">
                    <button class="btn btn-sm btn-outline-danger btn-delete" data-id="${Utils.escape(purchase.id)}" title="Refund"><i class="bi bi-arrow-counterclockwise"></i> Refund</button>
                </td>
            </tr>`).join(""));
    },

    save: function (purchase) {
        Utils.block();
        PurchaseService.create(purchase, function () {
            Utils.unblock();
            Utils.hideModal("#purchase-modal");
            Utils.toast("Purchase recorded.");
            AdminPurchasesController.load();
        }, function (message) {
            Utils.unblock();
            Utils.toast(message, "danger");       // e.g. "This user has already purchased this course."
        });
    },

    openDeleteModal: function (id) {
        const purchase = AdminPurchasesController.purchases.find(p => p.id === id);
        $("#delete-purchase-name").text(purchase.course_name + " – " + purchase.user_name);
        $("#confirm-delete-purchase").data("id", id);
        Utils.showModal("#delete-purchase-modal");
    },

    remove: function () {
        Utils.block();
        PurchaseService.remove($("#confirm-delete-purchase").data("id"), function () {
            Utils.unblock();
            Utils.hideModal("#delete-purchase-modal");
            Utils.toast("Purchase refunded.");
            AdminPurchasesController.load();
        }, function (message) {
            Utils.unblock();
            Utils.hideModal("#delete-purchase-modal");
            Utils.toast(message, "danger");
        });
    }
};
