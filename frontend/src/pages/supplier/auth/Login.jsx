import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from 'react';

import { loginSupplier } from "../../../services/authService";
import { saveAuth } from "../../../utils/auth";
import { getDashboardRoute } from "../../../utils/roleRedirect";


const SupplierLogin = () => {

    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    useEffect(() => {
        const token = localStorage.getItem("access");
        const user = JSON.parse(localStorage.getItem("user"));

        if (token && user) {
            navigate(getDashboardRoute(user.role));
        }

    })

    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            setLoading(true)

            const response = await loginSupplier({
                username, password
            });

            saveAuth(response);

            navigate(
                getDashboardRoute(response.user.role)
            );

        } catch (error) {

            console.log(error);
            alert(
                error.response?.data?.message || "Login failed"
            );
        } finally {
            setLoading(false)
        }
    };

    return (
        <div
            className="container-fluid"
            style={{
                minHeight: "100vh",
                background: "#f8f9fa"
            }}
        >
            <div className="row min-vh-100">

                <div
                    className="col-lg-6 d-none d-lg-flex flex-column justify-content-center align-items-center text-white"
                    style={{
                        background:
                            "linear-gradient(135deg, #0d6efd, #084298)"
                    }}
                >
                    <h1 className="fw-bold display-4">
                        ProTrack
                    </h1>

                    <h4 className="mt-3">
                        Supplier Portal
                    </h4>

                    <p
                        className="text-center mt-4 px-5"
                    >
                        Manage RFQ invitations, submit
                        quotations, track purchase orders,
                        upload accreditation documents,
                        and monitor supplier performance.
                    </p>
                </div>

                <div className="col-lg-6 d-flex align-items-center justify-content-center">

                    <div
                        className="card shadow border-0"
                        style={{
                            width: "100%",
                            maxWidth: "450px"
                        }}
                    >
                        <div className="card-body p-5">

                            <div className="text-center mb-4">

                                <h2 className="fw-bold">
                                    Supplier Login
                                </h2>

                                <p className="text-muted">
                                    Sign in to your supplier account
                                </p>

                            </div>

                            <form onSubmit={handleSubmit}>

                                <div className="mb-3">

                                    <label className="form-label">
                                        Username
                                    </label>

                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Username"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                    />

                                </div>

                                <div className="mb-3">

                                    <label className="form-label">
                                        Password
                                    </label>

                                    <input
                                        type="password"
                                        className="form-control"
                                        placeholder="Enter password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />

                                </div>

                                <div className="d-flex justify-content-between mb-4">

                                    <div className="form-check">

                                        <input
                                            type="checkbox"
                                            className="form-check-input"
                                            id="remember"
                                        />

                                        <label
                                            htmlFor="remember"
                                            className="form-check-label"
                                        >
                                            Remember Me
                                        </label>

                                    </div>

                                    <Link
                                        to="/supplier/forgot-password"
                                    >
                                        Forgot Password?
                                    </Link>

                                </div>

                                <button
                                    className="btn btn-primary w-100"
                                    disabled={loading}
                                >
                                    {
                                        loading
                                            ? "Please wait..."
                                            : "LOgin"
                                    }
                                </button>

                            </form>

                            <hr />

                            <div className="text-center">

                                <span className="text-muted">
                                    Need an account?
                                </span>

                                <Link
                                    to="/supplier/register"
                                    className="ms-2"
                                >
                                    Register
                                </Link>

                            </div>

                            <div className="text-center mt-3">

                                <Link
                                    to="/login"
                                    className="text-decoration-none"
                                >
                                    Institution Login
                                </Link>

                            </div>

                        </div>
                    </div>

                </div>

            </div>
        </div>
    );
};

export default SupplierLogin;