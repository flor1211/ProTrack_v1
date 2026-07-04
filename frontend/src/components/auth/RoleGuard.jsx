import { Navigate, useLocation } from "react-router-dom";

import { getUser } from "../../utils/auth";

const RoleGuard = ({ allowedRoles, children }) => {
    const user = getUser();
    const location = useLocation();

    if (!user) {
        if (location.pathname.startsWith("/supplier")) {
            return <Navigate to="/supplier/login" replace />;
        }

        return <Navigate to="/login" replace />;
    }

    if (!allowedRoles.includes(user.role)) {
        if (location.pathname.startsWith("/supplier")) {
            return <Navigate to="/supplier/login" replace />;
        }

        return <Navigate to="/unauthorized" replace />;
    }

    return children;
};

export default RoleGuard;