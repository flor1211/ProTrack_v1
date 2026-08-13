const listeners = new Set();

export const subscribeToNotifications = (listener) => {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
};

export const emitNotification = (notification) => {
    listeners.forEach((listener) => {
        listener(notification);
    });
};