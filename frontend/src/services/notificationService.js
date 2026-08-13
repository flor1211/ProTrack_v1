import api from "./api";

export const getNotifications = async () => {
    const response = await api.get("/notifications/");
    return response.data;
}

export const getUnreadCount = async () => {
    const response = await api.get("/notifications/unread-count/");
    return response.data;
}

export const markNotificationRead = async (notificationId) => {
    const response = await api.patch(
        `/notifications/${notificationId}/read/`
    );
    return response.data;
}

export const markAllNotificationsRead = async () => {
    const response = await api.patch(
        "/notifications/read-all/"
    );
    return response.data;
}


// Register device/browser
export const registerDeviceToken = async (token, platform = "WEB") => {
    const response = await api.post(
        "/notifications/device-token/", { token, platform, }
    );
    return response.data;
}