import { useState } from "react";
import { modal } from "bootstrap";

const UpdateDocumentModal = ({
    document,
    onSubmit
}) => {

    const [documentNumber,
        setDocumentNumber] = useState(
            document?.document_number || ""
        );

    const [file,
        setFile] = useState(null);

    const handleSubmit = async () => {

        if (!file) {

            alert(
                "Please select a file"
            );

            return;
        }

        await onSubmit({

            documentNumber,
            file

        });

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
            id="updateDocumentModal"
            tabIndex="-1"
        >

            <div className="modal-dialog">

                <div className="modal-content">

                    <div className="modal-header">

                        <h5>
                            Update Document
                        </h5>

                        <button
                            className="btn-close"
                            data-bs-dismiss="modal"
                        />

                    </div>

                    <div className="modal-body">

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

                        <div className="mb-3">

                            <label>
                                New PDF File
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
                            Update
                        </button>

                    </div>

                </div>

            </div>

        </div>
    );
};

export default UpdateDocumentModal;