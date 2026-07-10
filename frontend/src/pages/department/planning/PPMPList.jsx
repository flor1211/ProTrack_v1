import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import DepartmentLayout from "../../../layouts/DepartmentLayout";
import PageHeader from "../../../components/department/PageHeader";
import CreatePPMPModal from "../../../components/department/modals/CreatePPMPModal";

import { getPPMPs } from "../../../services/planningService";

const PPMPList = () => {

    const navigate = useNavigate();

    const [ppmps, setPPMPs] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showCreateModal, setShowCreateModal] = useState(false);

    useEffect(() => {
        loadPPMPs();
    }, []);

    const loadPPMPs = async () => {

        try {

            const response = await getPPMPs();
            setPPMPs(response.data.data);

        } catch (error) {

            console.error(error);

        } finally {

            setLoading(false);

        }

    };

    const getStatusBadge = (status) => {

        switch (status) {

            case "APPROVED":
                return "success";

            case "SUBMITTED":
                return "primary";

            case "UNDER_REVIEW":
                return "warning";

            case "REJECTED":
                return "danger";

            default:
                return "secondary";

        }

    };

    return (

        <DepartmentLayout>

            <PageHeader
                title="Project Procurement Management Plan"
                subtitle="Manage your department procurement plans."
                buttonText="Create PPMP"
                onButtonClick={() => setShowCreateModal(true)}
            />

            <div className="card shadow-sm border-0">

                <div className="card-body">

                    <div className="table-responsive">

                        <table className="table align-middle">

                            <thead>

                                <tr>

                                    <th>Fiscal Year</th>

                                    <th>Status</th>

                                    <th>Total Budget</th>

                                    <th>Date Created</th>

                                    <th width="150">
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

                                                    <div
                                                        className="spinner-border text-danger"
                                                    />

                                                </td>

                                            </tr>

                                        )

                                        :

                                        ppmps.length === 0 ?

                                            (

                                                <tr>

                                                    <td
                                                        colSpan="5"
                                                        className="text-center py-5"
                                                    >

                                                        No PPMP found.

                                                    </td>

                                                </tr>

                                            )

                                            :

                                            ppmps.map((ppmp) => (

                                                <tr key={ppmp.id}>

                                                    <td>

                                                        FY {ppmp.fiscal_year}

                                                    </td>

                                                    <td>

                                                        <span
                                                            className={`badge bg-${getStatusBadge(ppmp.status)}`}
                                                        >

                                                            {ppmp.status}

                                                        </span>

                                                    </td>

                                                    <td>

                                                        ₱{Number(
                                                            ppmp.total_budget
                                                        ).toLocaleString()}

                                                    </td>

                                                    <td>

                                                        {
                                                            new Date(
                                                                ppmp.created_at
                                                            ).toLocaleDateString()
                                                        }

                                                    </td>

                                                    <td>

                                                        <button
                                                            className="btn btn-sm btn-outline-primary"
                                                            onClick={() =>
                                                                navigate(
                                                                    `/department/ppmps/${ppmp.id}`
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

            <CreatePPMPModal

                show={showCreateModal}

                onClose={() =>
                    setShowCreateModal(false)
                }

                onSuccess={(ppmp) => {

                    setShowCreateModal(false);

                    navigate(
                        `/department/ppmps/${ppmp.id}`
                    );

                }}

            />

        </DepartmentLayout>

    );

}

export default PPMPList;