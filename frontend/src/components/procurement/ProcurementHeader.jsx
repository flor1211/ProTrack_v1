
const ProcurementHeader = ({ user }) => {

    return (

        <nav
            className="navbar bg-white shadow-sm px-4"
        >

            <div>

                <span className="fw-semibold">

                    {user?.first_name}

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