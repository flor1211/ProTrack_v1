import { useState } from "react"
import { Link } from "react-router-dom"
import { supplierforgotPassword } from "../../../services/authService"

const ForgotPassword = () => {

    const [email, setEmail] = useState("");
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {

        e.preventDefault();

        try {
            setLoading(true);

            await supplierforgotPassword({ email });

            setSuccess(true);
        } catch (error) {

            alert(error.response?.data?.message || "Something went wrong");

        } finally {

            setLoading(false)

        }

    }

    return (
        <div className="container py-5">

            <div
                className="card mx-auto shadow"
                style={{ maxWidth: "500px" }}
            >
                <div className="card-body p-4">

                    <h3 className="mb-3">
                        Forgot Password
                    </h3>

                    {!success ? (

                        <form onSubmit={handleSubmit}>

                            <div className="mb-3">

                                <label>
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    className="form-control"
                                    value={email}
                                    onChange={(e) =>
                                        setEmail(
                                            e.target.value
                                        )
                                    }
                                    required
                                />

                            </div>

                            <button
                                className="btn btn-primary w-100"
                                disabled={loading}
                            >
                                {
                                    loading
                                        ? "Sending..."
                                        : "Send Reset Link"
                                }
                            </button>

                        </form>

                    ) : (

                        <div>

                            <div className="alert alert-success">

                                If the account exists,
                                a password reset link
                                has been sent.

                            </div>

                            <Link
                                to="/supplier/login"
                                className="btn btn-outline-primary"
                            >
                                Back to Login
                            </Link>

                        </div>

                    )}

                </div>
            </div>

        </div>
    );
};

export default ForgotPassword;
