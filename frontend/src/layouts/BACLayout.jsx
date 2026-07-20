import BACSidebar from '../components/bac/BACSidebar';
import BACHeader from "../components/bac/BACHeader";

import { getCurrentUser } from "../services/authService";
import { useState, useEffect } from "react";

const BACLayout = ({ children }) => {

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

            <BACSidebar user={user} isOpen={isOpen} />

            <div className="flex-grow-1">

                <BACHeader user={user} onToggleSidebar={toggleSidebar} />

                <div className="p-4">

                    {children}

                </div>

            </div>

        </div>

    );
};

export default BACLayout;