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

    return (

        <div className="d-flex">

            <BACSidebar user={user} />

            <div className="flex-grow-1">

                <BACHeader user={user} />

                <div className="p-4">

                    {children}

                </div>

            </div>

        </div>

    );
};

export default BACLayout;