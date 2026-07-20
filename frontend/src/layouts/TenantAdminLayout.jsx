import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import TenantAdminSidebar from "../components/tenantadmin/TenantAdminPageSidebar";
import TenantAdminTopBar from "../components/tenantadmin/TenantAdminTopbar";

const TenantAdminLayout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const location = useLocation();

    useEffect(() => {
        setSidebarOpen(false);
    }, [location]);

    const toggleSidebar = () => {
        setSidebarOpen((prev) => !prev);
    };

    const closeSidebar = () => {
        setSidebarOpen(false);
    };

    return (
        <div className="d-flex flex-column flex-md-row vh-100">

            <TenantAdminSidebar
                isOpen={sidebarOpen}
                onClose={closeSidebar}
            />

            {sidebarOpen && (
                <div
                    className="d-md-none position-fixed top-0 start-0 w-100 h-100"
                    style={{ backgroundColor: "rgba(0,0,0,0.4)", zIndex: 1040 }}
                    onClick={closeSidebar}
                />
            )}

            <div className="flex-grow-1" style={{ minWidth: 0, overflowX: "hidden" }}>

                <TenantAdminTopBar onToggleSidebar={toggleSidebar} />

                <div className="container-fluid p-4">
                    {children}
                </div >

            </div >

        </div >
    );
};

export default TenantAdminLayout;