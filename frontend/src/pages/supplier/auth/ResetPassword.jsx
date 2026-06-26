import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { resetPassword } from "../../../services/authService";

const ResetPassword = () => {

    const navigate = useNavigate();
    const { token } = useParams();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (password != confirmPassword) {
            alert("Password do not match")
            return
        }

        try {

            await resetPassword({
                token, password
            });

            alert("Password reset successful");

            navigate("/supplier/login")

        } catch (error) {

            alert(error.response?.data?.message)

        }

    }

    return (

        <div className="container py-5">

            <div
                className="card mx-auto shadow"
                style={{
                    maxWidth: "500px"
                }}
            >
                <div className="card-body p-4">

                    <h3 className="mb-4">
                        Reset Password
                    </h3>

                    <form
                        onSubmit={handleSubmit}
                    >

                        <div className="mb-3">

                            <label>
                                New Password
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

                        <div className="mb-3">

                            <label>
                                Confirm Password
                            </label>

                            <input
                                type="password"
                                className="form-control"
                                value={
                                    confirmPassword
                                }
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
                        >
                            Reset Password
                        </button>

                    </form>

                </div>
            </div>

        </div>

    );

};

export default ResetPassword;

