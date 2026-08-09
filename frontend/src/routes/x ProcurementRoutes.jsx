import { Navigate } from 'react-router-dom';
import { Routes, Route } from 'react-router-dom';

import RoleGuard from '../components/auth/RoleGuard';

import Dashboard from '../pages/procurement/Dashboard';
import SubmittedPPMPList from '../pages/procurement-staff/planning/SubmittedPPMPList';
import PPMPReview from '../pages/procurement-staff/planning/PPMPReview';

import ApprovalPPMPList from '../pages/procurement-head/planning/ReviewedPPMPList';
import PPMPAprovalDetails from '../pages/procurement-head/planning/PPMPApprovalDetails';

import Suppliers from '../pages/procurement-head/supplier/Suppliers';
import SupplierDetails from '../pages/procurement-head/supplier/SupplierDetails';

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
                path="ppmps"
                element={
                    <RoleGuard
                        allowedRoles={["PROCUREMENT_STAFF"]}
                    >
                        <SubmittedPPMPList />

                    </RoleGuard>
                }
            />

            <Route
                path="ppmps/:id"
                element={
                    <RoleGuard
                        allowedRoles={["PROCUREMENT_STAFF"]}
                    >
                        <PPMPReview />

                    </RoleGuard>
                }
            />

            <Route
                path="ppmps"
                element={
                    <RoleGuard
                        allowedRoles={["PROCUREMENT_HEAD"]}
                    >
                        <ApprovalPPMPList />

                    </RoleGuard>
                }
            />

            <Route
                path="ppmps/:id"
                element={
                    <RoleGuard
                        allowedRoles={["PROCUREMENT_HEAD"]}
                    >
                        <PPMPAprovalDetails />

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

