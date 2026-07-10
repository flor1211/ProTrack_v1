import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import TenantAdminLayout from "../../../layouts/TenantAdminLayout";
import PageHeader from "../../../components/tenantadmin/TenantPageHeader";

import EditBudgetModal from "../../../components/tenantadmin/modals/EditBudgetModal";
import CloseDepartmentBudgetModal from "../../../components/tenantadmin/modals/CloseDepartmentBudgetModal";

import { getDepartmentBudgetDetails } from "../../../services/planningService";

const DepartmentBudgetDetails = () => {

    const { id } = useParams();

    const [budget, setBudget] = useState(null);
    const [loading, setLoading] = useState(true);

    const [showEditModal, setShowEditModal] = useState(false);
    const [showCloseModal, setShowCloseModal] = useState(false);

    useEffect(() => {
        fetchDepartmentBudget();
    }, []);

    const fetchDepartmentBudget = async () => {
        try {

            setLoading(true);

            const response = await getDepartmentBudgetDetails(id);

            setBudget(response.data.data);

        } catch (error) {

            console.error(error);

        } finally {

            setLoading(false);

        }
    };

    const formatCurrency = (value) => {
        return Number(value).toLocaleString("en-PH", {
            style: "currency",
            currency: "PHP",
        });
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case "APPROVED":
                return "bg-success";
            case "CLOSED":
                return "bg-secondary";
            default:
                return "bg-warning text-dark";
        }
    };

    if (loading) {
        return (
            <TenantAdminLayout>
                <PageHeader
                    title="Department Budget Details"
                    subtitle="View department budget information."
                />

                <div className="text-center py-5">
                    Loading...
                </div>
            </TenantAdminLayout>
        );
    }

    if (!budget) {
        return (
            <TenantAdminLayout>
                <PageHeader
                    title="Department Budget Details"
                    subtitle="View department budget information."
                />

                <div className="alert alert-danger">
                    Department Budget not found.
                </div>
            </TenantAdminLayout>
        );
    }

    return (
        <TenantAdminLayout>

            <PageHeader
                title="Department Budget Details"
                subtitle="View department budget information."
                actionButton={
                    <>
                        <button
                            className="btn btn-warning me-2"
                            onClick={() => setShowEditModal(true)}
                        >
                            Edit Budget
                        </button>

                        <button
                            className="btn btn-danger"
                            onClick={() => setShowCloseModal(true)}
                        >
                            Close Budget
                        </button>
                    </>
                }
            />

            <div className="mb-4">

                <Link
                    to="/tenant/budgets"
                    className="btn btn-outline-secondary"
                >
                    ← Back to Department Budgets
                </Link>

            </div>

            {/* Department Information */}

            <div className="card shadow-sm mb-4">

                <div className="card-header">
                    <h5 className="mb-0">
                        Department Information
                    </h5>
                </div>

                <div className="card-body">

                    <div className="row mb-3">

                        <div className="col-md-3 fw-semibold">
                            Department
                        </div>

                        <div className="col-md-9">
                            {budget.department_name}
                        </div>

                    </div>

                    <div className="row mb-3">

                        <div className="col-md-3 fw-semibold">
                            Fiscal Year
                        </div>

                        <div className="col-md-9">
                            {budget.fiscal_year.year}
                        </div>

                    </div>

                    <div className="row mb-3">

                        <div className="col-md-3 fw-semibold">
                            Status
                        </div>

                        <div className="col-md-9">

                            <span
                                className={`badge ${getStatusBadge(
                                    budget.status
                                )}`}
                            >
                                {budget.status}
                            </span>

                        </div>

                    </div>

                    <div className="row">

                        <div className="col-md-3 fw-semibold">
                            Created At
                        </div>

                        <div className="col-md-9">
                            {formatDate(budget.created_at)}
                        </div>

                    </div>

                </div>

            </div>

            {/* Budget Overview */}

            <div className="card shadow-sm">

                <div className="card-header">
                    <h5 className="mb-0">
                        Budget Overview
                    </h5>
                </div>

                <div className="card-body">

                    <div className="row">

                        <div className="col-md-6 col-lg-3 mb-3">

                            <div className="card border-success h-100">

                                <div className="card-body">

                                    <small className="text-muted">
                                        Allocated Budget
                                    </small>

                                    <h4 className="mt-2 text-success">
                                        {formatCurrency(
                                            budget.allocated_budget
                                        )}
                                    </h4>

                                </div>

                            </div>

                        </div>

                        <div className="col-md-6 col-lg-3 mb-3">

                            <div className="card border-primary h-100">

                                <div className="card-body">

                                    <small className="text-muted">
                                        Remaining Budget
                                    </small>

                                    <h4 className="mt-2 text-primary">
                                        {formatCurrency(
                                            budget.remaining_budget
                                        )}
                                    </h4>

                                </div>

                            </div>

                        </div>

                        <div className="col-md-6 col-lg-3 mb-3">

                            <div className="card border-warning h-100">

                                <div className="card-body">

                                    <small className="text-muted">
                                        Committed Budget
                                    </small>

                                    <h4 className="mt-2 text-warning">
                                        {formatCurrency(
                                            budget.committed_budget
                                        )}
                                    </h4>

                                </div>

                            </div>

                        </div>

                        <div className="col-md-6 col-lg-3 mb-3">

                            <div className="card border-info h-100">

                                <div className="card-body">

                                    <small className="text-muted">
                                        Utilized Budget
                                    </small>

                                    <h4 className="mt-2 text-info">
                                        {formatCurrency(
                                            budget.utilized_budget
                                        )}
                                    </h4>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>

            </div>

            <EditBudgetModal
                show={showEditModal}
                handleClose={() => setShowEditModal(false)}
                budget={budget}
                refreshData={fetchDepartmentBudget}
            />

            <CloseDepartmentBudgetModal
                show={showCloseModal}
                handleClose={() => setShowCloseModal(false)}
                budget={budget}
                refreshData={fetchDepartmentBudget}
            />

        </TenantAdminLayout>
    );
};

export default DepartmentBudgetDetails;