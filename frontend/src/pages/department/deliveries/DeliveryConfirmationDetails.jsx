import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import DepartmentLayout from "../../../layouts/DepartmentLayout";
import PageHeader from "../../../components/department/PageHeader";

import ConfirmDeliveryModal from "../../../components/department/modals/ConfirmDeliveryModal"

import { getDeliveryConfirmationDetails } from "../../../services/deliveryService";

const DeliveryConfirmationDetails = () => {

    const { id } = useParams();
    const navigate = useNavigate();
    const [delivery, setDelivery] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showConfirmationModal, setShowConfirmationModal] = useState(false);

    const fetchDelivery = async () => {
        try {
            setLoading(true);
            const response = await getDeliveryConfirmationDetails(id);
            setDelivery(response.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDelivery();
    }, [id]);

    if (loading) {
        return (
            <DepartmentLayout>
                <PageHeader
                    title="Delivery Confirmation"
                    subtitle="Review the received delivery before confirming completion."
                />

                <div className="text-center py-5">
                    <div
                        className="spinner-border text-danger"
                        role="status"
                    >
                    </div>
                </div>
            </DepartmentLayout>
        );
    }

    if (!delivery) {
        return (
            <DepartmentLayout>

                <PageHeader
                    title="Delivery Confirmation"
                    subtitle="Review the received delivery before confirming completion."
                />

                <div className="text-center py-5">
                    <p>No delivery found.</p>
                </div>
            </DepartmentLayout>
        );
    }

    return (

        <DepartmentLayout>
            <PageHeader
                title="Delivery Confirmation"
                subtitle="Review the received delivery before confirming completion."
            />

            <div className="card mb-3">
                <div className="card-header fw-bold">
                    Purchase Order Information
                </div>

                <div className="card-body">
                    <div className="row">
                        <div className="col-md-6">
                            <p>
                                <strong>PO Number: </strong>
                                {delivery.po_number}
                            </p>

                            <p>
                                <strong>Department: </strong>
                                {delivery.department}
                            </p>
                        </div>

                        <div className="col-md-6">
                            <p>
                                <strong>Supplier: </strong>
                                {delivery.supplier}
                            </p>

                            <p>
                                <strong>Status: </strong>
                                <span className="badge bg-success">
                                    {delivery.status.replaceAll("_", " ")}
                                </span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card mb-3">

                <div className="card-header fw-bold">

                    Items

                </div>

                <div className="card-body">

                    <table className="table">
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th>Qty</th>
                                <th>Unit</th>
                            </tr>
                        </thead>

                        <tbody>
                            {delivery.items?.length > 0 ? (
                                delivery.items.map((item) => (
                                    <tr key={item.id}>
                                        <td>{item.item_name}</td>
                                        <td>{item.quantity}</td>
                                        <td>{item.unit}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="3" className="text-center">
                                        No items found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="card mb-3">
                <div className="card-header fw-bold">
                    Documents
                </div>

                <div className="card-body">

                    {delivery.documents?.length > 0 ? (
                        delivery.documents.map((doc) => (
                            <div
                                key={doc.id}
                                className="mb-2"
                            >
                                <strong>
                                    {doc.document_type_display}
                                </strong>

                                <br />

                                <a
                                    href={doc.file_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn btn-sm btn-outline-primary"
                                >
                                    View Document
                                </a>
                            </div>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="3" className="text-center">
                                No documents found.
                            </td>
                        </tr>
                    )}
                </div>
            </div>

            <div className="d-flex justify-content-end gap-2">

                <button
                    className="btn btn-secondary"
                    onClick={() => navigate("/department/deliveries")}
                >
                    Back
                </button>

                {delivery.status === "RECEIVED" && (
                    <button
                        className="btn btn-success"
                        onClick={() => setShowConfirmationModal(true)}
                    >
                        Confirm Delivery
                    </button>
                )}

            </div>

            <ConfirmDeliveryModal
                show={showConfirmationModal}
                purchaseOrderId={delivery.id}
                onClose={() => setShowConfirmationModal(false)}
                onSuccess={() => {
                    fetchDelivery();
                    // navigate("/staff/delivery");
                }}
            />
        </DepartmentLayout>
    );
};

export default DeliveryConfirmationDetails;
