import { List } from "react-bootstrap-icons";

const TenantAdminTopbar = ({ onToggleSidebar }) => {
    return (
        <div className="bg-white border-bottom px-4 py-3">
            <div className="d-flex justify-content-between align-items-center">

                <div className="d-flex align-items-center gap-3">
                    <button
                        type="button"
                        className="btn btn-outline-secondary d-md-none"
                        onClick={onToggleSidebar}
                    >
                        <List />
                    </button>

                    <div>
                        <h5 className="mb-0 fw-bold">
                            Tenant Admin Portal
                        </h5>
                    </div>
                </div>

                <div className="dropdown">

                    <button
                        className="btn btn-light dropdown-toggle"
                        data-bs-toggle="dropdown"
                    >
                        ABC Trading
                    </button>

                    <ul className="dropdown-menu">
                        <li>
                            <a className="dropdown-item">
                                Profile
                            </a>
                        </li>

                        <li>
                            <a className="dropdown-item">
                                Logout
                            </a>
                        </li>
                    </ul>

                </div>

            </div>
        </div>
    );
};

export default TenantAdminTopbar;

