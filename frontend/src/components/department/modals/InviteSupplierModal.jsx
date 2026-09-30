import { useEffect, useState } from "react";

import {
    getVerifiedSuppliers,
    inviteSuppliers
} from "../../../services/rfqService";

import { useAlert } from "../../../contexts/useAlert";

const InviteSuppliersModal = ({
    show,
    onClose,
    rfqId,
    onSuccess,
    procurementMethod
}) => {

    const { showAlert } = useAlert();

    const [suppliers, setSuppliers] = useState([]);
    const [selectedSuppliers, setSelectedSuppliers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const isDirectContracting =
        String(procurementMethod || "")
            .trim()
            .toUpperCase()
            .replace(/[-\s]+/g, "_") === "DIRECT_CONTRACTING";

    useEffect(() => {
        if (show) {
            setSelectedSuppliers([]);
            fetchSuppliers();
        }
    }, [show, rfqId]);

    const fetchSuppliers = async () => {

        try {

            setLoading(true);

            const response =
                await getVerifiedSuppliers(rfqId);

            setSuppliers(response.data.data);

        } catch (error) {

            console.error(error);

            showAlert({
                type: "failed",
                title: "An error occured",
                message: "Failed to load suppliers. Please try again."
            });

        } finally {

            setLoading(false);

        }

    };

    const toggleSupplier = (supplierId) => {

        if (selectedSuppliers.includes(supplierId)) {

            setSelectedSuppliers([]);

            return;
        }

        if (isDirectContracting) {

            setSelectedSuppliers([supplierId]);

            return;
        }

        setSelectedSuppliers([
            ...selectedSuppliers,
            supplierId
        ]);

    };

    const handleInvite = async () => {

        if (selectedSuppliers.length === 0) {

            alert(
                isDirectContracting
                    ? "Please select one supplier."
                    : "Please select at least one supplier."
            );

            return;

        }

        if (
            isDirectContracting &&
            selectedSuppliers.length !== 1
        ) {

            alert("Please select exactly one supplier.");

            return;

        }

        try {

            setSaving(true);

            await inviteSuppliers(
                rfqId,
                selectedSuppliers
            );

            showAlert({
                type: "success",
                title: "Success",
                message: isDirectContracting
                    ? "Supplier selected successfully."
                    : "Supplier/s invited successfully."
            });

            onSuccess();
            onClose();

        } catch (error) {

            console.error(error);

            showAlert({
                type: "failed",
                title: "An error occured",
                message: "Failed to invite suppliers. Please try again."
            });

        } finally {

            setSaving(false);

        }

    };

    if (!show) return null;

    return (

        <div className="modal fade show d-block">

            <div className="modal-dialog modal-lg">

                <div className="modal-content">

                    <div className="modal-header">

                        <h5 className="modal-title">
                            {isDirectContracting
                                ? "Select Supplier"
                                : "Invite Suppliers"}
                        </h5>

                        <button
                            className="btn-close"
                            onClick={onClose}
                        />

                    </div>

                    <div className="modal-body">

                        {loading ? (

                            <div className="text-center py-4">

                                <div className="spinner-border text-danger"></div>

                            </div>

                        ) : suppliers.length === 0 ? (

                            <div className="text-center py-4">

                                <p className="text-muted mb-0">
                                    No verified suppliers available.
                                </p>

                            </div>

                        ) : (

                            <table className="table table-hover">

                                <thead>

                                    <tr>

                                        <th></th>

                                        <th>Company</th>

                                        <th>Contact</th>

                                        <th>Email</th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {suppliers.map((supplier) => (

                                        <tr key={supplier.id}>

                                            <td>

                                                <input
                                                    type={
                                                        isDirectContracting
                                                            ? "radio"
                                                            : "checkbox"
                                                    }
                                                    name={
                                                        isDirectContracting
                                                            ? "direct-contracting-supplier"
                                                            : undefined
                                                    }
                                                    checked={
                                                        selectedSuppliers.includes(
                                                            supplier.id
                                                        )
                                                    }
                                                    onChange={() =>
                                                        toggleSupplier(
                                                            supplier.id
                                                        )
                                                    }
                                                />

                                            </td>

                                            <td>
                                                {supplier.company_name}
                                            </td>

                                            <td>
                                                {supplier.contact_person}
                                            </td>

                                            <td>
                                                {supplier.email}
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        )}

                    </div>

                    <div className="modal-footer">

                        <button
                            className="btn btn-outline-secondary"
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button
                            className="btn btn-danger"
                            onClick={handleInvite}
                            disabled={
                                saving ||
                                suppliers.length === 0
                            }
                        >
                            {saving
                                ? "Saving..."
                                : isDirectContracting
                                    ? "Select Supplier"
                                    : "Invite Selected Suppliers"}
                        </button>

                    </div>

                </div>

            </div>

        </div>

    );

};

export default InviteSuppliersModal;