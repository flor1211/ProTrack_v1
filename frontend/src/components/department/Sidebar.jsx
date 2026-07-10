import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    ClipboardList,
    FileText,
    User,
    LogOut,
} from "lucide-react";

export default function Sidebar() {
    const menus = [
        {
            title: "MAIN",
            items: [
                {
                    name: "Dashboard",
                    icon: <LayoutDashboard size={18} />,
                    path: "/department/dashboard",
                },
            ],
        },
        {
            title: "PLANNING",
            items: [
                {
                    name: "PPMP",
                    icon: <ClipboardList size={18} />,
                    path: "/department/ppmps",
                },
            ],
        },
        {
            title: "PROCUREMENT",
            items: [
                {
                    name: "Purchase Requests",
                    icon: <FileText size={18} />,
                    path: "/department/pr",
                },
            ],
        },
        {
            title: "ACCOUNT",
            items: [
                {
                    name: "Profile",
                    icon: <User size={18} />,
                    path: "/department/profile",
                },
                {
                    name: "Logout",
                    icon: <LogOut size={18} />,
                    path: "/logout",
                },
            ],
        },
    ];

    return (
        <aside
            className="bg-white border-end shadow-sm"
            style={{
                width: 260,
                minHeight: "100vh",
            }}
        >
            {/* Logo */}

            <div className="p-4 border-bottom">

                <h4
                    className="fw-bold mb-0"
                    style={{ color: "#B91C1C" }}
                >
                    ProTrack
                </h4>

                <small className="text-muted">
                    Department Portal
                </small>

            </div>

            {/* Menu */}

            <div className="p-3">

                {menus.map((section) => (
                    <div key={section.title} className="mb-4">

                        <small
                            className="text-uppercase fw-semibold text-secondary"
                        >
                            {section.title}
                        </small>

                        <div className="mt-2">

                            {section.items.map((item) => (
                                <NavLink
                                    key={item.name}
                                    to={item.path}
                                    className={({ isActive }) =>
                                        `d-flex align-items-center text-decoration-none px-3 py-2 rounded mb-2 ${isActive
                                            ? "text-white"
                                            : "text-dark"
                                        }`
                                    }
                                    style={({ isActive }) => ({
                                        background: isActive
                                            ? "#B91C1C"
                                            : "transparent",
                                        transition: ".2s",
                                    })}
                                >
                                    {item.icon}

                                    <span className="ms-3">
                                        {item.name}
                                    </span>

                                </NavLink>
                            ))}

                        </div>

                    </div>
                ))}

            </div>
        </aside>
    );
}