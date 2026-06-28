import { Routes, Route } from "react-router-dom";

import Login from "../pages/auth/Login";
import ForgotPassword from "../pages/auth/ForgotPassword";
import ResetPassword from "../pages/auth/ResetPassword";

import ProcurementRoutes from "./ProcurementRoutes";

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
                path="procurement/*"
                element={<ProcurementRoutes />}
            />

        </Routes>

    );

};

export default InstitutionalRoutes;