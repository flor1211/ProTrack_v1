import ProcurementSidebar from "../components/procurement/ProcurementSidebar";
import ProcurementHeader from "../components/procurement/ProcurementHeader";

import { useState, useEffect } from "react";

import { getCurrentUser } from "../services/authService";

const ProcurementStaffLayout = ({ children }) => {

    // const [user, setUser] = useState(null);

    // useEffect(() => {
    //     loadUser();
    // }, []);

    // const loadUser = async () => {
    //     try {
    //         const response = await getCurrentUser();
    //         setUser(response.user);
    //     } catch (err) {
    //         console.error(err);
    //     }

    // };

    // if (!user) return null;

    const user = JSON.parse(localStorage.getItem("user"));

    const [isOpen, setIsOpen] = useState(true);

    const toggleSidebar = () => setIsOpen((prev) => !prev);

    return (

        <div className="d-flex">

            <ProcurementSidebar user={user} isOpen={isOpen} />

            <div className="flex-grow-1">

                <ProcurementHeader user={user} onToggleSidebar={toggleSidebar} />

                <div className="p-4">

                    {children}

                </div>

            </div>

        </div>

    );
};

export default ProcurementStaffLayout;