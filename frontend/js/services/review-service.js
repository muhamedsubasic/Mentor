/*
 * ReviewService – the requests for /reviews. Knows URLs and HTTP methods, never the DOM.
 */
const ReviewService = {
    getAll: function (onSuccess, onError) {
        RestClient.get("reviews", onSuccess, onError);
    },

    /** Public: everybody can read the reviews of a course. */
    getByCourse: function (courseId, onSuccess, onError) {
        RestClient.get("courses/" + courseId + "/reviews", onSuccess, onError);
    },

    create: function (review, onSuccess, onError) {
        RestClient.post("reviews", review, onSuccess, onError);
    },

    update: function (id, review, onSuccess, onError) {
        RestClient.put("reviews/" + id, review, onSuccess, onError);
    },

    remove: function (id, onSuccess, onError) {
        RestClient.delete("reviews/" + id, onSuccess, onError);
    }
};
