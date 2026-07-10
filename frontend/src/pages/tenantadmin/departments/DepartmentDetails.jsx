import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import TenantAdminLayout from "../../../layouts/TenantAdminLayout";
import PageHeader from "../../../components/tenantadmin/TenantPageHeader";

import EditDepartmentModal from "../../../components/tenantadmin/modals/EditDepartmentModal";
// import DeactivateDepartmentModal from "../../../components/tenantadmin/modals/DeactivateDepartmentModal";

import {
    getDepartmentDetails
} from "../../../services/planningService";

const DepartmentDetails = () => {

    const { id } = useParams();

    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);

    const [department, setDepartment] = useState(null);

    const [showEditModal, setShowEditModal] = useState(false);

    const [showDeactivateModal, setShowDeactivateModal] = useState(false);

    useEffect(() => {

        loadDepartment();

    }, []);

    const loadDepartment = async () => {

        try {

            const response = await getDepartmentDetails(id);

            setDepartment(response.data.data);

        } catch (err) {

            console.error(err);

        } finally {

            setLoading(false);

        }

    };

    if (loading) {

        return (

            <TenantAdminLayout>

                <PageHeader
                    title="Department Details"
                    subtitle="Loading..."
                />

            </TenantAdminLayout>

        );

    }

    return (

        <TenantAdminLayout>

            <PageHeader
                title={department.name}
                subtitle="Department Information"

                actionButton={

                    department.is_active && (

                        <button
                            className="btn btn-danger"
                            onClick={() =>
                                setShowEditModal(true)
                            }
                        >

                            Edit Department

                        </button>

                    )

                }

            />

            {/* Department Information */}

            <div className="card border-0 shadow-sm mb-4">

                <div className="card-header bg-white">

                    <h5 className="mb-0">

                        Department Information

                    </h5>

                </div>

                <div className="card-body">

                    <div className="row">

                        <div className="col-md-6 mb-3">

                            <small className="text-muted">

                                Department Name

                            </small>

                            <h5>

                                {department.name}

                            </h5>

                        </div>

                        <div className="col-md-6 mb-3">

                            <small className="text-muted">

                                Status

                            </small>

                            <br />

                            <span
                                className={
                                    department.is_active
                                        ? "badge bg-success"
                                        : "badge bg-secondary"
                                }
                            >

                                {

                                    department.is_active

                                        ? "Active"

                                        : "Inactive"

                                }

                            </span>

                        </div>

                        <div className="col-md-12 mb-3">

                            <small className="text-muted">

                                Description

                            </small>

                            <p className="mb-0">

                                {

                                    department.description ||

                                    "No description provided."

                                }

                            </p>

                        </div>

                        <div className="col-md-6">

                            <small className="text-muted">

                                Created

                            </small>

                            <h6>

                                {

                                    new Date(
                                        department.created_at
                                    ).toLocaleDateString(
                                        "en-PH",
                                        {
                                            year: "numeric",
                                            month: "long",
                                            day: "numeric"
                                        }
                                    )

                                }

                            </h6>

                        </div>

                    </div>

                </div>

            </div>

            {/* Department Head */}

            <div className="card border-0 shadow-sm mb-4">

                <div className="card-header bg-white">

                    <h5 className="mb-0">

                        Department Head

                    </h5>

                </div>

                <div className="card-body">

                    {

                        department.department_head ?

                            <>

                                <h5>

                                    {department.department_head.name}

                                </h5>

                                <p className="mb-0 text-muted">

                                    {department.department_head.email}

                                </p>

                            </>

                            :

                            <p className="text-muted mb-0">

                                No Department Head assigned.

                            </p>

                    }

                </div>

            </div>

            {/* Summary */}

            <div className="row mb-4">

                <div className="col-md-3">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body text-center">

                            <h3>

                                {department.total_users}

                            </h3>

                            <small>

                                Users

                            </small>

                        </div>

                    </div>

                </div>

                <div className="col-md-3">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body text-center">

                            <h3 className="text-primary">

                                ₱

                                {

                                    Number(
                                        department.active_budget
                                    ).toLocaleString()

                                }

                            </h3>

                            <small>

                                Allocated Budget

                            </small>

                        </div>

                    </div>

                </div>

                <div className="col-md-3">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body text-center">

                            <h3 className="text-success">

                                ₱

                                {

                                    Number(
                                        department.remaining_budget
                                    ).toLocaleString()

                                }

                            </h3>

                            <small>

                                Remaining Budget

                            </small>

                        </div>

                    </div>

                </div>

                <div className="col-md-3">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body text-center">

                            <h3>

                                {department.total_purchase_requests}

                            </h3>

                            <small>

                                Purchase Requests

                            </small>

                        </div>

                    </div>

                </div>

            </div>

            {/* Procurement Activity */}

            <div className="card border-0 shadow-sm">

                <div className="card-header bg-white">

                    <h5 className="mb-0">

                        Procurement Activity

                    </h5>

                </div>

                <div className="card-body">

                    <div className="row">

                        <div className="col-md-6 text-center">

                            <h2>

                                {department.total_ppmps}

                            </h2>

                            <small>

                                PPMPs

                            </small>

                        </div>

                        <div className="col-md-6 text-center">

                            <h2>

                                {department.total_purchase_requests}

                            </h2>

                            <small>

                                Purchase Requests

                            </small>

                        </div>

                    </div>

                </div>

            </div>

            {

                department.is_active &&

                <div className="text-end mt-4">

                    <button
                        className="btn btn-outline-danger"
                        onClick={() =>
                            setShowDeactivateModal(true)
                        }
                    >

                        Deactivate Department

                    </button>

                </div>

            }

            <EditDepartmentModal

                show={showEditModal}

                department={department}

                onClose={() =>
                    setShowEditModal(false)
                }

                onSuccess={() => {

                    setShowEditModal(false);

                    loadDepartment();

                }}

            />
            {/* 
            <DeactivateDepartmentModal

                show={showDeactivateModal}

                department={department}

                onClose={() =>
                    setShowDeactivateModal(false)
                }

                onSuccess={() => {

                    navigate(
                        "/tenant-admin/planning/departments"
                    );

                }}

            /> */}

        </TenantAdminLayout>

    );

};

export default DepartmentDetails;