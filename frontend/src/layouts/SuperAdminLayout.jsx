import { useState } from "react";

import SuperAdminSidebar from "../components/superadmin/SuperAdminSidebar";
import SuperAdminTopBar from "../components/superadmin/SuperAdminTopbar";

const SuperAdminLayout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(true);

    return (
        <div
            style={{
                display: "flex",
                minHeight: "100vh",
                alignItems: "stretch",
            }}
        >
            <SuperAdminSidebar isOpen={sidebarOpen} />

            <div
                style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    overflow: "auto",
                }}
            >
                <SuperAdminTopBar
                    onToggleSidebar={() =>
                        setSidebarOpen((prev) => !prev)
                    }
                />

                <div className="container-fluid p-4">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default SuperAdminLayout;