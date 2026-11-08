import { useState } from "react";
import Sidebar from "../components/department/Sidebar";
import Header from "../components/department/DepartmentTopBar";

export default function DepartmentLayout({ children }) {

    const user = JSON.parse(localStorage.getItem("user"));

    const [isOpen, setIsOpen] = useState(true);

    const toggleSidebar = () => setIsOpen((prev) => !prev);

    return (
        <div
            className="tenant-portal-layout d-flex vh-100"
            style={{ backgroundColor: "#ffffff" }}
        >

            <Sidebar user={user} isOpen={isOpen} />

            <div className="flex-grow-1 d-flex flex-column">

                <Header user={user} onToggleSidebar={toggleSidebar} />

                <main
                    className="flex-grow-1 p-4"
                    style={{
                        overflowY: "auto",
                        backgroundColor: "#ffffff"
                    }}
                >
                    {children}
                </main>

            </div>

        </div>
    );
}
