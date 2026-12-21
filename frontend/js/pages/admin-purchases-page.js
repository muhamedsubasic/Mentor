/*
 * Admin – purchases: every purchase + revenue, record a purchase for a user, refund (delete).
 * Purchases cannot be edited (business rule in PurchaseService).
 */
const AdminPurchasesPage = {
    purchases: [],

    init: function () {
        AdminPurchasesPage.load();

        $("#add-purchase-button").off("click").on("click", function () {
            $("#purchase-form")[0].reset();
            AdminPurchasesPage.loadSelects();
            Utils.showModal("#purchase-modal");
        });
        $("#purchase-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            AdminPurchasesPage.save(Utils.formData("#purchase-form"));
        });
        $("#confirm-delete-purchase").off("click").on("click", AdminPurchasesPage.remove);

        $("#purchases-table").off("click")
            .on("click", ".btn-delete", function () { AdminPurchasesPage.openDeleteModal($(this).data("id")); });
    },

    load: function () {
        RestClient.get("purchases", function (purchases) {
            AdminPurchasesPage.purchases = purchases;
            AdminPurchasesPage.render(purchases);
        });
        RestClient.get("purchases/revenue", function (revenue) {
            $("#purchases-revenue").text(Utils.money(revenue.total));
        });
    },

    loadSelects: function () {
        RestClient.get("users", function (users) {
            $("#purchase-user").html(Utils.options(users, "id", u => u.first_name + " " + u.last_name + " (" + u.email + ")", "Choose a user"));
        });
        RestClient.get("courses", function (courses) {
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
                <td>${purchase.id}</td>
                <td>${Utils.escape(purchase.user_name)}<br><small class="text-muted">${Utils.escape(purchase.user_email)}</small></td>
                <td>${Utils.escape(purchase.course_name)}</td>
                <td>${Utils.money(purchase.amount)}</td>
                <td>${Utils.formatDate(purchase.purchased_at)}</td>
                <td class="text-end">
                    <button class="btn btn-sm btn-outline-danger btn-delete" data-id="${purchase.id}" title="Refund"><i class="bi bi-arrow-counterclockwise"></i> Refund</button>
                </td>
            </tr>`).join(""));
    },

    save: function (purchase) {
        RestClient.post("purchases", purchase, function () {
            Utils.hideModal("#purchase-modal");
            Utils.toast("Purchase recorded.");
            AdminPurchasesPage.load();
        });
    },

    openDeleteModal: function (id) {
        const purchase = AdminPurchasesPage.purchases.find(p => p.id === id);
        $("#delete-purchase-name").text(purchase.course_name + " – " + purchase.user_name);
        $("#confirm-delete-purchase").data("id", id);
        Utils.showModal("#delete-purchase-modal");
    },

    remove: function () {
        RestClient.delete("purchases/" + $("#confirm-delete-purchase").data("id"), function () {
            Utils.hideModal("#delete-purchase-modal");
            Utils.toast("Purchase refunded.");
            AdminPurchasesPage.load();
        }, function (message) {
            Utils.hideModal("#delete-purchase-modal");
            Utils.toast(message, "danger");
        });
    }
};
