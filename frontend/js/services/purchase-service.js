/*
 * PurchaseService – the requests for /purchases. Knows URLs and HTTP methods, never the DOM.
 * There is no update(): purchases cannot be edited (business rule in the backend PurchaseService).
 */
const PurchaseService = {
    /** Admins get every purchase, users only their own (the backend decides from the token). */
    getAll: function (onSuccess, onError) {
        RestClient.get("purchases", onSuccess, onError);
    },

    getRevenue: function (onSuccess, onError) {
        RestClient.get("purchases/revenue", onSuccess, onError);
    },

    create: function (purchase, onSuccess, onError) {
        RestClient.post("purchases", purchase, onSuccess, onError);
    },

    remove: function (id, onSuccess, onError) {
        RestClient.delete("purchases/" + id, onSuccess, onError);
    }
};
