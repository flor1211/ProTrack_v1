import "./Sidebar.css";
import { NavLink } from "react-router-dom";

import {
    FaChartLine,
    FaFileAlt,
    FaFileInvoice,
    FaBoxOpen,
    FaGavel,
    FaCalendarAlt,
    FaClipboardList,
    FaBuilding,
    FaShieldAlt,
    FaChartBar,
    FaHistory,
    FaCog,
} from "react-icons/fa";

export default function Sidebar() {
    const menu = [
        {
            title: "Main",
            items: [
                {
                    label: "Dashboard",
                    path: "/procurement/dashboard",
                    icon: FaChartLine,
                },
                {
                    label: "Purchase Requests",
                    path: "/procurement/purchase-requests",
                    icon: FaFileAlt,
                },
            ],
        },

        {
            title: "Procurement",
            items: [
                {
                    label: "RFQ Management",
                    path: "/procurement/rfq",
                    icon: FaFileInvoice,
                    badge: 8,
                },
                {
                    label: "Purchase Orders",
                    path: "/procurement/purchase-orders",
                    icon: FaBoxOpen,
                },
                {
                    label: "BAC Records",
                    path: "/procurement/bac-records",
                    icon: FaGavel,
                },
            ],
        },

        {
            title: "Planning",
            items: [
                {
                    label: "PPMP",
                    path: "/procurement/ppmp",
                    icon: FaCalendarAlt,
                },
                {
                    label: "APP",
                    path: "/procurement/app",
                    icon: FaClipboardList,
                },
            ],
        },

        {
            title: "Suppliers",
            items: [
                {
                    label: "Supplier Directory",
                    path: "/procurement/suppliers",
                    icon: FaBuilding,
                },
                {
                    label: "Document Verification",
                    path: "/procurement/verification",
                    icon: FaShieldAlt,
                },
            ],
        },

        {
            title: "Reports",
            items: [
                {
                    label: "Analytics",
                    path: "/procurement/analytics",
                    icon: FaChartBar,
                },
                {
                    label: "Audit Trail",
                    path: "/procurement/audit-trail",
                    icon: FaHistory,
                },
            ],
        },

        {
            title: "System",
            items: [
                {
                    label: "Settings",
                    path: "/procurement/settings",
                    icon: FaCog,
                },
            ],
        },
    ];

    return (
        <aside className="sidebar">
            {/* Logo */}
            <div className="sidebar-logo">
                <div className="logo-icon">P</div>

                <div>
                    <div className="logo-text">ProTrack</div>
                    <div className="logo-sub">Procurement System</div>
                </div>
            </div>

            {/* Navigation */}
            <div className="sidebar-content">
                {menu.map((section) => (
                    <div key={section.title}>
                        <div className="nav-section">{section.title}</div>

                        {section.items.map((item) => {
                            const Icon = item.icon;

                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    className={({ isActive }) =>
                                        isActive ? "nav-item active" : "nav-item"
                                    }
                                >
                                    <Icon />

                                    <span>{item.label}</span>

                                    {item.badge && (
                                        <span className="nav-badge">{item.badge}</span>
                                    )}
                                </NavLink>
                            );
                        })}
                    </div>
                ))}
            </div>

            {/* Footer */}
            <div className="sidebar-footer">
                <div className="sidebar-user">
                    <div className="user-av">MR</div>

                    <div className="user-info">
                        <div className="user-name">Maria Reyes</div>
                        <div className="user-role">Procurement Officer</div>
                    </div>
                </div>
            </div>
        </aside>
    );
}