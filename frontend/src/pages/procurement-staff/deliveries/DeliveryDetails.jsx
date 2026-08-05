import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import ProcurementLayout from "../../../layouts/ProcurementStaffLayout";
import PageHeader from "../../../components/procurement/ProcurementPageHeader";

import ReceiveDeliveryModal from "../../../components/procurement/deliveries/ReceiveDeliveryModal";
import UploadInspectionReportModal from "../../../components/procurement/deliveries/UploadInspectionReportModal";

import { uploadFile } from "../../../services/uploadService";

import { getDeliveryDetails, uploadPurchaseOrderDocument } from "../../../services/deliveryService";

const DeliveryDetails = () => {

    const { id } = useParams();
    const navigate = useNavigate();
    const [delivery, setDelivery] = useState(null);
    const [loading, setLoading] = useState(true);
    const [inspectionLoading, setInspectionLoading] = useState(false);
    const [showInspectionModal, setShowInspectionModal] = useState(false)
    const [showReceiveModal, setShowReceiveModal] = useState(false);

    const fetchDelivery = async () => {
        try {
            setLoading(true);
            const response = await getDeliveryDetails(id);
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

    const hasInspectionReport = delivery?.documents?.some(
        (doc) => doc.document_type === "INSPECTION_REPORT"
    );

    const handleUploadInspectionReport = async ({
        referenceNumber,
        file,
        remarks,
    }) => {

        try {
            setInspectionLoading(true);
            const fileUrl = await uploadFile(
                file,
                "inspection_reports"
            );
            await uploadPurchaseOrderDocument(
                delivery.id,
                {
                    document_type: "INSPECTION_REPORT",
                    reference_number: referenceNumber,
                    file_url: fileUrl,
                    remarks,
                }
            );
            alert("Inspection Report uploaded successfully.");
            setShowInspectionModal(false);
            await fetchDelivery();

        } catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message ||
                "Unable to upload Inspection Report."
            );
        } finally {
            setInspectionLoading(false);
        }

    };

    if (loading) {
        return (
            <ProcurementLayout>
                <PageHeader
                    title="Delivery Details"
                    subtitle="Review supplier delivery before receiving."
                />

                <div className="text-center py-5">
                    <div
                        className="spinner-border text-danger"
                        role="status"
                    >
                    </div>
                </div>
            </ProcurementLayout>
        );
    }

    if (!delivery) {
        return (
            <ProcurementLayout>

                <PageHeader
                    title="Delivery Details"
                    subtitle="Review supplier delivery before receiving."
                />

                <div className="text-center py-5">
                    <p>No delivery found.</p>
                </div>
            </ProcurementLayout>
        );
    }

    return (

        <ProcurementLayout>
            <PageHeader
                title="Delivery Details"
                subtitle="Review supplier delivery before receiving."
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
                    onClick={() => navigate(-1)}
                >
                    Back
                </button>

                {delivery.status === "DELIVERED" && (
                    <>
                        <button
                            className="btn btn-outline-primary"
                            onClick={() => setShowInspectionModal(true)}
                        >
                            {hasInspectionReport
                                ? "Replace Inspection Report"
                                : "Upload Inspection Report"}
                        </button>

                        <button
                            className="btn btn-success"
                            onClick={() => setShowReceiveModal(true)}
                            disabled={!hasInspectionReport}
                        >
                            Receive Delivery
                        </button>
                    </>
                )}

            </div>

            <UploadInspectionReportModal
                show={showInspectionModal}
                onClose={() => setShowInspectionModal(false)}
                purchaseOrder={delivery}
                loading={inspectionLoading}
                onConfirm={handleUploadInspectionReport}
            />

            <ReceiveDeliveryModal
                show={showReceiveModal}
                purchaseOrderId={delivery.id}
                onClose={() => setShowReceiveModal(false)}
                onSuccess={() => {
                    fetchDelivery();
                    // navigate("/staff/delivery");
                }}
            />
        </ProcurementLayout>
    );
};

export default DeliveryDetails;