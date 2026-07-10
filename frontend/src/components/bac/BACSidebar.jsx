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
                    path: "/bac/dashboard",
                    icon: FaChartLine,
                },
            ],
        },

        {
            title: "Procurement",
            items: [
                {
                    label: "Purchase Requests",
                    path: "/bac/pr",
                    icon: FaFileAlt,
                },
                {
                    label: "Evaluation Management",
                    path: "/bac/evaluation",
                    icon: FaFileInvoice,
                },
                {
                    label: "Purchase Orders",
                    path: "/bac/purchase-orders",
                    icon: FaBoxOpen,
                },
            ],
        },
        {
            title: "System",
            items: [
                {
                    label: "Settings",
                    path: "/bac/settings",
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
                        BAC Member Portal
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

                            BAC Member

                        </div>

                    </div>

                </div>

            </div>

        </aside>

    );

};

export default Sidebar;