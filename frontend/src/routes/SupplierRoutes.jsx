import { Routes, Route, Navigate } from "react-router-dom";

import RoleGuard from "../components/auth/RoleGuard";

import Login from "../pages/supplier/auth/Login";
import ForgotPassword from "../pages/supplier/auth/ForgotPassword";
import ResetPassword from "../pages/supplier/auth/ResetPassword";
import PasswordResetSuccess from "../pages/supplier/auth/PasswordResetSuccess";
import ActivateAccount from "../pages/supplier/auth/ActivateAccount";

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
import EvaluationDetails from "../pages/supplier/EvaluationDetails";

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
                path="activate/:token"
                element={<ActivateAccount />}
            />

            <Route
                index
                element={<Navigate to="dashboard" replace />}
            />

            <Route
                path="dashboard"
                element={
                    <RoleGuard allowedRoles={["SUPPLIER"]}>
                        <Dashboard />
                    </RoleGuard>
                }
            />

            <Route
                path="profile"
                element={
                    <RoleGuard allowedRoles={["SUPPLIER"]}>
                        <Profile />
                    </RoleGuard>
                }
            />

            <Route
                path="notifications"
                element={
                    <RoleGuard allowedRoles={["SUPPLIER"]}>
                        <Notifications />
                    </RoleGuard>
                }
            />

            <Route
                path="requirements"
                element={
                    <RoleGuard allowedRoles={["SUPPLIER"]}>
                        <Requirements />
                    </RoleGuard>
                }
            />

            <Route
                path="documents"
                element={
                    <RoleGuard allowedRoles={["SUPPLIER"]}>
                        <Documents />
                    </RoleGuard>
                }
            />

            <Route
                path="documents/:id"
                element={
                    <RoleGuard allowedRoles={["SUPPLIER"]}>
                        <DocumentDetails />
                    </RoleGuard>
                }
            />

            <Route
                path="rfqs"
                element={
                    <RoleGuard allowedRoles={["SUPPLIER"]}>
                        <RFQInvitations />
                    </RoleGuard>
                }
            />

            <Route
                path="rfqs/:rfqId"
                element={
                    <RoleGuard allowedRoles={["SUPPLIER"]}>
                        <RFQDetails />
                    </RoleGuard>
                }
            />

            <Route
                path="quotations"
                element={
                    <RoleGuard allowedRoles={["SUPPLIER"]}>
                        <MyQuotations />
                    </RoleGuard>
                }
            />

            <Route
                path="quotations/:quotationId"
                element={
                    <RoleGuard allowedRoles={["SUPPLIER"]}>
                        <QuotationDetails />
                    </RoleGuard>
                }
            />

            <Route
                path="purchase-orders"
                element={
                    <RoleGuard allowedRoles={["SUPPLIER"]}>
                        <PurchaseOrders />
                    </RoleGuard>
                }
            />

            <Route
                path="purchase-orders/:poId"
                element={
                    <RoleGuard allowedRoles={["SUPPLIER"]}>
                        <PurchaseOrderDetails />
                    </RoleGuard>
                }
            />

            <Route
                path="delivery-management"
                element={<DeliveryManagement />}
            />

            <Route
                path="performance"
                element={
                    <RoleGuard allowedRoles={["SUPPLIER"]}>
                        <Performance />
                    </RoleGuard>
                }
            />

            <Route
                path="evaluation-history"
                element={<EvaluationHistory />}
            />

            <Route
                path="evaluation-history/:po"
                element={<EvaluationDetails />}
            />

            <Route
                path="settings"
                element={
                    <RoleGuard allowedRoles={["SUPPLIER"]}>
                        <Settings />
                    </RoleGuard>
                }
            />




        </Routes>
    );
};

export default SupplierRoutes;