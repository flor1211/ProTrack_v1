import { NavLink } from "react-router-dom";
import {
    HouseDoor,
    Building,
    FileText,
    Folder,
    ClipboardCheck,
    CashStack,
    BoxSeam,
    GraphUp,
    Gear
} from "react-bootstrap-icons";

const TenantAdminSidebar = ({ isOpen, onClose }) => {

    const menuItems = [
        {
            name: "Dashboard",
            path: "/tenantadmin/dashboard",
            icon: <HouseDoor size={18} />
        },
        {
            name: "User Management",
            path: "/tenantadmin/users",
            icon: <Building size={18} />
        },
        {
            name: "Departments",
            path: "/tenantadmin/departments",
            icon: <FileText size={18} />
        },
        {
            name: "Audit Logs",
            path: "/tenantadmin/auditlogs",
            icon: <Folder size={18} />
        },
        {
            name: "Notifications",
            path: "/tenantadmin/notifications",
            icon: <CashStack size={18} />
        }, 
        {
            name: "My Profile",
            path: "/tenantadmin/profile",
            icon: <CashStack size={18} />
        }, 
        {
            name: "System Settings",
            path: "/tenantadmin/settings",
            icon: <CashStack size={18} />
        },      
    ];

    return (
        <aside
            className={`bg-dark text-white d-flex flex-column ${isOpen ? "d-flex" : "d-none"} d-md-flex`}
            style={{
                width: "280px",
                minWidth: "280px",
                flexShrink: 0,
                minHeight: "100vh",
                overflowY: "auto",
                zIndex: isOpen ? 1050 : "auto",
                position: isOpen ? "fixed" : "static",
                top: 0,
                left: 0
            }}
        >

           {/* Logo */}
            <div className="d-flex align-items-center justify-content-between p-4 border-bottom">

                <div>
                    <h3 className="fw-bold mb-1">
                        ProTrack
                    </h3>

                    <small className="text-secondary">
                        Tenant Admin Portal
                    </small>
                </div>
            </div>

            {/* Supplier Info */}
            <div className="p-3 border-bottom">

                <div className="fw-semibold">
                    ABC Trading
                </div>

                <small className="text-secondary">
                    Verified Supplier
                </small>

            </div>

            {/* Navigation */}
            <div className="p-3 flex-grow-1">

                <small
                    className="text-uppercase text-secondary fw-bold"
                >
                    Navigation
                </small>

                <div className="mt-3">

                    {menuItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `d-flex align-items-center gap-3 text-decoration-none p-3 rounded mb-2 transition ${isActive
                                    ? "bg-primary text-white"
                                    : "text-light"
                                }`
                            }
                            onClick={onClose}
                        >
                            {item.icon}

                            <span>
                                {item.name}
                            </span>

                        </NavLink>
                    ))}

                </div>

            </div>

            {/* Footer */}
            <div className="p-3 border-top text-center">

                <small className="text-secondary">
                    ProTrack v1.0
                </small>

            </div>

        </aside>
    );
};

export default TenantAdminSidebar;