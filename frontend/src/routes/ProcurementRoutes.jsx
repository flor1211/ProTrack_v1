import { Navigate } from 'react-router-dom';
import { Routes, Route } from 'react-router-dom';

import RoleGuard from '../components/auth/RoleGuard';

import Dashboard from '../pages/procurement/Dashboard';
import Suppliers from '../pages/procurement/supplier/Suppliers';
import SupplierDetails from '../pages/procurement/supplier/SupplierDetails';

const ProcurementRoutes = () => {

    return (

        <Routes>

            <Route
                index
                element={
                    <Navigate to="dashboard" replace />
                }
            />

            <Route
                path="dashboard"
                element={
                    <RoleGuard
                        allowedRoles={["PROCUREMENT_HEAD", "PROCUREMENT_STAFF"]}
                    >
                        <Dashboard />

                    </RoleGuard>
                }
            />


            <Route
                path="suppliers"
                element={
                    <RoleGuard
                        allowedRoles={["PROCUREMENT_HEAD", "PROCUREMENT_STAFF"]}
                    >
                        <Suppliers />

                    </RoleGuard>
                }
            />

            <Route
                path="suppliers/:supplierId"
                element={
                    <RoleGuard
                        allowedRoles={["PROCUREMENT_HEAD", "PROCUREMENT_STAFF"]}
                    >
                        <SupplierDetails />

                    </RoleGuard>
                }
            />

        </Routes >
    );

};

export default ProcurementRoutes;

