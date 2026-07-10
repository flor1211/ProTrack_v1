import { useEffect, useState } from "react";

import {
    updateDepartment
} from "../../../services/planningService";

export default function EditDepartmentModal({
    show,
    department,
    onClose,
    onSuccess
}) {

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");

    const [loading, setLoading] = useState(false);

    useEffect(() => {

        if (show && department) {

            setName(department.name);
            setDescription(department.description || "");

        }

    }, [show, department]);

    if (!show) return null;

    const handleSubmit = async (e) => {

        e.preventDefault();

        setLoading(true);

        try {

            const response = await updateDepartment(
                department.id,
                {
                    name,
                    description
                }
            );

            onSuccess(response.data.data);

        } catch (err) {

            console.error(err);

            alert(
                err.response?.data?.message ??
                "Unable to update department."
            );

        } finally {

            setLoading(false);

        }

    };

    return (

        <div
            className="modal fade show"
            style={{
                display: "block",
                background: "rgba(0,0,0,.45)"
            }}
        >

            <div className="modal-dialog modal-dialog-centered">

                <div className="modal-content">

                    <form onSubmit={handleSubmit}>

                        <div className="modal-header">

                            <h5 className="modal-title">

                                Edit Department

                            </h5>

                            <button
                                type="button"
                                className="btn-close"
                                onClick={onClose}
                            />

                        </div>

                        <div className="modal-body">

                            <div className="mb-3">

                                <label className="form-label">

                                    Department Name

                                </label>

                                <input
                                    type="text"
                                    className="form-control"
                                    value={name}
                                    onChange={(e) =>
                                        setName(e.target.value)
                                    }
                                    required
                                />

                            </div>

                            <div className="mb-3">

                                <label className="form-label">

                                    Description

                                </label>

                                <textarea
                                    className="form-control"
                                    rows="4"
                                    value={description}
                                    onChange={(e) =>
                                        setDescription(e.target.value)
                                    }
                                />

                            </div>

                            <div className="alert alert-info mb-0">

                                Updating this department will not affect
                                existing procurement records.

                            </div>

                        </div>

                        <div className="modal-footer">

                            <button
                                type="button"
                                className="btn btn-light"
                                onClick={onClose}
                            >

                                Cancel

                            </button>

                            <button
                                type="submit"
                                className="btn btn-danger"
                                disabled={loading}
                            >

                                {

                                    loading

                                        ? "Saving..."

                                        : "Save Changes"

                                }

                            </button>

                        </div>

                    </form>

                </div>

            </div>

        </div>

    );

}