import { useState } from "react";
import { Modal } from 'bootstrap';

const UploadDocumentModal = ({
    requirements,
    onSubmit
}) => {

    const [requirementId, setRequirementId] = useState("");
    const [documentNumber, setDocumentNumber] = useState("");
    const [expirationDate, setExpirationDate] = useState("");
    const [file, setFile] = useState(null);

    const selectedRequirement = requirements.find(
        (item) => item.id === requirementId
    );

    const requiresExpirationDate =
        selectedRequirement?.requires_expiration_date;

    const handleSubmit = async () => {

        if (!requirementId || !file) {
            alert("Please complete all required fields.");
            return;
        }

        if (
            selectedRequirement?.document_number_label &&
            !documentNumber
        ) {
            alert("Please enter the document number.");
            return;
        }

        if (
            requiresExpirationDate &&
            !expirationDate
        ) {
            alert("Please select the expiration date.");
            return;
        }

        await onSubmit({
            requirementId,
            documentNumber,
            expirationDate,
            file
        });

        setRequirementId("");
        setDocumentNumber("");
        setExpirationDate("");
        setFile(null);

        const modalElement =
            document.getElementById(
                "uploadDocumentModal"
            );

        let modal =
            Modal.getInstance(
                modalElement
            );

        if (!modal) {

            modal =
                new Modal(
                    modalElement
                );
        }

        modal.hide();

        document.body.classList.remove(
            "modal-open"
        );

        document.body.style.overflow =
            "";

        document.body.style.paddingRight =
            "";

        document
            .querySelectorAll(
                ".modal-backdrop"
            )
            .forEach(
                backdrop =>
                    backdrop.remove()
            );

    };

    return (

        <div
            className="modal fade"
            id="uploadDocumentModal"
            tabIndex="-1"
        >
            <div className="modal-dialog">

                <div className="modal-content">

                    <div className="modal-header">

                        <h5 className="modal-title">
                            Upload Document
                        </h5>

                        <button
                            className="btn-close"
                            data-bs-dismiss="modal"
                        />

                    </div>

                    <div className="modal-body">

                        <div className="mb-3">

                            <label>
                                Requirement
                            </label>

                            <select
                                className="form-select"
                                value={
                                    requirementId
                                }
                                onChange={(e) =>
                                    setRequirementId(
                                        e.target.value
                                    )
                                }
                            >

                                <option value="">
                                    Select Requirement
                                </option>

                                {
                                    requirements.map(
                                        (item) => (

                                            <option
                                                key={item.id}
                                                value={item.id}
                                            >
                                                {item.name}
                                            </option>

                                        )
                                    )
                                }

                            </select>

                        </div>

                        <div className="mb-3">

                            <label>
                                Document Number
                            </label>

                            <input
                                type="text"
                                className="form-control"
                                value={
                                    documentNumber
                                }
                                onChange={(e) =>
                                    setDocumentNumber(
                                        e.target.value
                                    )
                                }
                            />

                        </div>

                        {/* {
                            requiresExpirationDate && ( */}
                        <div className="mb-3">

                            <label>
                                Expiration Date
                            </label>

                            <input
                                type="date"
                                className="form-control"
                                value={expirationDate}
                                min={
                                    new Date()
                                        .toISOString()
                                        .split("T")[0]
                                }
                                onChange={(e) =>
                                    setExpirationDate(
                                        e.target.value
                                    )
                                }
                            />

                            <small className="text-muted">
                                Select the expiration date of this document.
                            </small>

                        </div>
                        {/* )
                        } */}

                        <div className="mb-3">

                            <label>
                                PDF File
                            </label>

                            <input
                                type="file"
                                accept=".pdf"
                                className="form-control"
                                onChange={(e) =>
                                    setFile(
                                        e.target.files[0]
                                    )
                                }
                            />

                        </div>

                    </div>

                    <div className="modal-footer">

                        <button
                            className="btn btn-secondary"
                            data-bs-dismiss="modal"
                        >
                            Cancel
                        </button>

                        <button
                            className="btn btn-primary"
                            onClick={
                                handleSubmit
                            }
                        >
                            Upload
                        </button>

                    </div>

                </div>

            </div>
        </div>
    );
};

export default UploadDocumentModal;