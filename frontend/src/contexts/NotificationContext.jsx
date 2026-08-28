import { useNavigate } from "react-router-dom";
import { createContext, useContext, useEffect, useState } from "react";

import { subscribeToNotifications, emitNotification } from "../services/notificationEvents";
import { initializeWebNotifications, listenForForegroundMessages } from "../services/notificationPermission";

import { getNotificationPath } from "../config/notificationConfig";

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {

    const [toast, setToast] = useState(null);

    useEffect(() => {
        const unsubscribe =
            subscribeToNotifications((notification) => {
                setToast(notification);
            });

        return unsubscribe;
    }, []);

    useEffect(() => {
        // initializeWebNotifications();
        const unsubscribe =
            listenForForegroundMessages((payload) => {
                console.log("ProTrack foreground notification:", payload);
                const notification = {
                    id: payload.data?.notification_id || null,
                    title: payload.data?.title || "ProTrack Notification",
                    message: payload.data?.body || "You have a new notification.",
                    notification_type: payload.data?.type || "SYSTEM",
                    reference_id: payload.data?.reference_id || null,
                    created_at: new Date().toISOString(),
                    is_read: false,
                };
                emitNotification(notification);
            });

        return unsubscribe;
    }, []);

    const closeToast = () => {
        setToast(null);
    };

    return (
        <NotificationContext.Provider
            value={{
                toast,
                closeToast,
            }}
        >
            {children}

            {toast && (
                <NotificationToast
                    notification={toast}
                    onClose={closeToast}
                />
            )}

            <style>
                {`
                    @keyframes protrackNotificationSlideIn {
                        from {
                            opacity: 0;
                            transform: translateX(30px);
                        }

                        to {
                            opacity: 1;
                            transform: translateX(0);
                        }
                    }
                `}
            </style>

        </NotificationContext.Provider>
    );
};

export const useNotification = () => {
    return useContext(NotificationContext);
};

const NotificationToast = ({ notification, onClose, }) => {

    const navigate = useNavigate();
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, 6000);

        return () => clearTimeout(timer);
    }, [notification, onClose]);

    const handleView = () => {
        const user = JSON.parse(
            localStorage.getItem("user") || "{}"
        );

        const targetUrl = getNotificationPath({
            notificationType: notification.notification_type,
            referenceId: notification.reference_id,
            role: user.role
        });

        onClose();

        navigate(targetUrl);
    };

    return (
        <div
            style={{
                position: "fixed",
                top: "24px",
                right: "24px",
                width: "360px",
                maxWidth: "calc(100vw - 32px)",
                backgroundColor: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: "12px",
                boxShadow:
                    "0 12px 35px rgba(0, 0, 0, 0.15)",
                zIndex: 9999,
                overflow: "hidden",
                animation:
                    "protrackNotificationSlideIn 0.25s ease-out",
            }}
        >
            <div
                style={{
                    height: "3px",
                    backgroundColor: "#8B0000",
                }}
            />

            <div
                style={{
                    padding: "14px 15px",
                    display: "flex",
                    gap: "12px",
                }}
            >
                {/* Icon */}
                <div
                    style={{
                        width: "34px",
                        height: "34px",
                        borderRadius: "9px",
                        backgroundColor: "#fff1f1",
                        color: "#8B0000",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                    }}
                >
                    <i className="bi bi-bell-fill" />
                </div>

                {/* Content */}
                <div
                    style={{
                        flex: 1,
                        minWidth: 0,
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            justifyContent:
                                "space-between",
                            alignItems: "flex-start",
                            gap: "8px",
                        }}
                    >
                        <div
                            style={{
                                fontSize: "12.5px",
                                fontWeight: 700,
                                color: "#111827",
                            }}
                        >
                            {notification.title}
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            style={{
                                border: "none",
                                background: "none",
                                color: "#9ca3af",
                                cursor: "pointer",
                                padding: 0,
                                fontSize: "16px",
                                lineHeight: 1,
                            }}
                        >
                            ×
                        </button>
                    </div>

                    <div
                        style={{
                            marginTop: "4px",
                            fontSize: "11.5px",
                            color: "#6b7280",
                            lineHeight: 1.45,
                        }}
                    >
                        {notification.message}
                    </div>

                    <div
                        style={{
                            marginTop: "8px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                        }}
                    >
                        <div
                            style={{
                                fontSize: "10px",
                                color: "#9ca3af",
                            }}
                        >
                            Just now
                        </div>

                        <button
                            type="button"
                            onClick={handleView}
                            style={{
                                border: "none",
                                background: "none",
                                padding: 0,
                                color: "#8B0000",
                                fontSize: "10.5px",
                                fontWeight: 700,
                                cursor: "pointer",
                            }}
                        >
                            View →
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};



