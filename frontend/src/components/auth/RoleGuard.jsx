import { Navigate } from "react-router-dom";

import { getUser } from "../../utils/auth";

const RoleGuard = ({ allowedRoles, children }) => {

    const user = getUser();

    if (!allowedRoles.includes(user?.role)) {

        return (
            <Navigate
                to="/unauthorized"
                replace
            />
        );
    }

    return children;
};

export default RoleGuard;