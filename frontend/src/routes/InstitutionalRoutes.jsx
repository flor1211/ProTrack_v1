import { Routes, Route } from "react-router-dom";

import Login from "../pages/auth/Login";
import ForgotPassword from "../pages/auth/ForgotPassword";
import ResetPassword from "../pages/auth/ResetPassword";
import PasswordResetSuccess from "../pages/auth/PWResetSuccess";

import ActivateAccount from "../pages/auth/ActivateAccount";

import ProcurementHead from "./ProcurementHeadRoutes";
import ProcurementStaff from "./ProcurementStaffRoutes";
import DepartmentRoutes from "./DepartmentRoutes";
import BACMemberRoutes from "./BACMemberRoutes";
import TenantAdminRoutes from "./TenantAdminRoutes";

const InstitutionalRoutes = () => {

    return (

        <Routes>

            <Route
                path="login"
                element={<Login />}
            />

            <Route
                path="forgot-password"
                element={<ForgotPassword />}
            />

            <Route
                path="reset-password/:token"
                element={<ResetPassword />}
            />

            <Route
                path="password-reset-success"
                element={<PasswordResetSuccess />}
            />

            <Route
                path="activate/:token"
                element={<ActivateAccount />}
            />

            <Route
                path="tenant/*"
                element={<TenantAdminRoutes />}
            />

            <Route
                path="head/*"
                element={<ProcurementHead />}
            />

            <Route
                path="staff/*"
                element={<ProcurementStaff />}
            />

            <Route
                path="bac/*"
                element={<BACMemberRoutes />}
            />

            <Route
                path="department/*"
                element={<DepartmentRoutes />}
            />

        </Routes>

    );

};

export default InstitutionalRoutes;