import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import ProcurementStaffLayout from '../../layouts/ProcurementStaffLayout';
import ProcurementHeadLayout from "../../layouts/ProcurementHeadLayout";
import DepartmentLayout from "../../layouts/DepartmentLayout";
import TenantAdminLayout from "../../layouts/TenantAdminLayout";
import BACLayout from "../../layouts/BACLayout";
import SupplierLayout from '../../layouts/SupplierLayout';

//todo: re-route page headers

import PageHeader from "../../components/procurement/ProcurementPageHeader";

import { useAuth } from '../../contexts/AuthContext';

import {
    getNotifications,
    markNotificationRead,
    markAllNotificationsRead,
} from '../../services/notificationService';

import { subscribeToNotifications } from "../../services/notificationEvents";
import { getNotificationPath } from "../../config/notificationConfig";

const NOTIFICATION_PRIMARY = "var(--shared-notification-primary, #8B0000)";
const NOTIFICATION_FOREGROUND = "var(--shared-notification-foreground, #fff)";
const NOTIFICATION_PRIMARY_SOFT = "var(--shared-notification-primary-soft, #f5e6e6)";

const IconSVG = ({ name, size = 20 }) => {
    const icons = {
        "bi-file-earmark-text": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M5.5 7a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1h-5zM5 9.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5zm0 2a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5z" />
                <path d="M9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.5L9.5 0zm0 1v2A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h5.5z" />
            </svg>
        ),
        "bi-clock-fill": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zM8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71V3.5z" />
            </svg>
        ),
        "bi-bag-check": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path fillRule="evenodd" d="M10.854 8.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 0 1 .708-.708L7.5 10.793l2.646-2.647a.5.5 0 0 1 .708 0z" />
                <path d="M8 1a2.5 2.5 0 0 1 2.5 2.5V4h-5v-.5A2.5 2.5 0 0 1 8 1zm3.5 3v-.5a3.5 3.5 0 1 0-7 0V4H1v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4h-3.5zM2 5h12v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5z" />
            </svg>
        ),
        "bi-truck": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M0 3.5A1.5 1.5 0 0 1 1.5 2h9A1.5 1.5 0 0 1 12 3.5V5h1.02a1.5 1.5 0 0 1 1.17.563l1.481 1.85a1.5 1.5 0 0 1 .329.938V10.5a1.5 1.5 0 0 1-1.5 1.5H14a2 2 0 1 1-4 0H5a2 2 0 1 1-3.998-.085A1.5 1.5 0 0 1 0 10.5v-7zm1.294 7.456A2 2 0 0 1 4.732 11h5.536a2 2 0 0 1 .732-.732V3.5a.5.5 0 0 0-.5-.5h-9a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .294.456zM12 10a2 2 0 0 1 1.732 1h.768a.5.5 0 0 0 .5-.5V8.35a.5.5 0 0 0-.11-.312l-1.48-1.85A.5.5 0 0 0 13.02 6H12v4zm-9 1a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm9 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2z" />
            </svg>
        ),
        "bi-clipboard-check": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path fillRule="evenodd" d="M10.854 7.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7.5 9.793l2.646-2.647a.5.5 0 0 1 .708 0z" />
                <path d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1v-1z" />
                <path d="M9.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5h3zm-3-1A1.5 1.5 0 0 0 5 1.5v1A1.5 1.5 0 0 0 6.5 4h3A1.5 1.5 0 0 0 11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3z" />
            </svg>
        ),
        "bi-exclamation-triangle": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M7.938 2.016A.13.13 0 0 1 8.002 2a.13.13 0 0 1 .063.016.146.146 0 0 1 .054.057l6.857 11.667c.036.06.035.124.002.183a.163.163 0 0 1-.054.06.116.116 0 0 1-.066.017H1.146a.115.115 0 0 1-.066-.017.163.163 0 0 1-.054-.06.176.176 0 0 1 .002-.183L7.884 2.073a.147.147 0 0 1 .054-.057zm1.044-.45a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566z" />
                <path d="M7.002 12a1 1 0 1 1 2 0 1 1 0 0 1-2 0zM7.1 5.995a.905.905 0 1 1 1.8 0l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995z" />
            </svg>
        ),
        "bi-shield-check": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M5.338 1.59a61.44 61.44 0 0 0-2.837.856.481.481 0 0 0-.328.39c-.554 4.157.726 7.19 2.253 9.188a10.725 10.725 0 0 0 2.287 2.233c.346.244.652.42.893.533.12.057.218.095.293.118a.55.55 0 0 0 .101.025.615.615 0 0 0 .1-.025c.076-.023.174-.061.294-.118.24-.113.547-.29.893-.533a10.726 10.726 0 0 0 2.287-2.233c1.527-1.997 2.807-5.031 2.253-9.188a.48.48 0 0 0-.328-.39c-.651-.213-1.75-.56-2.837-.855C9.552 1.29 8.531 1.067 8 1.067c-.53 0-1.552.223-2.662.524zM5.072.56C6.157.265 7.31 0 8 0s1.843.265 2.928.56c1.11.3 2.229.655 2.887.87a1.54 1.54 0 0 1 1.044 1.262c.596 4.477-.787 7.795-2.465 9.99a11.775 11.775 0 0 1-2.517 2.453 7.159 7.159 0 0 1-1.048.625c-.28.132-.581.24-.829.24s-.548-.108-.829-.24a7.158 7.158 0 0 1-1.048-.625 11.777 11.777 0 0 1-2.517-2.453C1.928 10.487.545 7.169 1.141 2.692A1.54 1.54 0 0 1 2.185 1.43 62.456 62.456 0 0 1 5.072.56z" />
                <path d="M10.854 5.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7.5 7.793l2.646-2.647a.5.5 0 0 1 .708 0z" />
            </svg>
        ),
        "bi-trophy": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M2.5.5A.5.5 0 0 1 3 0h10a.5.5 0 0 1 .5.5c0 .538-.012 1.05-.034 1.536a3 3 0 1 1-1.133 5.89c-.79 1.865-1.878 2.777-2.833 3.011v2.173l1.425.356c.194.048.377.135.537.255L13.3 15.1a.5.5 0 0 1-.3.9H3a.5.5 0 0 1-.3-.9l1.838-1.379c.16-.12.343-.207.537-.255L6.5 13.11v-2.173c-.955-.234-2.043-1.146-2.833-3.012a3 3 0 1 1-1.132-5.89A33.076 33.076 0 0 1 2.5.5zm.099 2.54a2 2 0 0 0 .72 3.935c-.333-1.05-.588-2.346-.72-3.935zm10.083 3.935a2 2 0 0 0 .72-3.935c-.133 1.59-.388 2.885-.72 3.935zM3.504 1c.007.517.026 1.006.056 1.469.13 2.028.457 3.546.87 4.667C5.134 8.598 5.778 9 6 9c.223 0 .867-.402 1.57-1.864.413-1.121.74-2.64.87-4.667.03-.463.049-.952.056-1.469H3.504z" />
            </svg>
        ),
        "bi-file-earmark-arrow-up": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M8.5 11.5a.5.5 0 0 1-1 0V7.707L6.354 8.854a.5.5 0 1 1-.708-.708l2-2a.5.5 0 0 1 .708 0l2 2a.5.5 0 0 1-.708.708L8.5 7.707V11.5z" />
                <path d="M14 14V4.5L9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2zM9.5 3A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h5.5v2z" />
            </svg>
        ),
        "bi-x-square": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M14 1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h12zM2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2H2z" />
                <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z" />
            </svg>
        ),
        "bi-bell": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M8 16a2 2 0 0 0 2-2H6a2 2 0 0 0 2 2zM8 1.918l-.797.161A4.002 4.002 0 0 0 4 6c0 .628-.134 2.197-.459 3.742-.16.767-.376 1.566-.663 2.258h10.244c-.287-.692-.502-1.49-.663-2.258C12.134 8.197 12 6.628 12 6a4.002 4.002 0 0 0-3.203-3.92L8 1.917zM14.22 12c.223.447.481.801.78 1H1c.299-.199.557-.553.78-1C2.68 10.2 3 6.88 3 6c0-2.42 1.72-4.44 4.005-4.901a1 1 0 1 1 1.99 0A5.002 5.002 0 0 1 13 6c0 .88.32 4.2 1.22 6z" />
            </svg>
        ),
        "bi-bell-slash": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="currentColor" viewBox="0 0 16 16">
                <path d="M5.164 14H15c-.299-.199-.557-.553-.78-1C13.68 10.2 13 6.88 13 6v-.585a4.053 4.053 0 0 0-.01-.104l-7.396 8.23a.5.5 0 0 1-.43.459zM8.99 1.81A4.002 4.002 0 0 1 12 6v.585a4.053 4.053 0 0 1-.01.104L4.164 15.23A.5.5 0 0 1 3.735 15H1c.299-.199.557-.553.78-1C2.68 10.2 3 6.88 3 6a5.002 5.002 0 0 1 4.005-4.901 1 1 0 1 1 1.99 0zm.437 12.19H6.573a1.5 1.5 0 0 0 2.854 0z" />
                <path d="M13.646 1.146a.5.5 0 0 1 .708.708l-12 13.5a.5.5 0 0 1-.708-.708l12-13.5z" />
            </svg>
        ),
        "bi-check2-all": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="currentColor" viewBox="0 0 16 16">
                <path d="M12.354 4.354a.5.5 0 0 0-.708-.708L5 11.293 1.854 8.146a.5.5 0 1 0-.708.708l3.5 3.5a.5.5 0 0 0 .708 0l7-7zm-4.208 7-.896-.897.707-.707.543.543 6.646-6.647a.5.5 0 0 1 .708.708l-7 7a.5.5 0 0 1-.708 0z" />
                <path d="m5.354 7.146.896.897-.707.707-.897-.896a.5.5 0 1 1 .708-.708z" />
            </svg>
        ),
    };
    return icons[name] || (
        <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
            <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />
        </svg>
    );
};

const tabConfig = [
    {
        key: "All",
        label: "All",
        icon: "bi-bell",
    },
    {
        key: "Unread",
        label: "Unread",
        icon: "bi-bell-fill",
    },
    {
        key: "Planning",
        label: "Planning",
        icon: "bi-file-earmark-text",
    },
    {
        key: "Requests",
        label: "Requests",
        icon: "bi-clipboard-check",
    },
    {
        key: "RFQ",
        label: "RFQs",
        icon: "bi-file-earmark-text",
    },
    {
        key: "Orders",
        label: "Orders",
        icon: "bi-bag-check",
    },
    {
        key: "Documents",
        label: "Documents",
        icon: "bi-folder",
    },
    {
        key: "Urgent",
        label: "Urgent",
        icon: "bi-exclamation-triangle",
    },
];

const notificationTypeMap = {

    // PPMP
    PPMP_SUBMITTED: {
        category: "Planning",
        icon: "bi-file-earmark-text",
        tag: "PPMP",
    },

    PPMP_REVIEWED: {
        category: "Planning",
        icon: "bi-file-earmark-text",
        tag: "PPMP",
    },

    PPMP_APPROVED: {
        category: "Planning",
        icon: "bi-check2-all",
        tag: "APPROVED",
    },

    PPMP_REJECTED: {
        category: "Planning",
        icon: "bi-x-square",
        tag: "REJECTED",
    },

    PPMP_RESUBMITTED: {
        category: "Planning",
        icon: "bi-file-earmark-arrow-up",
        tag: "RESUBMITTED",
    },

    // APP
    APP_SUBMITTED: {
        category: "Planning",
        icon: "bi-file-earmark-text",
        tag: "APP",
    },

    APP_APPROVED: {
        category: "Planning",
        icon: "bi-check2-all",
        tag: "APPROVED",
    },

    APP_REJECTED: {
        category: "Planning",
        icon: "bi-x-square",
        tag: "REJECTED",
    },

    APP_RESUBMITTED: {
        category: "Planning",
        icon: "bi-file-earmark-arrow-up",
        tag: "RESUBMITTED",
    },


    // PURCHASE REQUEST
    PR_SUBMITTED: {
        category: "Requests",
        icon: "bi-file-earmark-text",
        tag: "PR",
    },

    PR_REVIEWED: {
        category: "Requests",
        icon: "bi-clipboard-check",
        tag: "REVIEWED",
    },

    PR_APPROVED: {
        category: "Requests",
        icon: "bi-check2-all",
        tag: "APPROVED",
    },

    PR_REJECTED: {
        category: "Requests",
        icon: "bi-x-square",
        tag: "REJECTED",
    },

    PR_RESUBMITTED: {
        category: "Requests",
        icon: "bi-file-earmark-arrow-up",
        tag: "RESUBMITTED",
    },

    PR_SENT_TO_BAC: {
        category: "Requests",
        icon: "bi-clipboard-check",
        tag: "BAC",
    },

    PR_BAC_RECOMMENDED: {
        category: "Requests",
        icon: "bi-check2-all",
        tag: "RECOMMENDED",
    },

    PR_BAC_RETURNED: {
        category: "Requests",
        icon: "bi-exclamation-triangle",
        tag: "RETURNED",
    },

    PR_BAC_REJECTED: {
        category: "Requests",
        icon: "bi-x-square",
        tag: "REJECTED",
    },


    // RFQ
    RFQ_INVITATION: {
        category: "RFQ",
        icon: "bi-file-earmark-text",
        tag: "RFQ",
    },

    RFQ_REMINDER: {
        category: "Urgent",
        icon: "bi-clock-fill",
        tag: "URGENT",
    },

    RFQ_CLOSED: {
        category: "RFQ",
        icon: "bi-check2-all",
        tag: "CLOSED",
    },


    // QUOTATION
    QUOTATION_SUBMITTED: {
        category: "RFQ",
        icon: "bi-clipboard-check",
        tag: "QUOTATION",
    },

    QUOTATION_RECOMMENDED: {
        category: "RFQ",
        icon: "bi-check2-all",
        tag: "RECOMMENDED",
    },

    QUOTATION_REJECTED: {
        category: "RFQ",
        icon: "bi-x-square",
        tag: "REJECTED",
    },

    QUOTATION_AWARDED: {
        category: "Orders",
        icon: "bi-trophy",
        tag: "AWARDED",
    },

    QUOTATION_NOT_SELECTED: {
        category: "RFQ",
        icon: "bi-x-square",
        tag: "NOT SELECTED",
    },


    // PURCHASE ORDER
    PURCHASE_ORDER_ISSUED: {
        category: "Orders",
        icon: "bi-bag-check",
        tag: "ORDER",
    },

    PURCHASE_ORDER_ACCEPTED: {
        category: "Orders",
        icon: "bi-check2-all",
        tag: "ACCEPTED",
    },

    PURCHASE_ORDER_REJECTED: {
        category: "Orders",
        icon: "bi-x-square",
        tag: "ORDER",
    },


    // DELIVERY
    DELIVERY_STARTED: {
        category: "Orders",
        icon: "bi-truck",
        tag: "DELIVERY",
    },

    DELIVERY_COMPLETED: {
        category: "Orders",
        icon: "bi-truck",
        tag: "DELIVERED",
    },

    DELIVERY_RECEIVED: {
        category: "Orders",
        icon: "bi-truck",
        tag: "RECEIVED",
    },

    DELIVERY_CONFIRMED: {
        category: "Orders",
        icon: "bi-check2-all",
        tag: "CONFIRMED",
    },

    PO_DELIVERY_REMINDER: {
        category: "Urgent",
        icon: "bi-truck",
        tag: "URGENT",
    },

    // DOCUMENTS
    DOCUMENT_APPROVED: {
        category: "Documents",
        icon: "bi-check2-all",
        tag: "APPROVED",
    },

    DOCUMENT_REJECTED: {
        category: "Documents",
        icon: "bi-x-square",
        tag: "REJECTED",
    },

    // SUPPLIER
    SUPPLIER_EVALUATION: {
        category: "Documents",
        icon: "bi-clipboard-check",
        tag: "EVALUATION",
    },
};

const mapNotification = (notification) => {
    const config =
        notificationTypeMap[notification.notification_type] || {
            category: "All",
            icon: "bi-bell",
            tag: "NOTICE",
        };

    const createdAt = new Date(notification.created_at);

    const now = new Date();

    const isToday =
        createdAt.toDateString() === now.toDateString();

    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);

    const isYesterday =
        createdAt.toDateString() === yesterday.toDateString();

    let dateGroup = "earlier";

    if (isToday) {
        dateGroup = "today";
    } else if (isYesterday) {
        dateGroup = "yesterday";
    }

    return {
        id: notification.id,
        category: config.category,
        icon: config.icon,
        title: notification.title,
        message: notification.message,
        time: createdAt.toLocaleString(),
        date: dateGroup,
        tag: config.tag,
        read: notification.is_read,

        notification_type: notification.notification_type,
        reference_id: notification.reference_id,
        created_at: notification.created_at,
    };
};

const Notifications = () => {

    const { user } = useAuth();
    const navigate = useNavigate();

    const [activeFilter, setActiveFilter] = useState("All");
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadNotifications();

        const unsubscribe = subscribeToNotifications((notification) => {
            const mappedNotification = mapNotification(notification);

            setNotifications((prev) => {
                if (
                    prev.some(
                        (existing) =>
                            existing.id === mappedNotification.id
                    )
                ) {
                    return prev;
                }

                return [
                    mappedNotification,
                    ...prev,
                ];
            });
        });

        return unsubscribe;
    }, []);

    const loadNotifications = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await getNotifications();
            setNotifications((
                response.data || []).map(mapNotification)
            );

        } catch (err) {

            console.error("Failed to load notifications: ", err);
            setError(
                err?.response?.data?.message || "Failed to load notifications"
            );

        } finally {
            setLoading(false);
        }
    }

    const markAllRead = async () => {

        try {
            await markAllNotificationsRead();
            setNotifications((prev) =>
                prev.map((n) => ({
                    ...n,
                    read: true,
                }))
            );
        } catch (err) {
            console.error("Failed to makr all notifications as read: ", err);
        }

    }

    const handleNotificationClick = async (notif) => {
        if (!notif.read) {
            try {
                await markNotificationRead(notif.id);

                setNotifications((prev) =>
                    prev.map((n) =>
                        n.id === notif.id
                            ? { ...n, read: true }
                            : n
                    )
                );
            } catch (err) {
                console.error(
                    "Failed to mark notification as read:",
                    err
                );
            }
        }

        const targetUrl = getNotificationPath({
            notificationType: notif.notification_type,
            referenceId: notif.reference_id,
            role: user?.role,
        });

        navigate(targetUrl);

    };

    const unreadCount = notifications.filter((n) => !n.read).length;

    const tabCounts = tabConfig.reduce((acc, tab) => {
        if (tab.key === "All") acc[tab.key] = notifications.length;
        else if (tab.key === "Unread") acc[tab.key] = unreadCount;
        else acc[tab.key] = notifications.filter((n) => n.category === tab.key).length;
        return acc;
    }, {});

    const filtered = notifications.filter((n) => {
        if (activeFilter === "All") return true;
        if (activeFilter === "Unread") return !n.read;
        return n.category === activeFilter;
    });

    const grouped = {
        today: filtered.filter((n) => n.date === "today"),
        yesterday: filtered.filter((n) => n.date === "yesterday"),
        earlier: filtered.filter((n) => n.date === "earlier"),
    };

    const NotifCard = ({ notif }) => {
        return (
            <div
                className="d-flex gap-3 p-3 rounded-3 mb-2"
                style={{
                    backgroundColor: notif.read ? "#fafafa" : "#fff",
                    border: `1px solid #ececec`,
                    borderLeft: `4px solid ${notif.read ? "#d9a0a0" : NOTIFICATION_PRIMARY
                        }`,
                    cursor: "pointer",
                    transition: "all 0.18s ease",
                    boxShadow: notif.read
                        ? "none"
                        : "0 1px 4px rgba(139,0,0,0.06)",
                }}
                onClick={() => handleNotificationClick(notif)}
            >
                {/* Icon box */}
                <div
                    className="d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{
                        width: "46px",
                        height: "46px",
                        borderRadius: "12px",
                        background: notif.read
                            ? "linear-gradient(135deg, #c0a0a0 0%, #a08080 100%)"
                            : `linear-gradient(135deg, ${NOTIFICATION_PRIMARY} 0%, color-mix(in srgb, ${NOTIFICATION_PRIMARY} 80%, black) 100%)`,
                        boxShadow: notif.read
                            ? "0 2px 6px rgba(0,0,0,0.08)"
                            : "0 2px 8px rgba(139,0,0,0.3)",
                        flexShrink: 0,
                        transition: "all 0.18s ease",
                    }}
                >
                    <IconSVG name={notif.icon} size={18} />
                </div>

                {/* Content */}
                <div className="flex-grow-1" style={{ minWidth: 0 }}>
                    <div className="d-flex justify-content-between align-items-start gap-2">
                        <div
                            style={{
                                fontSize: "0.875rem",
                                fontWeight: notif.read ? 500 : 700,
                                color: notif.read ? "#aaa" : "#1a1a1a",
                                lineHeight: 1.4,
                                transition: "color 0.18s",
                            }}
                        >
                            {notif.title}
                        </div>
                        {!notif.read && (
                            <div style={{
                                width: "8px",
                                height: "8px",
                                borderRadius: "50%",
                                backgroundColor: NOTIFICATION_PRIMARY,
                                flexShrink: 0,
                                marginTop: "5px",
                            }} />
                        )}
                    </div>
                    <div style={{
                        fontSize: "0.8rem",
                        lineHeight: 1.55,
                        marginTop: "3px",
                        color: notif.read ? "#c0c0c0" : "#666",
                        transition: "color 0.18s",
                    }}>
                        {notif.message}
                    </div>
                    <div className="d-flex align-items-center gap-2 mt-2">
                        <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" fill={notif.read ? "#ccc" : "#aaa"} viewBox="0 0 16 16">
                            <path d="M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71V3.5z" />
                            <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0z" />
                        </svg>
                        <span style={{ fontSize: "0.73rem", color: notif.read ? "#ccc" : "#aaa" }}>{notif.time}</span>
                        <span style={{
                            fontSize: "0.67rem",
                            fontWeight: 700,
                            backgroundColor: notif.read ? "#f0f0f0" : NOTIFICATION_PRIMARY_SOFT,
                            color: notif.read ? "#ccc" : NOTIFICATION_PRIMARY,
                            borderRadius: "5px",
                            padding: "2px 8px",
                            letterSpacing: "0.5px",
                            border: `1px solid ${notif.read ? "#e8e8e8" : "#d9a0a0"}`,
                            transition: "all 0.18s",
                        }}>
                            {notif.tag}
                        </span>
                    </div>
                </div>
            </div>
        );
    };

    const Section = ({ label, items }) => {
        if (!items.length) return null;
        return (
            <div className="mb-4">
                <div style={{
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    letterSpacing: "1.2px",
                    color: "#bbb",
                    textTransform: "uppercase",
                    marginBottom: "10px",
                    paddingLeft: "2px",
                }}>
                    {label}
                </div>
                {items.map((n) => <NotifCard key={n.id} notif={n} />)}
            </div>
        );
    };

    const content = (
        <>
            <PageHeader
                title="Notifications"
                subtitle="Manage your alerts and stay updated with procurement activities."
            />

            <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="d-flex align-items-center gap-2">
                    <span style={{ fontWeight: 700, fontSize: "1rem", color: "#1a1a1a" }}>
                        All Notifications
                    </span>
                    {unreadCount > 0 && (
                        <span style={{
                            backgroundColor: NOTIFICATION_PRIMARY,
                            color: NOTIFICATION_FOREGROUND,
                            fontSize: "0.68rem",
                            fontWeight: 700,
                            borderRadius: "20px",
                            padding: "2px 10px",
                        }}>
                            {unreadCount} unread
                        </span>
                    )}
                </div>
                {unreadCount > 0 && (
                    <button
                        type="button"
                        className="btn btn-link p-0 d-flex align-items-center gap-1"
                        style={{
                            color: NOTIFICATION_PRIMARY,
                            fontSize: "0.82rem",
                            textDecoration: "none",
                            fontWeight: 600,
                        }}
                        onClick={markAllRead}
                    >
                        <IconSVG name="bi-check2-all" size={15} />
                        <span style={{ color: NOTIFICATION_PRIMARY }}>Mark all read</span>
                    </button>
                )}
            </div>

            <div style={{ borderBottom: "2px solid #f0f0f0", marginBottom: "1.5rem" }}>
                <div className="d-flex gap-0 flex-wrap">
                    {tabConfig.map((tab) => {
                        const isActive = activeFilter === tab.key;
                        return (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => setActiveFilter(tab.key)}
                                style={{
                                    background: "none",
                                    border: "none",
                                    borderBottom: isActive ? `2.5px solid ${NOTIFICATION_PRIMARY}` : "2.5px solid transparent",
                                    color: isActive ? NOTIFICATION_PRIMARY : "#999",
                                    fontWeight: isActive ? 700 : 500,
                                    fontSize: "0.82rem",
                                    padding: "0.55rem 1rem",
                                    cursor: "pointer",
                                    marginBottom: "-2px",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "5px",
                                    whiteSpace: "nowrap",
                                    transition: "color 0.15s",
                                }}
                            >
                                <i className={`bi ${tab.icon}`} style={{ fontSize: "0.82rem" }} />
                                {tab.label}
                                <span style={{
                                    fontSize: "0.68rem",
                                    fontWeight: 700,
                                    backgroundColor: isActive ? NOTIFICATION_PRIMARY : "#f0f0f0",
                                    color: isActive ? NOTIFICATION_FOREGROUND : "#999",
                                    borderRadius: "20px",
                                    padding: "1px 7px",
                                    minWidth: "20px",
                                    textAlign: "center",
                                }}>
                                    {tabCounts[tab.key]}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {
                loading ? (
                    <div
                        className="text-center py-5"
                        style={{ color: "#aaa" }}
                    >
                        <div
                            className="spinner-border spinner-border-sm"
                            role="status"
                        />
                        <div
                            style={{
                                marginTop: "10px",
                                fontSize: "0.85rem",
                            }}
                        >
                            Loading notifications...
                        </div>
                    </div>
                ) : error ? (
                    <div className="text-center py-5" style={{ color: "#aaa" }}>
                        <i
                            className="bi bi-exclamation-circle"
                            style={{ fontSize: "28px", color: "var(--status-danger)" }}
                        />

                        <div style={{ marginTop: "10px", fontSize: "0.85rem" }}>
                            {error}
                        </div>

                        <button
                            type="button"
                            className="btn btn-sm mt-3"
                            onClick={loadNotifications}
                            style={{
                                backgroundColor: NOTIFICATION_PRIMARY,
                                color: NOTIFICATION_FOREGROUND,
                                border: "none",
                                borderRadius: "6px",
                                padding: "6px 14px",
                            }}
                        >
                            Try Again
                        </button>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-5" style={{ color: "#ccc" }}>
                        <IconSVG name="bi-bell-slash" size={32} />
                        <div style={{ marginTop: "10px", fontSize: "0.85rem" }}>
                            No notifications found.
                        </div>
                    </div>
                ) : (
                    <>
                        <Section label="Today" items={grouped.today} />
                        <Section label="Yesterday" items={grouped.yesterday} />
                        <Section label="Earlier" items={grouped.earlier} />
                    </>
                )
            }

            <div
                className="d-flex justify-content-between align-items-center mt-5 pt-3"
                style={{ borderTop: "1px solid #f0f0f0", fontSize: "0.75rem", color: "#ccc" }}
            >
                <span>© 2026 ProTrack Institutional Procurement Systems. All Rights Reserved.</span>
                <div className="d-flex gap-3">
                    <span style={{ cursor: "pointer" }}>System Status</span>
                    <span style={{ cursor: "pointer" }}>Compliance Protocol</span>
                    <span style={{ cursor: "pointer" }}>Privacy Policy</span>
                </div>
            </div>
        </>
    );

    const renderWithLayout = (content) => {
        switch (user?.role) {
            case "TENANT_ADMIN":
                return (
                    <TenantAdminLayout>
                        <div
                            style={{
                                display: "contents",
                                "--shared-notification-primary": "var(--brand-primary)",
                                "--shared-notification-foreground": "var(--brand-primary-foreground)",
                                "--shared-notification-primary-soft": "var(--brand-primary-soft)",
                            }}
                        >
                            {content}
                        </div>
                    </TenantAdminLayout>
                );
            case "PROCUREMENT_HEAD":
                return (
                    <ProcurementHeadLayout>
                        <div
                            style={{
                                display: "contents",
                                "--shared-notification-primary": "var(--brand-primary)",
                                "--shared-notification-foreground": "var(--brand-primary-foreground)",
                                "--shared-notification-primary-soft": "var(--brand-primary-soft)",
                            }}
                        >
                            {content}
                        </div>
                    </ProcurementHeadLayout>
                );
            case "PROCUREMENT_STAFF":
                return (
                    <ProcurementStaffLayout>
                        <div style={{ display: "contents", "--shared-notification-primary": "var(--brand-primary)", "--shared-notification-foreground": "var(--brand-primary-foreground)", "--shared-notification-primary-soft": "var(--brand-primary-soft)" }}>
                            {content}
                        </div>
                    </ProcurementStaffLayout>
                );
            case "DEPARTMENT_HEAD":
                return (
                    <DepartmentLayout>
                        <div style={{ display: "contents", "--shared-notification-primary": "var(--brand-primary)", "--shared-notification-foreground": "var(--brand-primary-foreground)", "--shared-notification-primary-soft": "var(--brand-primary-soft)" }}>
                            {content}
                        </div>
                    </DepartmentLayout>
                );
            case "BAC_MEMBER":
                return (
                    <BACLayout>
                        <div style={{ display: "contents", "--shared-notification-primary": "var(--brand-primary)", "--shared-notification-foreground": "var(--brand-primary-foreground)", "--shared-notification-primary-soft": "var(--brand-primary-soft)" }}>
                            {content}
                        </div>
                    </BACLayout>
                );
            case "SUPPLIER":
                return (
                    <SupplierLayout>
                        <div
                            style={{
                                display: "contents",
                                "--shared-notification-primary": "var(--brand-primary)",
                                "--shared-notification-foreground": "var(--brand-primary-foreground)",
                                "--shared-notification-primary-soft": "var(--brand-primary-soft)",
                            }}
                        >
                            {content}
                        </div>
                    </SupplierLayout>
                );
            default:
                return <div className="p-5">Unknown role: {user?.role || "NO ROLE"}</div>;
        }
    };

    return renderWithLayout(content);
};

export default Notifications;
