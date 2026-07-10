import "./Sidebar.css";
import { NavLink } from "react-router-dom";
import {
    FaHome,
    FaBuilding,
    FaFileAlt,
    FaClipboardCheck,
    FaMoneyBillWave,
    FaBoxOpen,
    FaCog,
} from "react-icons/fa";

const SupplierSidebar = ({ user }) => {

    const menu = [

        {
            title: "Main",
            items: [
                {
                    label: "Dashboard",
                    path: "/supplier/dashboard",
                    icon: FaHome,
                },
            ],
        },

        {
            title: "Supplier",
            items: [
                {
                    label: "Company Profile",
                    path: "/supplier/profile",
                    icon: FaBuilding,
                },
                {
                    label: "Accreditation",
                    path: "/supplier/requirements",
                    icon: FaFileAlt,
                },
            ],
        },

        {
            title: "Procurement",
            items: [
                {
                    label: "RFQ Invitations",
                    path: "/supplier/rfqs",
                    icon: FaClipboardCheck,
                },
                {
                    label: "My Quotations",
                    path: "/supplier/quotations",
                    icon: FaMoneyBillWave,
                },
                {
                    label: "Purchase Orders",
                    path: "/supplier/po",
                    icon: FaBoxOpen,
                },
            ],
        },

        {
            title: "System",
            items: [
                {
                    label: "Settings",
                    path: "/supplier/settings",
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
                        Supplier Portal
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

                        {(user?.company_name?.[0] ?? "S")}

                    </div>

                    <div className="user-info">

                        <div className="user-name">

                            {user?.company_name}
                            {user?.first_name} {user?.last_name}

                        </div>

                        <div className="user-role">

                            Verified Supplier

                        </div>

                    </div>

                </div>

            </div>

        </aside>

    );

};

export default SupplierSidebar;