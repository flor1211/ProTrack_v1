import { Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/supplier/auth/Login";
import ForgotPassword from "../pages/supplier/auth/ForgotPassword";
import ResetPassword from "../pages/supplier/auth/ResetPassword";
import PasswordResetSuccess from "../pages/supplier/auth/PasswordResetSuccess";

import Dashboard from "../pages/supplier/Dashboard";
import Profile from "../pages/supplier/Profile";
import Notifications from "../pages/supplier/Notifications";

import Requirements from "../pages/supplier/Requirements";
import Documents from "../pages/supplier/Documents";
import DocumentDetails from "../pages/supplier/DocumentDetails";

import RFQInvitations from "../pages/supplier/RFQInvitations";
import RFQDetails from "../pages/supplier/RFQDetails";

import MyQuotations from "../pages/supplier/MyQuotations";
import QuotationDetails from "../pages/supplier/QuotationDetails";

import PurchaseOrders from "../pages/supplier/PurchaseOrders";
import PurchaseOrderDetails from "../pages/supplier/PurchaseOrderDetails";

import Performance from "../pages/supplier/Performance";
import EvaluationHistory from "../pages/supplier/EvaluationHistory";

import Settings from "../pages/supplier/Settings";

import DeliveryManagement from "../pages/supplier/DeliveryManagement";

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
                path="password-reset-success"
                element={<PasswordResetSuccess />}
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
                path="documents/:id"
                element={<DocumentDetails />}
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
                path="quotations/:quotationId"
                element={<QuotationDetails />}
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
                path="evaluation-history"
                element={<EvaluationHistory />}
            />

            <Route
                path="settings"
                element={<Settings />}
            />

            <Route
                path="delivery-management"
                element={<DeliveryManagement />}
            />

        </Routes>
    );
};

export default SupplierRoutes;