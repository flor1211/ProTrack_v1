import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import DepartmentLayout from "../../../layouts/DepartmentLayout";
import PageHeader from "../../../components/department/PageHeader";

import PPMPItemModal from "../../../components/department/modals/PPMPItemModal";
import SubmitPPMPModal from "../../../components/department/modals/SubmitPPMPModal";

import {
    getPPMPDetails,
    deletePPMPItem
} from "../../../services/planningService";

const PPMPDetails = () => {

    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [ppmp, setPPMP] = useState(null);

    const [showItemModal, setShowItemModal] = useState(false);
    const [showSubmitModal, setShowSubmitModal] = useState(false);

    const [selectedItem, setSelectedItem] = useState(null);

    useEffect(() => {
        loadPPMP();
    }, []);

    const loadPPMP = async () => {

        try {

            const response = await getPPMPDetails(id);

            setPPMP(response.data.data);

        } catch (err) {

            console.error(err);

        } finally {

            setLoading(false);

        }

    };

    const handleEdit = (item) => {

        setSelectedItem(item);

        setShowItemModal(true);

    };

    const handleAdd = () => {

        setSelectedItem(null);

        setShowItemModal(true);

    };

    const handleDelete = async (itemId) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this item?"
        );

        if (!confirmed) return;

        try {

            await deletePPMPItem(itemId);

            // Reload PPMP details
            loadPPMP();

        } catch (err) {

            console.error(err);

            alert(
                err.response?.data?.message ??
                "Unable to delete item."
            );

        }

    };

    if (loading) {

        return (

            <DepartmentLayout>

                <div className="p-5 text-center">

                    <div
                        className="spinner-border text-danger"
                    />

                </div>

            </DepartmentLayout>

        );

    }

    return (

        <DepartmentLayout>

            <PageHeader
                title="PPMP Details"
                subtitle={`Fiscal Year ${ppmp.fiscal_year}`}
            />

            {/* Information */}

            <div className="card shadow-sm border-0 mb-4">

                <div className="card-header bg-white">

                    <h5 className="mb-0">

                        General Information

                    </h5>

                </div>

                <div className="card-body">

                    <div className="row">

                        <div className="col-md-3">

                            <small className="text-muted">

                                Fiscal Year

                            </small>

                            <h6>

                                FY {ppmp.fiscal_year}

                            </h6>

                        </div>

                        <div className="col-md-3">

                            <small className="text-muted">

                                Department

                            </small>

                            <h6>

                                {ppmp.department_name}

                            </h6>

                        </div>

                        <div className="col-md-3">

                            <small className="text-muted">

                                Status

                            </small>

                            <br />

                            <span className="badge bg-secondary">

                                {ppmp.status}

                            </span>

                        </div>

                        <div className="col-md-3">

                            <small className="text-muted">

                                Department Budget

                            </small>

                            <h5>

                                ₱{Number(ppmp.department_budget).toLocaleString()}

                            </h5>

                        </div>

                        <div className="col-md-3">

                            <small className="text-muted">

                                Total Amount

                            </small>

                            <h5 className="text-danger">

                                ₱{Number(ppmp.total_budget).toLocaleString()}

                            </h5>

                        </div>

                        <div className="col-md-3">

                            <small className="text-muted">

                                Remaining Budget

                            </small>

                            <h5 className="text-primary">

                                ₱{Number(ppmp.department_budget - ppmp.total_budget).toLocaleString()}

                            </h5>

                        </div>

                    </div>

                </div>

            </div>

            {/* Items */}

            <div className="card shadow-sm border-0">

                <div className="card-header bg-white d-flex justify-content-between align-items-center">

                    <h5 className="mb-0">

                        PPMP Items

                    </h5>

                    {

                        ppmp.status === "DRAFT" && (

                            <button
                                className="btn btn-danger"
                                onClick={handleAdd}
                            >

                                + Add Item

                            </button>

                        )

                    }

                </div>

                <div className="card-body">

                    <div className="table-responsive">

                        <table className="table table-hover">

                            <thead>

                                <tr>

                                    <th>Item</th>

                                    <th>Description</th>

                                    <th>Qty</th>

                                    <th>Unit</th>

                                    <th>Unit Cost</th>

                                    <th>Total</th>

                                    {

                                        ppmp.status === "DRAFT" && (

                                            <th width="170">

                                                Action

                                            </th>

                                        )

                                    }

                                </tr>

                            </thead>

                            <tbody>

                                {

                                    ppmp.items.length === 0 ?

                                        (

                                            <tr>

                                                <td
                                                    colSpan="7"
                                                    className="text-center py-5"
                                                >

                                                    No items added.

                                                </td>

                                            </tr>

                                        )

                                        :

                                        ppmp.items.map(item => (

                                            <tr key={item.id}>

                                                <td>

                                                    {item.item_name}

                                                </td>

                                                <td>

                                                    {item.description}

                                                </td>

                                                <td>

                                                    {item.quantity}

                                                </td>

                                                <td>

                                                    {item.unit}

                                                </td>

                                                <td>

                                                    ₱{Number(item.estimated_cost).toLocaleString()}

                                                </td>

                                                <td>

                                                    ₱{Number(item.line_total).toLocaleString()}

                                                </td>

                                                {

                                                    ppmp.status === "DRAFT" && (

                                                        <td>

                                                            <button
                                                                className="btn btn-outline-primary btn-sm me-2"
                                                                onClick={() => handleEdit(item)}
                                                            >

                                                                Edit

                                                            </button>

                                                            <button
                                                                className="btn btn-outline-danger btn-sm"
                                                                onClick={() => handleDelete(item.id)}
                                                            >

                                                                Delete

                                                            </button>

                                                        </td>

                                                    )

                                                }

                                            </tr>

                                        ))

                                }

                            </tbody>

                        </table>

                    </div>

                </div>

            </div>

            {/* Bottom Buttons */}

            <div className="mt-4 d-flex justify-content-between">

                <button
                    className="btn btn-light"
                    onClick={() => navigate(-1)}
                >

                    Back

                </button>

                {

                    ppmp.status === "DRAFT" && (

                        <button
                            className="btn btn-success"
                            onClick={() => setShowSubmitModal(true)}
                        >

                            Submit PPMP

                        </button>

                    )

                }

            </div>

            <PPMPItemModal
                show={showItemModal}
                ppmpId={ppmp.id}
                item={selectedItem}
                onClose={() => setShowItemModal(false)}
                onSuccess={loadPPMP}
            />

            <SubmitPPMPModal
                show={showSubmitModal}
                ppmpId={ppmp.id}
                onClose={() => setShowSubmitModal(false)}
                onSuccess={loadPPMP}
            />

        </DepartmentLayout>

    );

}

export default PPMPDetails;