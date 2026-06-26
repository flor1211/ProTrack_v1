import { useState, useEffect } from "react";
import { Modal } from 'bootstrap';

const EditProfileModal = ({
    profile,
    onSave
}) => {

    const [form, setForm] = useState({});

    useEffect(() => {

        setForm(profile);

    }, [profile]);

    const handleChange = (e) => {

        setForm({

            ...form,

            [e.target.name]:
                e.target.value
        });
    };

    const handleSubmit = async () => {

        try {

            await onSave(form);

            const modalElement =
                document.getElementById(
                    "editProfileModal"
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

        } catch (error) {

            console.error(error);
        }
    };

    return (

        <div
            className="modal fade"
            id="editProfileModal"
            tabIndex="-1"
        >
            <div className="modal-dialog modal-lg">

                <div className="modal-content">

                    <div className="modal-header">

                        <h5 className="modal-title">
                            Edit Profile
                        </h5>

                        <button
                            className="btn-close"
                            data-bs-dismiss="modal"
                        />

                    </div>

                    <div className="modal-body">

                        <div className="row">

                            <div className="col-md-6 mb-3">

                                <label className="form-label">
                                    Company Name
                                </label>

                                <input
                                    type="text"
                                    name="company_name"
                                    value={
                                        form.company_name || ""
                                    }
                                    onChange={handleChange}
                                    className="form-control"
                                />

                            </div>

                            <div className="col-md-6 mb-3">

                                <label className="form-label">
                                    Contact Person
                                </label>

                                <input
                                    type="text"
                                    name="contact_person"
                                    value={
                                        form.contact_person || ""
                                    }
                                    onChange={handleChange}
                                    className="form-control"
                                />

                            </div>

                            <div className="col-md-6 mb-3">

                                <label className="form-label">
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    value={
                                        form.email || ""
                                    }
                                    className="form-control"
                                    disabled
                                />

                            </div>

                            <div className="col-md-6 mb-3">

                                <label className="form-label">
                                    Business Type
                                </label>

                                <input
                                    type="text"
                                    name="business_type"
                                    value={
                                        form.business_type || ""
                                    }
                                    onChange={handleChange}
                                    className="form-control"
                                />

                            </div>

                            <div className="col-md-6 mb-3">

                                <label className="form-label">
                                    Phone Number
                                </label>

                                <input
                                    type="text"
                                    name="phone_number"
                                    value={
                                        form.phone_number || ""
                                    }
                                    onChange={handleChange}
                                    className="form-control"
                                />

                            </div>

                            <div className="col-md-6 mb-3">

                                <label className="form-label">
                                    Mobile Number
                                </label>

                                <input
                                    type="text"
                                    name="mobile_number"
                                    value={
                                        form.mobile_number || ""
                                    }
                                    onChange={handleChange}
                                    className="form-control"
                                />

                            </div>

                            <div className="col-md-12 mb-3">

                                <label className="form-label">
                                    Address
                                </label>

                                <textarea
                                    name="address"
                                    rows="3"
                                    value={
                                        form.address || ""
                                    }
                                    onChange={handleChange}
                                    className="form-control"
                                />

                            </div>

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
                            Save Changes
                        </button>

                    </div>

                </div>

            </div>
        </div>
    );
};

export default EditProfileModal;