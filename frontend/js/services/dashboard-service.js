/*
 * DashboardService – GET /dashboard. The backend answers per role (platform or personal statistics).
 */
const DashboardService = {
    getStats: function (onSuccess, onError) {
        RestClient.get("dashboard", onSuccess, onError);
    }
};
