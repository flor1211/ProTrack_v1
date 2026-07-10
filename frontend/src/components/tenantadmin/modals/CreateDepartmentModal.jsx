import { useState } from "react";

import {
    createDepartment
} from "../../../services/planningService";

export default function CreateDepartmentModal({
    show,
    onClose,
    onSuccess
}) {

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");

    const [loading, setLoading] = useState(false);

    if (!show) return null;

    const handleSubmit = async (e) => {

        e.preventDefault();

        setLoading(true);

        try {

            const response = await createDepartment({

                name,
                description

            });

            onSuccess(response.data.data);

            setName("");
            setDescription("");

        } catch (err) {

            console.error(err);

            alert(
                err.response?.data?.message ??
                "Unable to create department."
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

                                Create Department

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
                                    placeholder="e.g. College of Informatics and Computing Sciences"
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
                                    placeholder="Enter a brief description..."
                                    value={description}
                                    onChange={(e) =>
                                        setDescription(e.target.value)
                                    }
                                />

                            </div>

                            <div className="alert alert-info mb-0">

                                Departments created here can later be assigned
                                a budget, department head, and procurement
                                activities.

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

                                        ? "Creating..."

                                        : "Create Department"

                                }

                            </button>

                        </div>

                    </form>

                </div>

            </div>

        </div>

    );

}