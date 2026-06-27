import { Routes, Route, Navigate } from "react-router-dom";


import Login from "../pages/supplier/auth/Login";
import ForgotPassword from "../pages/supplier/auth/ForgotPassword";
import ResetPassword from "../pages/supplier/auth/ResetPassword";

import Dashboard from "../pages/supplier/Dashboard";
import Profile from "../pages/supplier/Profile";
import Notifications from "../pages/supplier/Notifications";

import Requirements from "../pages/supplier/Requirements";
import Documents from "../pages/supplier/Documents";

import RFQInvitations from "../pages/supplier/RFQInvitations";
import RFQDetails from "../pages/supplier/RFQDetails";

import MyQuotations from "../pages/supplier/MyQuotations";
import QuotationDetails from "../pages/supplier/QuotationDetails";
import Accreditation from "../pages/supplier/Accreditation";
import ViewAccreditation from "../pages/supplier/ViewAccreditation";
import ViewExpired from "../pages/supplier/ViewExpired";
import UnderReview from "../pages/supplier/UnderReview";
import Awarded from "../pages/supplier/Awarded";
import NotAwarded from "../pages/supplier/NotAwarded";

import PurchaseOrders from "../pages/supplier/PurchaseOrders";
import PurchaseOrderDetails from "../pages/supplier/PurchaseOrderDetails";

import Performance from "../pages/supplier/Performance";
import EvaluationDetails from "../pages/supplier/EvaluationDetails";
import Settings from "../pages/supplier/Settings";

const SupplierRoutes = () => {
    return (
        <Routes>

            {/* Auth */}

            <Route
                path="login"
                element={<Login />}
            />

            <Route
                path="forgot-password"
                element={<ForgotPassword />}
            />

            <Route
                path="reset-password"
                element={<ResetPassword />}
            />



            <Route
                index
                element={<Navigate to="dashboard" replace />}
            />

            <Route
                path="dashboard"
                element={<Dashboard />}
            />

            <Route
                path="profile"
                element={<Profile />}
            />

            <Route
                path="notifications"
                element={<Notifications />}
            />

            <Route
                path="requirements"
                element={<Requirements />}
            />

            <Route
                path="documents"
                element={<Documents />}
            />

            <Route
                path="rfqs"
                element={<RFQInvitations />}
            />

            <Route
                path="rfqs/:rfqId"
                element={<RFQDetails />}
            />

            <Route
                path="quotations"
                element={<MyQuotations />}
            />

            <Route
                path="quotations/accreditation"
                element={<Navigate to="/supplier/quotations" replace />}
            />

            <Route
                path="quotations/:quotationId"
                element={<QuotationDetails />}
            />

            <Route
                path="accreditation"
                element={<Accreditation />}
            />

            <Route
                path="viewaccreditation"
                element={<ViewAccreditation />}
            />

            <Route
                path="viewexpired"
                element={<ViewExpired />}
            />

            <Route
                path="underreview"
                element={<UnderReview />}
            />

            <Route
                path="awarded"
                element={<Awarded />}
            />

            <Route
                path="notawarded"
                element={<NotAwarded />}
            />

            <Route
                path="purchase-orders"
                element={<PurchaseOrders />}
            />

            <Route
                path="purchase-orders/:poId"
                element={<PurchaseOrderDetails />}
            />

            <Route
                path="performance"
                element={<Performance />}
            />

            <Route
                path="evaluationdetails"
                element={<EvaluationDetails />}
            />

            <Route
                path="settings"
                element={<Settings />}
            />

        </Routes>
    );
};

export default SupplierRoutes;