import { useState } from "react";

import SupplierSidebar from "../components/supplier/SupplierSidebar";
import SupplierTopBar from "../components/supplier/SupplierTopBar";

const SupplierLayout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(true);

    const closeSidebar = () => {
        setSidebarOpen(false);
    };

    return (
        <div style={{ display: "flex", minHeight: "100vh", alignItems: "stretch" }}>

            <SupplierSidebar
                isOpen={sidebarOpen}
                onClose={closeSidebar}
            />

            <div
                style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    overflow: "auto",
                    minWidth: 0,
                }}
            >

                <SupplierTopBar onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />

                <div className="container-fluid p-3 p-md-4">
                    {children}
                </div>

            </div>

        </div>
    );
};

export default SupplierLayout;