import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";

import { getInvitation, activateAccount } from "../../../services/authService";

const ActivateAccount = () => {

    const { token } = useParams();

    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);

    const [submitting, setSubmitting] = useState(false);

    const [invitation, setInvitation] = useState(null);

    const [password, setPassword] = useState("");

    const [confirmPassword, setConfirmPassword] = useState("");

    useEffect(() => {

        loadInvitation();

    }, []);

    const loadInvitation = async () => {

        try {

            const response =
                await getInvitation(token);

            setInvitation(
                response.data
            );

        } catch (error) {

            alert(
                error.response?.data?.message ||
                "Invalid invitation."
            );

            navigate("/supplier/login");

        } finally {

            setLoading(false);

        }

    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (password !== confirmPassword) {

            alert("Passwords do not match.");

            return;

        }

        try {

            setSubmitting(true);

            const response =
                await activateAccount(
                    token,
                    password
                );

            alert(response.message);

            navigate("/supplier/login");

        } catch (error) {

            alert(
                error.response?.data?.message ||
                "Activation failed."
            );

        } finally {

            setSubmitting(false);

        }

    };

    if (loading) {

        return (

            <div className="container py-5 text-center">

                <div className="spinner-border" />

            </div>

        );

    }

    return (

        <div className="container py-5">

            <div className="row justify-content-center">

                <div className="col-lg-6">

                    <div className="card shadow">

                        <div className="card-body p-4">

                            <div className="text-center mb-4">

                                <h2>
                                    Welcome to ProTrack
                                </h2>

                                <p className="text-muted">

                                    Activate your supplier account

                                </p>

                            </div>

                            <div className="card mb-4">

                                <div className="card-body">

                                    <h5>

                                        Invitation Details

                                    </h5>

                                    <hr />

                                    <p>

                                        <strong>
                                            Institution
                                        </strong>

                                        <br />

                                        {
                                            invitation.organization_name
                                        }

                                    </p>

                                    <p>

                                        <strong>
                                            Company
                                        </strong>

                                        <br />

                                        {
                                            invitation.company_name
                                        }

                                    </p>

                                    <p>

                                        <strong>
                                            Contact Person
                                        </strong>

                                        <br />

                                        {
                                            invitation.contact_person
                                        }

                                    </p>

                                    <p>

                                        <strong>
                                            Email
                                        </strong>

                                        <br />

                                        {
                                            invitation.email
                                        }

                                    </p>

                                </div>

                            </div>

                            <form
                                onSubmit={handleSubmit}
                            >

                                <div className="mb-3">

                                    <label>

                                        Password

                                    </label>

                                    <input

                                        type="password"

                                        className="form-control"

                                        value={password}

                                        onChange={(e) =>
                                            setPassword(
                                                e.target.value
                                            )
                                        }

                                        required

                                    />

                                </div>

                                <div className="mb-4">

                                    <label>

                                        Confirm Password

                                    </label>

                                    <input

                                        type="password"

                                        className="form-control"

                                        value={confirmPassword}

                                        onChange={(e) =>
                                            setConfirmPassword(
                                                e.target.value
                                            )
                                        }

                                        required

                                    />

                                </div>

                                <button

                                    className="btn btn-primary w-100"

                                    disabled={submitting}

                                >

                                    {

                                        submitting

                                            ? "Activating..."

                                            : "Activate Account"

                                    }

                                </button>

                            </form>

                            <div className="text-center mt-4">

                                Already activated?

                                {" "}

                                <Link
                                    to="/supplier/login"
                                >

                                    Login here

                                </Link>

                            </div>

                        </div>

                    </div>

                </div>

            </div>

        </div>

    );

};

export default ActivateAccount;