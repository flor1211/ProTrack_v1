import { useState } from "react";
import Sidebar from "../components/department/Sidebar";
import Header from "../components/department/DepartmentTopBar";

export default function DepartmentLayout({ children }) {
    const [isOpen, setIsOpen] = useState(true);

    const toggleSidebar = () => setIsOpen((prev) => !prev);

    return (
        <div className="d-flex vh-100 bg-light">

            <Sidebar isOpen={isOpen} />

            <div className="flex-grow-1 d-flex flex-column">

                <Header onToggleSidebar={toggleSidebar} />

                <main
                    className="flex-grow-1 p-4"
                    style={{
                        overflowY: "auto",
                        background: "#F8F9FA"
                    }}
                >
                    {children}
                </main>

            </div>

        </div>
    );
}