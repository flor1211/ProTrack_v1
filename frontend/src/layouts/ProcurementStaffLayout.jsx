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

    return (

        <div className="d-flex">

            <ProcurementSidebar user={user} />

            <div className="flex-grow-1">

                <ProcurementHeader user={user} />

                <div className="p-4">

                    {children}

                </div>

            </div>

        </div>

    );
};

export default ProcurementStaffLayout;