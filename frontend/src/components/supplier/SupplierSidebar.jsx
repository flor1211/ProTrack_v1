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

const SupplierSidebar = () => {

    const menuItems = [
        {
            name: "Dashboard",
            path: "/supplier/dashboard",
            icon: <HouseDoor size={18} />
        },
        {
            name: "Company Profile",
            path: "/supplier/profile",
            icon: <Building size={18} />
        },
        {
            name: "Requirements",
            path: "/supplier/requirements",
            icon: <FileText size={18} />
        },
        {
            name: "Documents",
            path: "/supplier/documents",
            icon: <Folder size={18} />
        },
        {
            name: "RFQ Invitations",
            path: "/supplier/rfqs",
            icon: <ClipboardCheck size={18} />
        },
        {
            name: "My Quotations",
            path: "/supplier/quotations",
            icon: <CashStack size={18} />
        },
        {
            name: "Purchase Orders",
            path: "/supplier/purchase-orders",
            icon: <BoxSeam size={18} />
        },
        {
            name: "Performance",
            path: "/supplier/performance",
            icon: <GraphUp size={18} />
        },
        {
            name: "Settings",
            path: "/supplier/settings",
            icon: <Gear size={18} />
        }
    ];

    return (
        <aside
            className="bg-dark text-white d-flex flex-column"
            style={{
                width: "280px",
                minWidth: "280px",
                flexShrink: 0,
                minHeight: "100vh",
                overflowY: "auto"
            }}
        >

            {/* Logo */}
            <div className="p-4 border-bottom">

                <h3 className="fw-bold mb-1">
                    ProTrack
                </h3>

                <small className="text-secondary">
                    Supplier Portal
                </small>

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

export default SupplierSidebar;