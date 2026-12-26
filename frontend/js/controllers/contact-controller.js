/*
 * Contact page – sends a message to the site owner (POST /contact, no login needed).
 */
const ContactController = {
    init: function () {
        Validation.attach("#contact-form", Validation.RULES.contact, ContactController.send);
    },

    send: function (message) {
        Utils.block();
        ContactService.send(message, function (response) {
            Utils.unblock();
            Validation.reset("#contact-form");
            Utils.toast(response.message);
        }, function (error) {
            Utils.unblock();
            Utils.toast(error, "danger");
        });
    }
};
