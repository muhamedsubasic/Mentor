/*
 * My Purchases – own purchase history + the total converted with the external currency API.
 */
const UserPurchasesController = {
    total: 0,

    init: function () {
        $("#user-total-converted, #user-total-rate").text("");
        UserPurchasesController.load();

        Validation.attach("#user-total-convert-form", Validation.RULES.currency, UserPurchasesController.convert);

        $("#user-purchases-table").off("click").on("click", ".course-link", function (event) {
            event.preventDefault();
            Utils.openCourse($(this).data("id"));
        });
    },

    load: function () {
        PurchaseService.getAll(function (purchases) {
            UserPurchasesController.render(purchases);
        });
    },

    render: function (purchases) {
        UserPurchasesController.total = purchases.reduce((sum, p) => sum + Number(p.amount), 0);
        $("#user-purchases-total").text(Utils.money(UserPurchasesController.total));

        if (purchases.length === 0) {
            $("#user-purchases-table").html(Utils.emptyRow(3, "No purchases yet."));
            return;
        }
        $("#user-purchases-table").html(purchases.map(purchase => `
            <tr>
                <td><a href="#course-details" class="course-link" data-id="${Utils.escape(purchase.course_id)}">${Utils.escape(purchase.course_name)}</a></td>
                <td>${Utils.formatDate(purchase.purchased_at)}</td>
                <td class="text-end">${Utils.money(purchase.amount)}</td>
            </tr>`).join(""));
    },

    /** The backend calls ExchangeRate-API – the API key never reaches the browser. */
    convert: function (data) {
        const to = data.to;
        Utils.block();
        $("#user-total-converted").text("Converting…");
        CurrencyService.convert(UserPurchasesController.total.toFixed(2), "USD", to, function (result) {
            Utils.unblock();
            $("#user-total-converted").text(Number(result.result).toLocaleString("en-US", { maximumFractionDigits: 2 }) + " " + result.to);
            $("#user-total-rate").text("1 USD = " + result.rate + " " + result.to + (result.updated_at ? " · rates from " + result.updated_at : ""));
        }, function (message) {
            Utils.unblock();
            $("#user-total-converted").text("");
            Utils.toast(message, "danger");          // 503 when the external API is down
        });
    }
};
