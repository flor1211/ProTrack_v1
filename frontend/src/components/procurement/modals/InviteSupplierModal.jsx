import { useState } from "react"
import { Modal } from "bootstrap"

const InviteSupplierModal = ({ onSubmit }) => {

    const [form, setForm] = useState({

        company_name: "",
        contact_person: "",
        email: ""

    });

    const handleChange = (e) => {

        setForm({

            ...form,
            [e.target.name]: e.target.value

        });

    };

    const handleSubmit = async () => {

        await onSubmit(form);

        const modalElement =
            document.getElementById(
                "inviteSupplierModal"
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
            id="inviteSupplierModal"
            tabIndex="-1"
        >

            <div className="modal-dialog">

                <div className="modal-content">

                    <div className="modal-header">

                        <h5>
                            Invite Supplier
                        </h5>

                        <button
                            className="btn-close"
                            data-bs-dismiss="modal"
                        />

                    </div>

                    <div className="modal-body">

                        <div className="mb-3">

                            <label>
                                Company Name
                            </label>

                            <input
                                type="text"
                                name="company_name"
                                className="form-control"
                                onChange={handleChange}
                            />

                        </div>

                        <div className="mb-3">

                            <label>
                                Contact Person
                            </label>

                            <input
                                type="text"
                                name="contact_person"
                                className="form-control"
                                onChange={handleChange}
                            />

                        </div>

                        <div className="mb-3">

                            <label>
                                Email Address
                            </label>

                            <input
                                type="email"
                                name="email"
                                className="form-control"
                                onChange={handleChange}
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
                            onClick={handleSubmit}
                        >
                            Send Invitation
                        </button>

                    </div>

                </div>

            </div>

        </div>

    );

};

export default InviteSupplierModal;