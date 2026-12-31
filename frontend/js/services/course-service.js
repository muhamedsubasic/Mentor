/*
 * CourseService – the requests for /courses. Knows URLs and HTTP methods, never the DOM.
 */
const CourseService = {
    getAll: function (onSuccess, onError) {
        RestClient.get("courses", onSuccess, onError);
    },

    getById: function (id, onSuccess, onError) {
        RestClient.get("courses/" + id, onSuccess, onError);
    },

    getByCategory: function (categoryId, onSuccess, onError) {
        RestClient.get("courses/category/" + categoryId, onSuccess, onError);
    },

    search: function (text, onSuccess, onError) {
        RestClient.get("courses/search?q=" + encodeURIComponent(text), onSuccess, onError);
    },

    create: function (course, onSuccess, onError) {
        RestClient.post("courses", course, onSuccess, onError);
    },

    update: function (id, course, onSuccess, onError) {
        RestClient.put("courses/" + id, course, onSuccess, onError);
    },

    remove: function (id, onSuccess, onError) {
        RestClient.delete("courses/" + id, onSuccess, onError);
    }
};
