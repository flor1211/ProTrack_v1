import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import TenantAdminLayout from '../../../layouts/TenantAdminLayout';
import PageHeader from '../../../components/tenantadmin/TenantPageHeader';

import CreateFiscalYearModal from "../../../components/tenantadmin/modals/CreateFiscalYearModal";

import {
    getFiscalYears
} from "../../../services/planningService";

const FiscalYearList = () => {

    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [fiscalYears, setFiscalYears] = useState([]);
    const [showCreateModal, setShowCreateModal] = useState(false);

    useEffect(() => {
        loadFiscalYears();
    }, []);

    const loadFiscalYears = async () => {

        try {

            const response = await getFiscalYears();

            setFiscalYears(response.data.data);

        } catch (err) {

            console.error(err);

        } finally {

            setLoading(false);

        }

    };

    const activeFY =
        fiscalYears.find(
            fy => fy.is_active
        );

    const closedFY =
        fiscalYears.filter(
            fy => fy.is_closed
        ).length;

    return (

        <TenantAdminLayout>

            <PageHeader
                title="Fiscal Years"
                subtitle="Manage procurement planning periods."

                actionButton={
                    <button
                        className="btn btn-danger"
                        onClick={() =>
                            setShowCreateModal(true)
                        }
                    >
                        + Create Fiscal Year
                    </button>
                }
            />

            <div className="row mb-4">

                <div className="col-md-4">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body text-center">

                            <h2>

                                {fiscalYears.length}

                            </h2>

                            <small className="text-muted">

                                Total Fiscal Years

                            </small>

                        </div>

                    </div>

                </div>

                <div className="col-md-4">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body text-center">

                            <h2 className="text-success">

                                {activeFY?.year ?? "-"}

                            </h2>

                            <small className="text-muted">

                                Active Fiscal Year

                            </small>

                        </div>

                    </div>

                </div>

                <div className="col-md-4">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body text-center">

                            <h2>

                                {closedFY}

                            </h2>

                            <small className="text-muted">

                                Closed Fiscal Years

                            </small>

                        </div>

                    </div>

                </div>

            </div>

            <div className="card border-0 shadow-sm">

                <div className="card-header bg-white">

                    <h5 className="mb-0">

                        Fiscal Years

                    </h5>

                </div>

                <div className="card-body">

                    <div className="table-responsive">

                        <table className="table align-middle">

                            <thead>

                                <tr>

                                    <th>Fiscal Year</th>

                                    <th>Start Date</th>

                                    <th>End Date</th>

                                    <th>Status</th>

                                    <th width="120">
                                        Action
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {

                                    loading ?

                                        (

                                            <tr>

                                                <td
                                                    colSpan="5"
                                                    className="text-center py-5"
                                                >

                                                    Loading...

                                                </td>

                                            </tr>

                                        )

                                        :

                                        fiscalYears.length === 0 ?

                                            (
                                                <tr>
                                                    <td
                                                        colSpan="5"
                                                        className="text-center py-5"
                                                    >
                                                        No Fiscal Years found.

                                                    </td>
                                                </tr>
                                            )

                                            :

                                            fiscalYears.map((fy) => (

                                                <tr
                                                    key={fy.id}
                                                >

                                                    <td>

                                                        FY {fy.year}

                                                    </td>

                                                    <td>

                                                        {
                                                            new Date(fy.start_date).toLocaleDateString(
                                                                "en-PH",
                                                                {
                                                                    year: "numeric",
                                                                    month: "short",
                                                                    day: "numeric"
                                                                }
                                                            )
                                                        }

                                                    </td>

                                                    <td>

                                                        {
                                                            new Date(fy.end_date).toLocaleDateString(
                                                                "en-PH",
                                                                {
                                                                    year: "numeric",
                                                                    month: "short",
                                                                    day: "numeric"
                                                                }
                                                            )
                                                        }

                                                    </td>

                                                    <td>

                                                        {

                                                            fy.is_closed ?

                                                                <span className="badge bg-secondary">

                                                                    Closed

                                                                </span>

                                                                :

                                                                fy.is_active ?

                                                                    <span className="badge bg-success">

                                                                        Active

                                                                    </span>

                                                                    :

                                                                    <span className="badge bg-warning text-dark">

                                                                        Inactive

                                                                    </span>

                                                        }

                                                    </td>

                                                    <td>

                                                        <button
                                                            className="btn btn-sm btn-outline-danger"
                                                            onClick={() =>
                                                                navigate(
                                                                    `/tenant/fy/${fy.id}`
                                                                )
                                                            }
                                                        >

                                                            View

                                                        </button>

                                                    </td>

                                                </tr>

                                            ))

                                }

                            </tbody>

                        </table>

                    </div>

                </div>

            </div>

            <CreateFiscalYearModal

                show={showCreateModal}

                onClose={() =>
                    setShowCreateModal(false)
                }

                onSuccess={() => {

                    setShowCreateModal(false);

                    loadFiscalYears();

                }}

            />

        </TenantAdminLayout>

    );

};

export default FiscalYearList;