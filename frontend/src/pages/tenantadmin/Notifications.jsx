import { useState } from "react";
import TenantAdminLayout from "../../layouts/TenantAdminLayout";
import PageHeader from "../../components/tenantadmin/TenantAdminPageHeader";

const allNotifications = [
    {
        id: 1,
        category: "Users",
        icon: "bi-person-plus",
        title: "New User Registered: Sarah Johnson",
        message: "A new administrator account has been registered and is awaiting approval.",
        time: "1 hour ago",
        date: "today",
        tag: "USERS",
        read: false,
    },
    {
        id: 2,
        category: "System",
        icon: "bi-gear",
        title: "System Update Completed Successfully",
        message: "The system was updated to version 2.4.1. All services are running normally.",
        time: "2 hours ago",
        date: "today",
        tag: "SYSTEM",
        read: false,
    },
    {
        id: 3,
        category: "Security",
        icon: "bi-shield-exclamation",
        title: "Security Alert: New Login from Unknown Device",
        message: "A new login was detected from an unrecognized device. Please review the activity.",
        time: "3 hours ago",
        date: "today",
        tag: "SECURITY",
        read: true,
    },
    {
        id: 4,
        category: "Reports",
        icon: "bi-file-earmark-text",
        title: "Monthly Procurement Report Available",
        message: "The procurement activity report for June 2025 is now available for review.",
        time: "4 hours ago",
        date: "today",
        tag: "REPORTS",
        read: false,
    },
    {
        id: 5,
        category: "Users",
        icon: "bi-person-gear",
        title: "User Role Updated: Mark Villanueva",
        message: "Mark Villanueva's role was changed from Staff to Procurement Officer.",
        time: "6 hours ago",
        date: "today",
        tag: "USERS",
        read: true,
    },
    {
        id: 6,
        category: "System",
        icon: "bi-hdd-network",
        title: "Scheduled Maintenance Reminder",
        message: "The system will undergo scheduled maintenance on July 6, 2026 from 12:00 AM to 2:00 AM.",
        time: "8 hours ago",
        date: "today",
        tag: "SYSTEM",
        read: false,
    },
    {
        id: 7,
        category: "Security",
        icon: "bi-shield-exclamation",
        title: "Multiple Failed Login Attempts Detected",
        message: "5 failed login attempts were detected on account jdelacruz@protrack.gov. Account temporarily locked.",
        time: "Yesterday, 5:40 PM",
        date: "yesterday",
        tag: "SECURITY",
        read: false,
    },
    {
        id: 8,
        category: "Reports",
        icon: "bi-file-earmark-bar-graph",
        title: "Supplier Performance Report Generated",
        message: "Q2 2026 supplier performance evaluation report is ready for review and export.",
        time: "Yesterday, 3:15 PM",
        date: "yesterday",
        tag: "REPORTS",
        read: true,
    },
    {
        id: 9,
        category: "Users",
        icon: "bi-person-dash",
        title: "User Account Suspended: Carlo Reyes",
        message: "Account has been suspended due to repeated policy violations. Review required.",
        time: "Yesterday, 11:05 AM",
        date: "yesterday",
        tag: "USERS",
        read: true,
    },
    {
        id: 10,
        category: "System",
        icon: "bi-cloud-check",
        title: "Automated Backup Completed",
        message: "Nightly database backup completed successfully. No errors were reported.",
        time: "Yesterday, 1:00 AM",
        date: "yesterday",
        tag: "SYSTEM",
        read: true,
    },
    {
        id: 11,
        category: "Reports",
        icon: "bi-clipboard-data",
        title: "Audit Log Report Ready",
        message: "The weekly audit trail report covering all admin and staff actions is available.",
        time: "Jun 25, 2026",
        date: "earlier",
        tag: "REPORTS",
        read: true,
    },
    {
        id: 12,
        category: "System",
        icon: "bi-speedometer2",
        title: "System Performance Alert",
        message: "Server response times were above threshold for 10 minutes. Issue has since resolved.",
        time: "Jun 24, 2026",
        date: "earlier",
        tag: "SYSTEM",
        read: false,
    },
    {
        id: 13,
        category: "Users",
        icon: "bi-person-check",
        title: "User Profile Updated: Angela Santos",
        message: "Angela Santos updated her contact information and department assignment.",
        time: "Jun 23, 2026",
        date: "earlier",
        tag: "USERS",
        read: true,
    },
    {
        id: 14,
        category: "Reports",
        icon: "bi-cash-stack",
        title: "Budget Utilization Report Available",
        message: "The Q2 2026 budget utilization report across all departments is ready for download.",
        time: "Jun 22, 2026",
        date: "earlier",
        tag: "REPORTS",
        read: true,
    },
];

const IconSVG = ({ name, size = 20 }) => {
    const icons = {
        "bi-person-plus": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M6 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm4 8c0 1-1 1-1 1H1s-1 0-1-1 1-4 6-4 6 3 6 4zm-1-.004c-.001-.246-.154-.986-.832-1.664C9.516 10.68 8.289 10 6 10c-2.29 0-3.516.68-4.168 1.332-.678.678-.83 1.418-.832 1.664h10z"/>
                <path d="M13.5 5a.5.5 0 0 1 .5.5V7h1.5a.5.5 0 0 1 0 1H14v1.5a.5.5 0 0 1-1 0V8h-1.5a.5.5 0 0 1 0-1H13V5.5a.5.5 0 0 1 .5-.5z"/>
            </svg>
        ),
        "bi-person-gear": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M11.5 15a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm1.5-4.415v.83a.25.25 0 0 1-.185.242l-.766.212a2.5 2.5 0 0 1-.217.523l.39.693a.25.25 0 0 1-.04.3l-.587.587a.25.25 0 0 1-.3.04l-.693-.39a2.5 2.5 0 0 1-.523.217l-.212.766a.25.25 0 0 1-.242.185h-.83a.25.25 0 0 1-.242-.185l-.212-.766a2.5 2.5 0 0 1-.523-.217l-.693.39a.25.25 0 0 1-.3-.04l-.587-.587a.25.25 0 0 1-.04-.3l.39-.693a2.5 2.5 0 0 1-.217-.523l-.766-.212A.25.25 0 0 1 6 11.415v-.83a.25.25 0 0 1 .185-.242l.766-.212c.058-.184.13-.36.217-.523l-.39-.693a.25.25 0 0 1 .04-.3l.587-.587a.25.25 0 0 1 .3-.04l.693.39c.163-.086.34-.16.523-.217l.212-.766A.25.25 0 0 1 9.375 7h.83a.25.25 0 0 1 .242.185l.212.766c.184.058.36.13.523.217l.693-.39a.25.25 0 0 1 .3.04l.587.587a.25.25 0 0 1 .04.3l-.39.693c.086.163.16.339.217.523l.766.212a.25.25 0 0 1 .185.242zM11.5 13a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/>
                <path d="M5 6a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm4-1.256V6H5c-2.291 0-3.516.68-4.168 1.332A2.833 2.833 0 0 0 0 9.334V10a1 1 0 0 0 1 1h4.5a4.5 4.5 0 0 1 4.5-6.256z"/>
            </svg>
        ),
        "bi-person-dash": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M11 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM8 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/>
                <path fillRule="evenodd" d="M8 14s-6 0-6-1.5S4 9 8 9s6 1.5 6 3-6 1.5-6 1.5zm-5-1.503c.001-.011.014-.052.076-.131.062-.078.163-.174.315-.283.6-.43 1.812-.928 4.609-.928s4.008.498 4.609.928c.152.109.253.205.315.283.061.079.074.12.076.131-.001.014-.014.052-.076.131-.062.078-.163.174-.315.283-.6.43-1.812.928-4.609.928s-4.008-.498-4.609-.928c-.152-.109-.253-.205-.315-.283-.061-.079-.075-.12-.076-.131zm11-6a.5.5 0 0 0-.5-.5H10a.5.5 0 0 0 0 1h3.5a.5.5 0 0 0 .5-.5z"/>
            </svg>
        ),
        "bi-person-check": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M6 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm4 8c0 1-1 1-1 1H1s-1 0-1-1 1-4 6-4 6 3 6 4zm-1-.004c-.001-.246-.154-.986-.832-1.664C9.516 10.68 8.289 10 6 10c-2.29 0-3.516.68-4.168 1.332-.678.678-.83 1.418-.832 1.664h10z"/>
                <path fillRule="evenodd" d="M15.854 5.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L12.5 7.793l2.646-2.647a.5.5 0 0 1 .708 0z"/>
            </svg>
        ),
        "bi-gear": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492zM5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0z"/>
                <path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52l-.094-.319z"/>
            </svg>
        ),
        "bi-hdd-network": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M7.5 1.5A1.5 1.5 0 0 1 9 0h.5A1.5 1.5 0 0 1 11 1.5v1.036c.54.166 1 .595 1 1.194v1.94h1a2 2 0 0 1 2 2v1.775c.6.169 1 .717 1 1.355v2A1.5 1.5 0 0 1 14.5 14h-1a.5.5 0 0 1 0-1h1a.5.5 0 0 0 .5-.5v-2a.5.5 0 0 0-.5-.5H1.5a.5.5 0 0 0-.5.5v2a.5.5 0 0 0 .5.5h1a.5.5 0 0 1 0 1h-1A1.5 1.5 0 0 1 0 12.5v-2c0-.638.4-1.186 1-1.355V7.5a2 2 0 0 1 2-2h1v-1.94c0-.599.46-1.028 1-1.194V1.5z"/>
            </svg>
        ),
        "bi-cloud-check": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M10.354 6.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7 8.793l2.646-2.647a.5.5 0 0 1 .708 0z"/>
                <path d="M4.406 3.342A5.53 5.53 0 0 1 8 2c2.69 0 4.923 2 5.166 4.579C14.758 6.804 16 8.137 16 9.773 16 11.569 14.502 13 12.687 13H3.781C1.708 13 0 11.366 0 9.318c0-1.763 1.266-3.223 2.942-3.593.143-.863.698-1.723 1.464-2.383zm.653.757c-.757.653-1.153 1.44-1.153 2.056v.448l-.445.049C2.064 6.805 1 7.952 1 9.318 1 10.785 2.23 12 3.781 12h8.906C13.98 12 15 10.988 15 9.773c0-1.216-1.02-2.228-2.313-2.228h-.5v-.5C12.187 4.825 10.359 3 8 3a4.53 4.53 0 0 0-2.941 1.099z"/>
            </svg>
        ),
        "bi-speedometer2": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M8 4a.5.5 0 0 1 .5.5V6a.5.5 0 0 1-1 0V4.5A.5.5 0 0 1 8 4zM3.732 5.732a.5.5 0 0 1 .707 0l.915.914a.5.5 0 1 1-.708.708l-.914-.915a.5.5 0 0 1 0-.707zM2 10a.5.5 0 0 1 .5-.5h1.586a.5.5 0 0 1 0 1H2.5A.5.5 0 0 1 2 10zm9.5 0a.5.5 0 0 1 .5-.5h1.5a.5.5 0 0 1 0 1H12a.5.5 0 0 1-.5-.5zm.754-4.246a.389.389 0 0 0-.527-.02L7.547 9.31a.91.91 0 1 0 1.302 1.258l3.434-4.297a.389.389 0 0 0-.029-.518z"/>
                <path fillRule="evenodd" d="M0 10a8 8 0 1 1 15.547 2.661c-.442 1.253-1.845 1.602-2.932 1.25C11.309 13.488 9.475 13 8 13c-1.474 0-3.31.488-4.615.911-1.087.352-2.49.003-2.932-1.25A7.988 7.988 0 0 1 0 10zm8-7a7 7 0 0 0-6.603 9.329c.203.575.923.876 1.68.63C4.397 12.533 6.358 12 8 12s3.604.532 4.923.96c.757.245 1.477-.056 1.68-.631A7 7 0 0 0 8 3z"/>
            </svg>
        ),
        "bi-shield-exclamation": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M5.338 1.59a61.44 61.44 0 0 0-2.837.856.481.481 0 0 0-.328.39c-.554 4.157.726 7.19 2.253 9.188a10.725 10.725 0 0 0 2.287 2.233c.346.244.652.42.893.533.12.057.218.095.293.118a.55.55 0 0 0 .101.025.615.615 0 0 0 .1-.025c.076-.023.174-.061.294-.118.24-.113.547-.29.893-.533a10.726 10.726 0 0 0 2.287-2.233c1.527-1.997 2.807-5.031 2.253-9.188a.48.48 0 0 0-.328-.39c-.651-.213-1.75-.56-2.837-.855C9.552 1.29 8.531 1.067 8 1.067c-.53 0-1.552.223-2.662.524zM5.072.56C6.157.265 7.31 0 8 0s1.843.265 2.928.56c1.11.3 2.229.655 2.887.87a1.54 1.54 0 0 1 1.044 1.262c.596 4.477-.787 7.795-2.465 9.99a11.775 11.775 0 0 1-2.517 2.453 7.159 7.159 0 0 1-1.048.625c-.28.132-.581.24-.829.24s-.548-.108-.829-.24a7.158 7.158 0 0 1-1.048-.625 11.777 11.777 0 0 1-2.517-2.453C1.928 10.487.545 7.169 1.141 2.692A1.54 1.54 0 0 1 2.185 1.43 62.456 62.456 0 0 1 5.072.56z"/>
                <path d="M7.001 8.225c0 .354.29.641.646.641.354 0 .645-.287.645-.641l.093-4.245a.738.738 0 0 0-1.478 0l.094 4.245zm.646 3.775a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5z"/>
            </svg>
        ),
        "bi-file-earmark-text": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M5.5 7a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1h-5zM5 9.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5zm0 2a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5z"/>
                <path d="M9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.5L9.5 0zm0 1v2A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h5.5z"/>
            </svg>
        ),
        "bi-file-earmark-bar-graph": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M10 13a.5.5 0 0 1-.5.5H4a.5.5 0 0 1 0-1h5.5a.5.5 0 0 1 .5.5zm0-2a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1 0-1h1a.5.5 0 0 1 .5.5zm-4 0a.5.5 0 0 1-.5.5H4a.5.5 0 0 1 0-1h1.5a.5.5 0 0 1 .5.5z"/>
                <path d="M9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.5L9.5 0zm0 1v2A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h5.5z"/>
            </svg>
        ),
        "bi-clipboard-data": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M4 11a1 1 0 1 1 2 0v1a1 1 0 1 1-2 0v-1zm6-4a1 1 0 1 1 2 0v5a1 1 0 1 1-2 0V7zM7 9a1 1 0 0 1 2 0v3a1 1 0 1 1-2 0V9z"/>
                <path d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1v-1z"/>
                <path d="M9.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5h3zm-3-1A1.5 1.5 0 0 0 5 1.5v1A1.5 1.5 0 0 0 6.5 4h3A1.5 1.5 0 0 0 11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3z"/>
            </svg>
        ),
        "bi-cash-stack": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M1 3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1H1zm0 3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V6zm7 2a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM3 8a1 1 0 0 1 1 1 1 1 0 0 1-1 1V8zm11 0a1 1 0 0 0-1 1 1 1 0 0 0 1 1V8z"/>
            </svg>
        ),
        "bi-bell": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
                <path d="M8 16a2 2 0 0 0 2-2H6a2 2 0 0 0 2 2zM8 1.918l-.797.161A4.002 4.002 0 0 0 4 6c0 .628-.134 2.197-.459 3.742-.16.767-.376 1.566-.663 2.258h10.244c-.287-.692-.502-1.49-.663-2.258C12.134 8.197 12 6.628 12 6a4.002 4.002 0 0 0-3.203-3.92L8 1.917zM14.22 12c.223.447.481.801.78 1H1c.299-.199.557-.553.78-1C2.68 10.2 3 6.88 3 6c0-2.42 1.72-4.44 4.005-4.901a1 1 0 1 1 1.99 0A5.002 5.002 0 0 1 13 6c0 .88.32 4.2 1.22 6z"/>
            </svg>
        ),
        "bi-bell-slash": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="currentColor" viewBox="0 0 16 16">
                <path d="M5.164 14H15c-.299-.199-.557-.553-.78-1C13.68 10.2 13 6.88 13 6v-.585a4.053 4.053 0 0 0-.01-.104l-7.396 8.23a.5.5 0 0 1-.43.459zM8.99 1.81A4.002 4.002 0 0 1 12 6v.585a4.053 4.053 0 0 1-.01.104L4.164 15.23A.5.5 0 0 1 3.735 15H1c.299-.199.557-.553.78-1C2.68 10.2 3 6.88 3 6a5.002 5.002 0 0 1 4.005-4.901 1 1 0 1 1 1.99 0zm.437 12.19H6.573a1.5 1.5 0 0 0 2.854 0z"/>
                <path d="M13.646 1.146a.5.5 0 0 1 .708.708l-12 13.5a.5.5 0 0 1-.708-.708l12-13.5z"/>
            </svg>
        ),
        "bi-check2-all": (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="currentColor" viewBox="0 0 16 16">
                <path d="M12.354 4.354a.5.5 0 0 0-.708-.708L5 11.293 1.854 8.146a.5.5 0 1 0-.708.708l3.5 3.5a.5.5 0 0 0 .708 0l7-7zm-4.208 7-.896-.897.707-.707.543.543 6.646-6.647a.5.5 0 0 1 .708.708l-7 7a.5.5 0 0 1-.708 0z"/>
                <path d="m5.354 7.146.896.897-.707.707-.897-.896a.5.5 0 1 1 .708-.708z"/>
            </svg>
        ),
    };
    return icons[name] || (
        <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="white" viewBox="0 0 16 16">
            <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
        </svg>
    );
};

const tabConfig = [
    { key: "All",      label: "All",      icon: "bi-bell"                },
    { key: "Unread",   label: "Unread",   icon: "bi-bell-fill"           },
    { key: "Users",    label: "Users",    icon: "bi-person-plus"         },
    { key: "System",   label: "System",   icon: "bi-gear"                },
    { key: "Security", label: "Security", icon: "bi-shield-exclamation"  },
    { key: "Reports",  label: "Reports",  icon: "bi-file-earmark-text"   },
];

const Notifications = () => {
    const [activeFilter, setActiveFilter] = useState("All");
    const [notifications, setNotifications] = useState(allNotifications);

    const markAllRead = () =>
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

    const markRead = (id) =>
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        );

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
        today:     filtered.filter((n) => n.date === "today"),
        yesterday: filtered.filter((n) => n.date === "yesterday"),
        earlier:   filtered.filter((n) => n.date === "earlier"),
    };

    const NotifCard = ({ notif }) => {
        return (
            <div
                className="d-flex gap-3 p-3 rounded-3 mb-2"
                style={{
                    backgroundColor: notif.read ? "#fafafa" : "#fff",
                    border: "1px solid #ececec",
                    borderLeft: `4px solid ${notif.read ? "#d9a0a0" : "#8B0000"}`,
                    cursor: "pointer",
                    transition: "all 0.18s ease",
                    boxShadow: notif.read ? "none" : "0 1px 4px rgba(139,0,0,0.06)",
                }}
                onClick={() => markRead(notif.id)}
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
                            : "linear-gradient(135deg, #8B0000 0%, #b30000 100%)",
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
                                backgroundColor: "#8B0000",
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
                            <path d="M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71V3.5z"/>
                            <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0z"/>
                        </svg>
                        <span style={{ fontSize: "0.73rem", color: notif.read ? "#ccc" : "#aaa" }}>{notif.time}</span>
                        <span style={{
                            fontSize: "0.67rem",
                            fontWeight: 700,
                            backgroundColor: notif.read ? "#f0f0f0" : "#f5e6e6",
                            color: notif.read ? "#ccc" : "#8B0000",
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

    return (
        <TenantAdminLayout>
            <PageHeader
                title="Notifications"
                subtitle="Monitor system alerts and stay updated with platform activities."
            />

            {/* Header row */}
            <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="d-flex align-items-center gap-2">
                    <span style={{ fontWeight: 700, fontSize: "1rem", color: "#1a1a1a" }}>
                        All Notifications
                    </span>
                    {unreadCount > 0 && (
                        <span style={{
                            backgroundColor: "#8B0000",
                            color: "#fff",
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
                            color: "#8B0000",
                            fontSize: "0.82rem",
                            textDecoration: "none",
                            fontWeight: 600,
                        }}
                        onClick={markAllRead}
                    >
                        <IconSVG name="bi-check2-all" size={15} />
                        <span style={{ color: "#8B0000" }}>Mark all read</span>
                    </button>
                )}
            </div>

            {/* Tabs */}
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
                                    borderBottom: isActive ? "2.5px solid #8B0000" : "2.5px solid transparent",
                                    color: isActive ? "#8B0000" : "#999",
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
                                    backgroundColor: isActive ? "#8B0000" : "#f0f0f0",
                                    color: isActive ? "#fff" : "#999",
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

            {/* List */}
            {filtered.length === 0 ? (
                <div className="text-center py-5" style={{ color: "#ccc" }}>
                    <IconSVG name="bi-bell-slash" size={32} />
                    <div style={{ marginTop: "10px", fontSize: "0.85rem" }}>No notifications found.</div>
                </div>
            ) : (
                <>
                    <Section label="Today"     items={grouped.today}     />
                    <Section label="Yesterday" items={grouped.yesterday} />
                    <Section label="Earlier"   items={grouped.earlier}   />
                </>
            )}

            {/* Footer */}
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
        </TenantAdminLayout>
    );
};

export default Notifications;