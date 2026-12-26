/*
 * ContactService – POST /contact (public).
 */
const ContactService = {
    send: function (message, onSuccess, onError) {
        RestClient.post("contact", message, onSuccess, onError);
    }
};
