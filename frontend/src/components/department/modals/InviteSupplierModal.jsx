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
    onSuccess
}) => {

    const { showAlert } = useAlert();
    const [suppliers, setSuppliers] = useState([]);
    const [selectedSuppliers, setSelectedSuppliers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (show) {
            fetchSuppliers();
        }
    }, [show]);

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
            })

        } finally {

            setLoading(false);

        }

    };

    const toggleSupplier = (supplierId) => {

        if (selectedSuppliers.includes(supplierId)) {

            setSelectedSuppliers(
                selectedSuppliers.filter(
                    id => id !== supplierId
                )
            );

        } else {

            setSelectedSuppliers([
                ...selectedSuppliers,
                supplierId
            ]);

        }

    };

    const handleInvite = async () => {

        if (selectedSuppliers.length === 0) {

            alert("Please select at least one supplier.");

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
                message: "Supplier/s invited successfully."
            })

            onSuccess();

            onClose();

        } catch (error) {

            console.error(error);

            showAlert({
                type: "failed",
                title: "An error occured",
                message: "Failed to invite suppliers. Please try again."
            })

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
                            Invite Suppliers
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
                                                    type="checkbox"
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
                            disabled={saving}
                        >
                            {saving
                                ? "Inviting..."
                                : "Invite Selected Suppliers"}
                        </button>

                    </div>

                </div>

            </div>

        </div>

    );

};

export default InviteSuppliersModal;