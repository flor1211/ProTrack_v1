import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Card,
    Table,
    Form,
    Button,
    Spinner,
    Badge,
} from "react-bootstrap";

import ProcurementLayout from "../../../layouts/ProcurementHeadLayout";
import PageHeader from "../../../components/procurement/ProcurementPageHeader";

import { getAllPPMP } from "../../../services/planningService";

const PPMPManagementList = () => {
    const navigate = useNavigate();

    const [ppmps, setPPMPs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    useEffect(() => {
        fetchPPMPs();
    }, []);

    const fetchPPMPs = async () => {
        try {
            setLoading(true);

            const response = await getAllPPMP();

            setPPMPs(response.data.data);
        } catch (error) {
            console.error("Failed to load reviewed PPMPs", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredPPMPs = useMemo(() => {
        const keyword = search.toLowerCase();

        return ppmps.filter((ppmp) => {
            return (
                ppmp.department_name.toLowerCase().includes(keyword) ||
                ppmp.fiscal_year.toString().includes(keyword) ||
                ppmp.status.toLowerCase().includes(keyword)
            );
        });
    }, [ppmps, search]);

    const getStatusBadge = (status) => {
        switch (status) {
            case "DRAFT":
                return "secondary";

            case "SUBMITTED":
                return "info";

            case "UNDER_REVIEW":
                return "warning";

            case "APPROVED":
                return "success";

            case "REJECTED":
                return "danger";

            default:
                return "secondary";
        }
    };

    return (
        <ProcurementLayout>
            <div className="container-fluid p-0">
                <PageHeader
                    title="PPMP Management"
                    subtitle="View and manage Project Procurement Management Plans."
                />

                <Card className="shadow-sm border-0">
                    <Card.Body>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <Form.Control
                                style={{ maxWidth: "350px" }}
                                type="text"
                                placeholder="Search department, fiscal year..."
                                value={search}
                                onChange={(e) =>
                                    setSearch(e.target.value)
                                }
                            />
                        </div>

                        {loading ? (
                            <div className="text-center py-5">
                                <Spinner animation="border" />
                            </div>
                        ) : (
                            <Table
                                hover
                                responsive
                                bordered
                                className="align-middle"
                            >
                                <thead className="table-light">
                                    <tr>
                                        <th>PPMP No.</th>
                                        <th>Department</th>
                                        <th>Fiscal Year</th>
                                        <th>Total Budget</th>
                                        <th>Reviewed Date</th>
                                        <th>Status</th>
                                        <th width="120">Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredPPMPs.length > 0 ? (
                                        filteredPPMPs.map((ppmp) => (
                                            <tr key={ppmp.id}>
                                                <td>
                                                    {ppmp.id
                                                        .slice(0, 8)
                                                        .toUpperCase()}
                                                </td>

                                                <td>
                                                    {ppmp.department_name}
                                                </td>

                                                <td>
                                                    {ppmp.fiscal_year}
                                                </td>

                                                <td>
                                                    ₱
                                                    {Number(
                                                        ppmp.total_budget
                                                    ).toLocaleString(
                                                        "en-PH",
                                                        {
                                                            minimumFractionDigits: 2,
                                                        }
                                                    )}
                                                </td>

                                                <td>
                                                    {ppmp.reviewed_at
                                                        ? new Date(
                                                            ppmp.reviewed_at
                                                        ).toLocaleDateString()
                                                        : "-"}
                                                </td>

                                                <td>
                                                    <Badge
                                                        bg={getStatusBadge(ppmp.status)}
                                                        text={
                                                            ppmp.status === "UNDER_REVIEW"
                                                                ? "dark"
                                                                : undefined
                                                        }
                                                    >
                                                        {ppmp.status.replaceAll("_", " ")}
                                                    </Badge>
                                                </td>

                                                <td>
                                                    <Button
                                                        variant={
                                                            ppmp.status === "UNDER_REVIEW"
                                                                ? "primary"
                                                                : "outline-secondary"
                                                        }
                                                        size="sm"
                                                        onClick={() =>
                                                            navigate(`/head/ppmps/${ppmp.id}`)
                                                        }
                                                    >
                                                        {ppmp.status === "UNDER_REVIEW"
                                                            ? "Review"
                                                            : "View"}
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="text-center py-5"
                                            >
                                                No PPMPs found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </Table>
                        )}
                    </Card.Body>
                </Card>
            </div>
        </ProcurementLayout>
    );
};

export default PPMPManagementList;