import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import TenantAdminLayout from "../../../layouts/TenantAdminLayout";
import PageHeader from "../../../components/tenantadmin/TenantPageHeader";

import CreateDepartmentModal from "../../../components/tenantadmin/modals/CreateDepartmentModal";

import {
    getDepartments
} from "../../../services/planningService";

const DepartmentList = () => {

    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);

    const [departments, setDepartments] = useState([]);

    const [showCreateModal, setShowCreateModal] = useState(false);

    useEffect(() => {
        loadDepartments();
    }, []);

    const loadDepartments = async () => {

        try {

            const response = await getDepartments();

            setDepartments(response.data.data);

        } catch (err) {

            console.error(err);

        } finally {

            setLoading(false);

        }

    };

    const activeDepartments =
        departments.filter(
            department => department.is_active
        ).length;

    const inactiveDepartments =
        departments.filter(
            department => !department.is_active
        ).length;

    return (

        <TenantAdminLayout>

            <PageHeader
                title="Departments"
                subtitle="Manage organizational units within your institution."

                actionButton={

                    <button
                        className="btn btn-danger"
                        onClick={() =>
                            setShowCreateModal(true)
                        }
                    >

                        + Create Department

                    </button>

                }

            />

            {/* Summary */}

            <div className="row mb-4">

                <div className="col-md-4">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body text-center">

                            <h2>

                                {departments.length}

                            </h2>

                            <small className="text-muted">

                                Total Departments

                            </small>

                        </div>

                    </div>

                </div>

                <div className="col-md-4">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body text-center">

                            <h2 className="text-success">

                                {activeDepartments}

                            </h2>

                            <small className="text-muted">

                                Active Departments

                            </small>

                        </div>

                    </div>

                </div>

                <div className="col-md-4">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body text-center">

                            <h2 className="text-secondary">

                                {inactiveDepartments}

                            </h2>

                            <small className="text-muted">

                                Inactive Departments

                            </small>

                        </div>

                    </div>

                </div>

            </div>

            {/* Table */}

            <div className="card border-0 shadow-sm">

                <div className="card-header bg-white d-flex justify-content-between align-items-center">

                    <h5 className="mb-0">

                        Departments

                    </h5>

                    <small className="text-muted">

                        {departments.length} records

                    </small>

                </div>

                <div className="card-body">

                    <div className="table-responsive">

                        <table className="table align-middle">

                            <thead>

                                <tr>

                                    <th>Department</th>

                                    <th>Description</th>

                                    <th>Status</th>

                                    <th>Created</th>

                                    <th width="120">

                                        Action

                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {

                                    loading ?

                                        (

                                            <tr>

                                                <td
                                                    colSpan="5"
                                                    className="text-center py-5"
                                                >

                                                    Loading...

                                                </td>

                                            </tr>

                                        )

                                        :

                                        departments.length === 0 ?

                                            (

                                                <tr>

                                                    <td
                                                        colSpan="5"
                                                        className="text-center py-5"
                                                    >

                                                        No departments found.

                                                    </td>

                                                </tr>

                                            )

                                            :

                                            departments.map((department) => (

                                                <tr key={department.id}>

                                                    <td>

                                                        <strong>

                                                            {department.name}

                                                        </strong>

                                                    </td>

                                                    <td>

                                                        {

                                                            department.description ||

                                                            "-"

                                                        }

                                                    </td>

                                                    <td>

                                                        <span
                                                            className={`badge bg-${department.is_active
                                                                ? "success"
                                                                : "secondary"
                                                                }`}
                                                        >

                                                            {
                                                                department.is_active
                                                                    ? "Active"
                                                                    : "Inactive"
                                                            }

                                                        </span>

                                                    </td>

                                                    <td>

                                                        {

                                                            new Date(
                                                                department.created_at
                                                            ).toLocaleDateString(
                                                                "en-PH",
                                                                {
                                                                    year: "numeric",
                                                                    month: "short",
                                                                    day: "numeric"
                                                                }
                                                            )

                                                        }

                                                    </td>

                                                    <td>

                                                        <button
                                                            className="btn btn-sm btn-outline-danger"
                                                            onClick={() =>
                                                                navigate(
                                                                    `/tenant/departments/${department.id}`
                                                                )
                                                            }
                                                        >

                                                            View

                                                        </button>

                                                    </td>

                                                </tr>

                                            ))

                                }

                            </tbody>

                        </table>

                    </div>

                </div>

            </div>

            <CreateDepartmentModal

                show={showCreateModal}

                onClose={() =>
                    setShowCreateModal(false)
                }

                onSuccess={() => {

                    setShowCreateModal(false);

                    loadDepartments();

                }}

            />

        </TenantAdminLayout>

    );

};

export default DepartmentList;