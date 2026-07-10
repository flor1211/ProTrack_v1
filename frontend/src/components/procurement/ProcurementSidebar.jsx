import "./Sidebar.css"; import { getCurrentUser } from "../../services/authService";
import { NavLink } from "react-router-dom";

import {
    FaChartLine,
    FaClipboardList,
    FaCalendarAlt,
    FaFileAlt,
    FaFileInvoice,
    FaBoxOpen,
    FaBuilding,
    FaShieldAlt,
    FaChartBar,
    FaHistory,
    FaCog,
    FaGavel,
    FaAward
} from "react-icons/fa";

const Sidebar = ({ user }) => {

    const isHead = user.role === "PROCUREMENT_HEAD";
    const isStaff = user.role === "PROCUREMENT_STAFF";


    const menu = [

        {
            title: "Main",
            items: [
                {
                    label: "Dashboard",
                    path: isHead
                        ? "/head/dashboard"
                        : "/staff/dashboard",
                    icon: FaChartLine,
                },
            ],
        },

        {
            title: "Planning",
            items: isHead
                ? [
                    {
                        label: "Fiscal Years",
                        path: "/head/fy",
                        icon: FaCalendarAlt,
                    },
                    {
                        label: "Department Budgets",
                        path: "/head/budgets",
                        icon: FaClipboardList,
                    },
                    {
                        label: "PPMP",
                        path: "/head/ppmps",
                        icon: FaCalendarAlt,
                    },
                    {
                        label: "APP",
                        path: "/head/apps",
                        icon: FaClipboardList,
                    },
                ]
                : [
                    {
                        label: "PPMP",
                        path: "/staff/ppmps",
                        icon: FaCalendarAlt,
                    },
                    {
                        label: "APP",
                        path: "/staff/apps",
                        icon: FaClipboardList,
                    },
                ],
        },

        {
            title: "Procurement",
            items: isHead
                ? [
                    {
                        label: "Purchase Request Approvals",
                        path: "/head/pr",
                        icon: FaFileAlt,
                    },
                    {
                        label: "RFQ Management",
                        path: "/head/rfq",
                        icon: FaFileInvoice,
                    },
                    {
                        label: "Award Recommendation",
                        path: "/head/recommendations",
                        icon: FaGavel,
                    },
                    {
                        label: "Awards",
                        path: "/head/awarded",
                        icon: FaAward,
                    },
                    {
                        label: "Purchase Orders",
                        path: "/head/po",
                        icon: FaBoxOpen,
                    },
                ]
                : [
                    {
                        label: "Purchase Requests",
                        path: "/staff/pr",
                        icon: FaFileAlt,
                    },
                    // {
                    //     label: "RFQ Management",
                    //     path: "/staff/rfq",
                    //     icon: FaFileInvoice,
                    // },
                    // {
                    //     label: "Purchase Orders",
                    //     path: "/staff/purchase-orders",
                    //     icon: FaBoxOpen,
                    // },
                ],
        },

        {
            title: "Suppliers",
            items: isHead
                ? [
                    {
                        label: "Supplier",
                        path: "/head/suppliers",
                        icon: FaBuilding,
                    },
                ]
                : [
                    {
                        label: "Supplier",
                        path: "/staff/suppliers",
                        icon: FaBuilding,
                    },
                ],
        },

        {
            title: "Reports",
            items: isHead
                ? [
                    {
                        label: "Analytics",
                        path: "/head/analytics",
                        icon: FaChartBar,
                    },
                    {
                        label: "Audit Trail",
                        path: "/head/audit-trail",
                        icon: FaHistory,
                    },
                ]
                : [
                    {
                        label: "Analytics",
                        path: "/staff/analytics",
                        icon: FaChartBar,
                    },
                ],

        },

        {
            title: "System",
            items: [
                {
                    label: "Settings",
                    path: isHead
                        ? "/head/settings"
                        : "/staff/settings",
                    icon: FaCog,
                },
            ],
        },

    ];

    return (

        <aside className="sidebar">

            <div className="sidebar-logo">

                <div className="logo-icon">
                    P
                </div>

                <div>

                    <div className="logo-text">
                        ProTrack
                    </div>

                    <div className="logo-sub">
                        Procurement Portal
                    </div>

                </div>

            </div>

            <div className="sidebar-content">

                {

                    menu.map((section) => (

                        <div key={section.title}>

                            <div className="nav-section">

                                {section.title}

                            </div>

                            {

                                section.items.map((item) => {

                                    const Icon = item.icon;

                                    return (

                                        <NavLink
                                            key={item.path}
                                            to={item.path}
                                            className={({ isActive }) =>
                                                isActive
                                                    ? "nav-item active"
                                                    : "nav-item"
                                            }
                                        >

                                            <Icon />

                                            <span>

                                                {item.label}

                                            </span>

                                            {

                                                item.badge && (

                                                    <span className="nav-badge">

                                                        {item.badge}

                                                    </span>

                                                )

                                            }

                                        </NavLink>

                                    );

                                })

                            }

                        </div>

                    ))

                }

            </div>

            <div className="sidebar-footer">

                <div className="sidebar-user">

                    <div className="user-av">

                        {(user?.first_name?.[0] ?? "")}
                        {(user?.last_name?.[0] ?? "")}

                    </div>

                    <div className="user-info">

                        <div className="user-name">

                            {user?.first_name} {user?.last_name}

                        </div>

                        <div className="user-role">

                            {isHead
                                ? "Procurement Head"
                                : "Procurement Staff"}

                        </div>

                    </div>

                </div>

            </div>

        </aside>

    );

};

export default Sidebar;