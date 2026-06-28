import { getUser } from "../../utils/auth";

const ProcurementHeader = () => {

    const user = getUser();

    return (

        <nav
            className="navbar bg-white shadow-sm px-4"
        >

            <div>

                <h5 className="mb-0">

                    Procurement Portal

                </h5>

            </div>

            <div>

                <span className="fw-semibold">

                    {user?.username}

                </span>

                <div
                    className="small text-muted"
                >

                    {user?.role}

                </div>

            </div>

        </nav>

    );
};

export default ProcurementHeader;