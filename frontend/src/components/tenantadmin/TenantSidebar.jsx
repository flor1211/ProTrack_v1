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
} from "react-icons/fa";

const Sidebar = ({ user }) => {

    const menu = [

        {
            title: "Main",
            items: [
                {
                    label: "Dashboard",
                    path: "/tenant/dashboard",
                    icon: FaChartLine,
                },
            ],
        },

        {
            title: "Planning",
            items: [
                {
                    label: "Fiscal Years",
                    path: "/tenant/fy",
                    icon: FaCalendarAlt,
                },
                {
                    label: "Departments",
                    path: "/tenant/departments",
                    icon: FaClipboardList,
                },
                {
                    label: "Department Budgets",
                    path: "/tenant/budgets",
                    icon: FaClipboardList,
                },
            ]

        },

        {
            title: "System",
            items: [
                {
                    label: "Settings",
                    path: "/tenant/settings",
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
                        Tenant Admin Portal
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
                            Tenant Administrator

                        </div>

                    </div>

                </div>

            </div>

        </aside>

    );

};

export default Sidebar;