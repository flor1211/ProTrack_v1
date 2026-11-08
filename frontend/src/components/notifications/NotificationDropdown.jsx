import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell } from "react-bootstrap-icons";

import {
    getUnreadCount,
    getNotifications,
    markNotificationRead,
    markAllNotificationsRead,
} from "../../services/notificationService";

import { subscribeToNotifications } from "../../services/notificationEvents";
import { getNotificationPath } from "../../config/notificationConfig";


const NotificationDropdown = () => {

    const navigate = useNavigate();

    const [unreadCount, setUnreadCount] = useState(0);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [notificationsLoading, setNotificationsLoading] = useState(false);


    const user = JSON.parse(
        localStorage.getItem("user") || "{}"
    );

    const role = user?.role;


    // ==========================================
    // REAL-TIME NOTIFICATIONS
    // ==========================================

    useEffect(() => {

        const unsubscribe =
            subscribeToNotifications((notification) => {

                console.log(
                    "New notification:",
                    notification
                );

                setUnreadCount((prev) => prev + 1);

                setNotifications((prev) => [
                    notification,
                    ...prev,
                ]);

            });

        return unsubscribe;

    }, []);


    // ==========================================
    // INITIAL UNREAD COUNT
    // ==========================================

    useEffect(() => {

        loadUnreadCount();

    }, []);


    const loadUnreadCount = async () => {

        try {

            const response =
                await getUnreadCount();

            setUnreadCount(
                response.count || 0
            );

        } catch (error) {

            console.error(
                "Failed to load notification count:",
                error
            );

        }

    };

    const loadNotifications = async () => {
        try {
            setNotificationsLoading(true);

            const response =
                await getNotifications();

            setNotifications(
                response.data || []
            );

            const unread =
                (response.data || []).filter(
                    (notification) =>
                        !notification.is_read
                ).length;

            setUnreadCount(unread);

        } catch (error) {

            console.error(
                "Failed to load notifications:",
                error
            );

        } finally {

            setNotificationsLoading(false);

        }

    };


    // ==========================================
    // CLICK NOTIFICATION
    // ==========================================

    const handleNotificationClick = async (
        notification
    ) => {

        try {

            if (!notification.is_read) {

                await markNotificationRead(
                    notification.id
                );

                setNotifications((prev) =>
                    prev.map((item) =>
                        item.id === notification.id
                            ? {
                                ...item,
                                is_read: true,
                            }
                            : item
                    )
                );

                setUnreadCount((prev) =>
                    Math.max(prev - 1, 0)
                );

            }

            setDropdownOpen(false);

            const targetUrl =
                getNotificationPath({
                    notificationType:
                        notification.notification_type,

                    referenceId:
                        notification.reference_id,

                    role,
                });

            navigate(targetUrl);

        } catch (error) {

            console.error(
                "Failed to handle notification:",
                error
            );

        }

    };


    // ==========================================
    // MARK ALL AS READ
    // ==========================================

    const handleMarkAllRead = async () => {

        try {

            await markAllNotificationsRead();

            setNotifications((prev) =>
                prev.map((notification) => ({
                    ...notification,
                    is_read: true,
                }))
            );

            setUnreadCount(0);

        } catch (error) {

            console.error(
                "Failed to mark all notifications as read:",
                error
            );

        }

    };


    // ==========================================
    // RENDER
    // ==========================================

    return (

        <div
            style={{
                position: "relative",
            }}
        >

            {/* Bell */}

            <button
                onClick={() => {

                    const nextState =
                        !dropdownOpen;

                    setDropdownOpen(
                        nextState
                    );

                    if (nextState) {
                        loadNotifications();
                    }

                }}

                style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "#374151",
                    padding: "6px",
                    display: "flex",
                    alignItems: "center",
                    position: "relative",
                }}
            >

                <Bell size={20} />


                {unreadCount > 0 && (

                    <span
                        style={{
                            position: "absolute",
                            top: "-3px",
                            right: "-5px",
                            minWidth: "17px",
                            height: "17px",
                            padding: "0 4px",
                            borderRadius: "20px",
                            backgroundColor: "var(--brand-primary)",
                            color: "var(--brand-primary-foreground)",
                            border: "2px solid #fff",
                            fontSize: "9px",
                            fontWeight: 700,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            lineHeight: 1,
                        }}
                    >

                        {unreadCount > 99
                            ? "99+"
                            : unreadCount}

                    </span>

                )}

            </button>


            {/* Dropdown */}

            {dropdownOpen && (

                <div
                    style={{
                        position: "absolute",
                        top: "calc(100% + 10px)",
                        right: "-8px",
                        width: "380px",
                        maxWidth:
                            "calc(100vw - 30px)",
                        backgroundColor: "#fff",
                        border:
                            "1px solid #e5e7eb",
                        borderRadius: "12px",
                        boxShadow:
                            "0 12px 35px rgba(0,0,0,0.12)",
                        zIndex: 1000,
                        overflow: "hidden",
                    }}
                >

                    {/* Header */}

                    <div
                        style={{
                            padding: "14px 16px",
                            borderBottom:
                                "1px solid #f0f0f0",
                            display: "flex",
                            alignItems: "center",
                            justifyContent:
                                "space-between",
                        }}
                    >

                        <div
                            style={{
                                fontSize: "14px",
                                fontWeight: 700,
                                color: "#111827",
                            }}
                        >
                            Notifications
                        </div>


                        {unreadCount > 0 && (

                            <button
                                type="button"
                                onClick={
                                    handleMarkAllRead
                                }
                                style={{
                                    background: "none",
                                    border: "none",
                                    color: "var(--brand-primary)",
                                    fontSize: "11px",
                                    fontWeight: 600,
                                    cursor: "pointer",
                                    padding: 0,
                                }}
                            >
                                Mark all as read
                            </button>

                        )}

                    </div>


                    {/* Notification List */}

                    <div
                        style={{
                            maxHeight: "390px",
                            overflowY: "auto",
                        }}
                    >

                        {notificationsLoading ? (

                            <div
                                className="text-center py-4"
                                style={{
                                    color: "#9ca3af",
                                    fontSize: "12px",
                                }}
                            >

                                <div
                                    className="spinner-border spinner-border-sm"
                                    role="status"
                                />

                                <div
                                    style={{
                                        marginTop: "8px",
                                    }}
                                >
                                    Loading notifications...
                                </div>

                            </div>

                        ) : notifications.length === 0 ? (

                            <div
                                className="text-center py-5"
                                style={{
                                    color: "#9ca3af",
                                    fontSize: "12px",
                                }}
                            >

                                <Bell
                                    size={24}
                                    style={{
                                        marginBottom: "8px",
                                        opacity: 0.5,
                                    }}
                                />

                                <div>
                                    No notifications yet.
                                </div>

                            </div>

                        ) : (

                            notifications
                                .slice(0, 5)
                                .map((notification) => (

                                    <button
                                        key={
                                            notification.id
                                        }
                                        type="button"
                                        onClick={() =>
                                            handleNotificationClick(
                                                notification
                                            )
                                        }
                                        style={{
                                            width: "100%",
                                            border: "none",
                                            borderBottom:
                                                "1px solid #f3f4f6",
                                            backgroundColor:
                                                notification.is_read
                                                    ? "#fff"
                                                    : "#fff8f8",
                                            padding:
                                                "13px 15px",
                                            textAlign:
                                                "left",
                                            cursor:
                                                "pointer",
                                        }}
                                    >

                                        <div
                                            style={{
                                                display:
                                                    "flex",
                                                gap: "10px",
                                            }}
                                        >

                                            <div
                                                style={{
                                                    width: "7px",
                                                    height: "7px",
                                                    borderRadius:
                                                        "50%",
                                                    backgroundColor:
                                                        notification.is_read
                                                            ? "#d1d5db"
                                                            : "var(--brand-primary)",
                                                    marginTop:
                                                        "5px",
                                                    flexShrink:
                                                        0,
                                                }}
                                            />


                                            <div
                                                style={{
                                                    minWidth: 0,
                                                    flex: 1,
                                                }}
                                            >

                                                <div
                                                    style={{
                                                        fontSize:
                                                            "12.5px",
                                                        fontWeight:
                                                            notification.is_read
                                                                ? 500
                                                                : 700,
                                                        color:
                                                            notification.is_read
                                                                ? "#6b7280"
                                                                : "#111827",
                                                        lineHeight:
                                                            1.4,
                                                    }}
                                                >
                                                    {
                                                        notification.title
                                                    }
                                                </div>


                                                <div
                                                    style={{
                                                        marginTop:
                                                            "3px",
                                                        fontSize:
                                                            "11.5px",
                                                        color:
                                                            "#6b7280",
                                                        lineHeight:
                                                            1.45,
                                                        display:
                                                            "-webkit-box",
                                                        WebkitLineClamp:
                                                            2,
                                                        WebkitBoxOrient:
                                                            "vertical",
                                                        overflow:
                                                            "hidden",
                                                    }}
                                                >
                                                    {
                                                        notification.message
                                                    }
                                                </div>


                                                <div
                                                    style={{
                                                        marginTop:
                                                            "5px",
                                                        fontSize:
                                                            "10px",
                                                        color:
                                                            "#9ca3af",
                                                    }}
                                                >
                                                    {new Date(
                                                        notification.created_at
                                                    ).toLocaleString()}
                                                </div>

                                            </div>

                                        </div>

                                    </button>

                                ))

                        )}

                    </div>


                    {/* Footer */}

                    <button
                        type="button"
                        onClick={() => {

                            setDropdownOpen(
                                false
                            );

                            navigate(
                                getNotificationPath({
                                    role,
                                })
                            );

                        }}

                        style={{
                            width: "100%",
                            padding: "11px",
                            backgroundColor: "#fff",
                            border: "none",
                            borderTop:
                                "1px solid #f0f0f0",
                            color: "var(--brand-primary)",
                            fontSize: "12px",
                            fontWeight: 700,
                            cursor: "pointer",
                        }}
                    >
                        View all notifications
                    </button>

                </div>

            )}

        </div>

    );
};


export default NotificationDropdown;
