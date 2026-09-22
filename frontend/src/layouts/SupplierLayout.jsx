import { useState } from "react";

import SupplierSidebar from "../components/supplier/SupplierSidebar";
import SupplierTopBar from "../components/supplier/SupplierTopBar";

const SupplierLayout = ({ children }) => {

    const user = JSON.parse(localStorage.getItem("user"));

    const [sidebarOpen, setSidebarOpen] = useState(true);

    return (
        <div style={{ display: "flex", minHeight: "100vh", alignItems: "stretch" }}>

            <SupplierSidebar user={user} isOpen={sidebarOpen} />

            <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "auto" }}>

                <SupplierTopBar user={user} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

                <div className="container-fluid p-4">
                    {children}
                </div>

            </div>

        </div>
    );
};

export default SupplierLayout;