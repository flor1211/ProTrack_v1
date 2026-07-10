import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import ProcurementPageHeader from "../../../components/procurement/ProcurementPageHeader";

import {
    getFiscalYearDetails
} from "../../../services/planningService";

const FiscalYearDetails = () => {

    const { id } = useParams();

    const [loading, setLoading] = useState(true);

    const [fiscalYear, setFiscalYear] = useState(null);

    useEffect(() => {
        loadFiscalYear();
    }, []);

    const loadFiscalYear = async () => {

        try {

            const response = await getFiscalYearDetails(id);

            setFiscalYear(response.data.data);

        } catch (err) {

            console.error(err);

        } finally {

            setLoading(false);

        }

    };

    if (loading) {

        return (

            <ProcurementHeadLayout>

                <ProcurementPageHeader
                    title="Fiscal Year Details"
                    subtitle="Loading..."
                />

            </ProcurementHeadLayout>

        );

    }

    return (

        <ProcurementHeadLayout>

            <ProcurementPageHeader
                title={`Fiscal Year ${fiscalYear.year}`}
                subtitle="Monitor procurement planning information."
            />

            {/* Fiscal Year Information */}

            <div className="card border-0 shadow-sm mb-4">

                <div className="card-header bg-white">

                    <h5 className="mb-0">

                        Fiscal Year Information

                    </h5>

                </div>

                <div className="card-body">

                    <div className="row">

                        <div className="col-md-3">

                            <small className="text-muted">

                                Fiscal Year

                            </small>

                            <h5>

                                {fiscalYear.year}

                            </h5>

                        </div>

                        <div className="col-md-3">

                            <small className="text-muted">

                                Start Date

                            </small>

                            <h5>

                                {new Date(
                                    fiscalYear.start_date
                                ).toLocaleDateString()}

                            </h5>

                        </div>

                        <div className="col-md-3">

                            <small className="text-muted">

                                End Date

                            </small>

                            <h5>

                                {new Date(
                                    fiscalYear.end_date
                                ).toLocaleDateString()}

                            </h5>

                        </div>

                        <div className="col-md-3">

                            <small className="text-muted">

                                Status

                            </small>

                            <br />

                            {

                                fiscalYear.is_closed ?

                                    <span className="badge bg-secondary">

                                        Closed

                                    </span>

                                    :

                                    fiscalYear.is_active ?

                                        <span className="badge bg-success">

                                            Active

                                        </span>

                                        :

                                        <span className="badge bg-warning text-dark">

                                            Inactive

                                        </span>

                            }

                        </div>

                    </div>

                </div>

            </div>

            {/* Summary */}

            <div className="row mb-4">

                <div className="col-md-3">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body text-center">

                            <h3>

                                {fiscalYear.total_departments}

                            </h3>

                            <small>

                                Departments

                            </small>

                        </div>

                    </div>

                </div>

                <div className="col-md-3">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body text-center">

                            <h3 className="text-primary">

                                ₱{Number(
                                    fiscalYear.total_allocated_budget
                                ).toLocaleString()}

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

                            <h3 className="text-warning">

                                ₱{Number(
                                    fiscalYear.total_committed_budget
                                ).toLocaleString()}

                            </h3>

                            <small>

                                Committed Budget

                            </small>

                        </div>

                    </div>

                </div>

                <div className="col-md-3">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body text-center">

                            <h3 className="text-success">

                                ₱{Number(
                                    fiscalYear.total_remaining_budget
                                ).toLocaleString()}

                            </h3>

                            <small>

                                Remaining Budget

                            </small>

                        </div>

                    </div>

                </div>

            </div>

            {/* Department Budgets */}

            <div className="card border-0 shadow-sm">

                <div className="card-header bg-white">

                    <h5 className="mb-0">

                        Department Budget Allocation

                    </h5>

                </div>

                <div className="card-body">

                    <div className="table-responsive">

                        <table className="table align-middle">

                            <thead>

                                <tr>

                                    <th>Department</th>

                                    <th>Allocated</th>

                                    <th>Committed</th>

                                    <th>Remaining</th>

                                    <th>Status</th>

                                </tr>

                            </thead>

                            <tbody>

                                {

                                    fiscalYear.department_budgets.map((budget) => (

                                        <tr key={budget.id}>

                                            <td>

                                                {budget.department}

                                            </td>

                                            <td>

                                                ₱{Number(
                                                    budget.allocated_budget
                                                ).toLocaleString()}

                                            </td>

                                            <td>

                                                ₱{Number(
                                                    budget.committed_budget
                                                ).toLocaleString()}

                                            </td>

                                            <td>

                                                ₱{Number(
                                                    budget.remaining_budget
                                                ).toLocaleString()}

                                            </td>

                                            <td>

                                                <span className="badge bg-success">

                                                    {budget.status}

                                                </span>

                                            </td>

                                        </tr>

                                    ))

                                }

                            </tbody>

                        </table>

                    </div>

                </div>

            </div>

        </ProcurementHeadLayout>

    );

};

export default FiscalYearDetails;