import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import TenantAdminLayout from "../../../layouts/TenantAdminLayout";
import PageHeader from "../../../components/tenantadmin/TenantPageHeader";

import AllocateBudgetModal from "../../../components/tenantadmin/modals/AllocateBudgetModal";

import { getDepartmentBudgets } from "../../../services/planningService";

const DepartmentBudgetList = () => {
    const [budgets, setBudgets] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showAllocateModal, setShowAllocateModal] = useState(false);

    useEffect(() => {
        fetchDepartmentBudgets();
    }, []);

    const fetchDepartmentBudgets = async () => {
        try {
            setLoading(true);

            const response = await getDepartmentBudgets();
            console.log(response.data.data);
            setBudgets(response.data.data);

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const totalBudgets = budgets.length;

    const totalAllocated = budgets.reduce(
        (sum, item) => sum + Number(item.allocated_budget),
        0
    );

    const totalCommitted = budgets.reduce(
        (sum, item) => sum + Number(item.committed_budget),
        0
    );

    const totalRemaining = budgets.reduce(
        (sum, item) => sum + Number(item.remaining_budget),
        0
    );

    const formatCurrency = (value) => {
        return Number(value).toLocaleString("en-PH", {
            style: "currency",
            currency: "PHP",
        });
    };

    return (
        <TenantAdminLayout>

            <PageHeader
                title="Department Budgets"
                subtitle="Allocate and monitor departmental budgets."
                actionButton={
                    <button
                        className="btn btn-primary"
                        onClick={() => setShowAllocateModal(true)}
                    >
                        + Allocate Budget
                    </button>
                }
            />

            {/* Summary Cards */}

            <div className="row mb-4">

                <div className="col-md-3">
                    <div className="card shadow-sm">
                        <div className="card-body">
                            <h6>Total Budgets</h6>
                            <h3>{totalBudgets}</h3>
                        </div>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="card shadow-sm">
                        <div className="card-body">
                            <h6>Allocated Budget</h6>
                            <h5>{formatCurrency(totalAllocated)}</h5>
                        </div>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="card shadow-sm">
                        <div className="card-body">
                            <h6>Committed Budget</h6>
                            <h5>{formatCurrency(totalCommitted)}</h5>
                        </div>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="card shadow-sm">
                        <div className="card-body">
                            <h6>Remaining Budget</h6>
                            <h5>{formatCurrency(totalRemaining)}</h5>
                        </div>
                    </div>
                </div>

            </div>

            {/* Table */}

            <div className="card shadow-sm">

                <div className="card-body">

                    {loading ? (

                        <div className="text-center py-5">
                            Loading...
                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table className="table table-hover align-middle">

                                <thead>

                                    <tr>
                                        <th>Department</th>
                                        <th>Fiscal Year</th>
                                        <th>Allocated</th>
                                        <th>Remaining</th>
                                        <th>Status</th>
                                        <th width="120">Action</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {budgets.length === 0 ? (

                                        <tr>
                                            <td
                                                colSpan="6"
                                                className="text-center py-4"
                                            >
                                                No department budgets found.
                                            </td>
                                        </tr>

                                    ) : (

                                        budgets.map((budget) => (

                                            <tr key={budget.id}>

                                                <td>{budget.department_name}</td>

                                                <td>{budget.fiscal_year.year}</td>

                                                <td>
                                                    {formatCurrency(
                                                        budget.allocated_budget
                                                    )}
                                                </td>

                                                <td>
                                                    {formatCurrency(
                                                        budget.remaining_budget
                                                    )}
                                                </td>

                                                <td>

                                                    <span
                                                        className={`badge ${budget.status === "APPROVED"
                                                            ? "bg-success"
                                                            : budget.status === "CLOSED"
                                                                ? "bg-secondary"
                                                                : "bg-warning text-dark"
                                                            }`}
                                                    >
                                                        {budget.status}
                                                    </span>

                                                </td>

                                                <td>

                                                    <Link
                                                        to={`/tenant/budgets/${budget.id}`}
                                                        className="btn btn-sm btn-outline-primary"
                                                    >
                                                        View
                                                    </Link>

                                                </td>

                                            </tr>

                                        ))

                                    )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </div>

            <AllocateBudgetModal
                show={showAllocateModal}
                handleClose={() => setShowAllocateModal(false)}
                refreshData={fetchDepartmentBudgets}
            />

        </TenantAdminLayout>
    );
};

export default DepartmentBudgetList;