import { useState } from "react";

import SupplierSidebar from "../components/supplier/SupplierSidebar";
import SupplierTopBar from "../components/supplier/SupplierTopBar";

const SupplierLayout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(true);

    return (
        <div style={{ display: "flex", minHeight: "100vh", alignItems: "stretch" }}>

            <SupplierSidebar isOpen={sidebarOpen} />

            <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "auto" }}>

                <SupplierTopBar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

                <div className="container-fluid p-4">
                    {children}
                </div>

            </div>

        </div>
    );
};

export default SupplierLayout;