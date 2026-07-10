import { Bell } from "lucide-react";

export default function Header() {
    return (
        <header
            className="bg-white border-bottom px-4 py-3 d-flex justify-content-between align-items-center"
        >
            {/* Left */}

            <div>

                <h5 className="fw-bold mb-0">
                    Department Head Portal
                </h5>

                <small className="text-muted">
                    Procurement Planning and Requests
                </small>

            </div>

            {/* Right */}

            <div className="d-flex align-items-center">

                <button
                    className="btn btn-light rounded-circle me-4"
                >
                    <Bell size={18} />
                </button>

                <div className="text-end">

                    <div className="fw-semibold">

                        Florencio Rosales

                    </div>

                    <small className="text-muted">

                        Department Head

                    </small>

                </div>

            </div>
        </header>
    );
}