import { useEffect, useState } from "react";

import {
    addPPMPItem,
    updatePPMPItem
} from "../../../services/planningService";

export default function PPMPItemModal({
    show,
    onClose,
    onSuccess,
    ppmpId,
    item
}) {

    const isEdit = !!item;

    const [formData, setFormData] = useState({
        item_name: "",
        description: "",
        quantity: "",
        unit: "",
        estimated_cost: ""
    });

    const [loading, setLoading] = useState(false);

    useEffect(() => {

        if (!show) return;

        if (item) {

            setFormData({
                item_name: item.item_name,
                description: item.description,
                quantity: item.quantity,
                unit: item.unit,
                estimated_cost: item.estimated_cost
            });

        } else {

            setFormData(emptyForm);

        }

    }, [show, item]);

    const handleChange = (e) => {

        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });

    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        setLoading(true);

        try {

            if (isEdit) {

                await updatePPMPItem(
                    item.id,
                    formData
                );

            } else {

                await addPPMPItem(
                    ppmpId,
                    formData
                );

            }

            onSuccess();
            onClose();

        } catch (err) {

            console.error(err);

            alert(
                err.response?.data?.message ??
                "Unable to save item."
            );

        } finally {

            setLoading(false);

        }

    };

    if (!show) return null;

    const emptyForm = {
        item_name: "",
        description: "",
        quantity: "",
        unit: "",
        estimated_cost: ""
    };

    return (

        <div
            className="modal fade show"
            style={{
                display: "block",
                background: "rgba(0,0,0,.5)"
            }}
        >

            <div className="modal-dialog modal-lg">

                <div className="modal-content">

                    <form onSubmit={handleSubmit}>

                        <div className="modal-header">

                            <h5>

                                {isEdit ? "Edit Item" : "Add Item"}

                            </h5>

                            <button
                                className="btn-close"
                                type="button"
                                onClick={onClose}
                            />

                        </div>

                        <div className="modal-body">

                            <div className="row">

                                <div className="col-md-6 mb-3">

                                    <label>Item Name</label>

                                    <input
                                        className="form-control"
                                        name="item_name"
                                        value={formData.item_name}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label>Unit</label>

                                    <input
                                        className="form-control"
                                        name="unit"
                                        value={formData.unit}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                            </div>

                            <div className="mb-3">

                                <label>Description</label>

                                <textarea
                                    className="form-control"
                                    rows="3"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                />

                            </div>

                            <div className="row">

                                <div className="col-md-6">

                                    <label>Quantity</label>

                                    <input
                                        type="number"
                                        className="form-control"
                                        name="quantity"
                                        value={formData.quantity}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                                <div className="col-md-6">

                                    <label>Estimated Cost</label>

                                    <input
                                        type="number"
                                        className="form-control"
                                        name="estimated_cost"
                                        value={formData.estimated_cost}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                            </div>

                        </div>

                        <div className="modal-footer">

                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={onClose}
                            >

                                Cancel

                            </button>

                            <button
                                className="btn btn-danger"
                                disabled={loading}
                            >

                                {loading ? "Saving..." : "Save"}

                            </button>

                        </div>

                    </form>

                </div>

            </div>

        </div>

    );

}