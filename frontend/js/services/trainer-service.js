/*
 * TrainerService – the requests for /trainers. Knows URLs and HTTP methods, never the DOM.
 */
const TrainerService = {
    getAll: function (onSuccess, onError) {
        RestClient.get("trainers", onSuccess, onError);
    },

    create: function (trainer, onSuccess, onError) {
        RestClient.post("trainers", trainer, onSuccess, onError);
    },

    update: function (id, trainer, onSuccess, onError) {
        RestClient.put("trainers/" + id, trainer, onSuccess, onError);
    },

    remove: function (id, onSuccess, onError) {
        RestClient.delete("trainers/" + id, onSuccess, onError);
    }
};
