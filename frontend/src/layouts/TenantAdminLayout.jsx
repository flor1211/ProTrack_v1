import { useState } from "react";
import TenantAdminSidebar from "../components/tenantadmin/TenantAdminPageSidebar";
import TenantAdminTopBar from "../components/tenantadmin/TenantAdminTopbar";

const TenantAdminLayout = ({ children }) => {

    const user = JSON.parse(localStorage.getItem("user"));

    const [sidebarOpen, setSidebarOpen] = useState(true);

    const toggleSidebar = () => {
        setSidebarOpen((prev) => !prev);
    };

    const closeSidebar = () => {
        setSidebarOpen(false);
    };

    return (
        <div className="tenant-portal-layout d-flex flex-column flex-md-row vh-100">

            <TenantAdminSidebar
                user={user}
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

                <TenantAdminTopBar user={user} onToggleSidebar={toggleSidebar} />

                <div className="container-fluid p-4">
                    {children}
                </div >

            </div >

        </div >
    );
};

export default TenantAdminLayout;
