import { useEffect, useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";

import {
    getDepartments,
    getFiscalYears,
    createDepartmentBudget,
} from "../../../services/planningService";

const AllocateBudgetModal = ({
    show,
    handleClose,
    refreshData,
}) => {

    const [departments, setDepartments] = useState([]);
    const [fiscalYears, setFiscalYears] = useState([]);

    const [formData, setFormData] = useState({
        department: "",
        fiscal_year: "",
        allocated_budget: "",
    });

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (show) {
            fetchData();
        }
    }, [show]);

    const fetchData = async () => {
        try {
            const [departmentResponse, fiscalYearResponse] = await Promise.all([
                getDepartments(),
                getFiscalYears(),
            ]);

            setDepartments(departmentResponse.data.data);
            setFiscalYears(fiscalYearResponse.data.data);

        } catch (error) {
            console.error(error);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {

            setLoading(true);

            await createDepartmentBudget(formData);

            refreshData();

            handleModalClose();

        } catch (error) {
            console.error(error);

            alert(
                error?.response?.data?.message ||
                "Unable to allocate budget."
            );

        } finally {
            setLoading(false);
        }
    };

    const handleModalClose = () => {

        setFormData({
            department: "",
            fiscal_year: "",
            allocated_budget: "",
        });

        handleClose();
    };

    return (
        <Modal
            show={show}
            onHide={handleModalClose}
            centered
        >

            <Form onSubmit={handleSubmit}>

                <Modal.Header closeButton>
                    <Modal.Title>
                        Allocate Department Budget
                    </Modal.Title>
                </Modal.Header>

                <Modal.Body>

                    <Form.Group className="mb-3">

                        <Form.Label>
                            Department
                        </Form.Label>

                        <Form.Select
                            name="department"
                            value={formData.department}
                            onChange={handleChange}
                            required
                        >
                            <option value="">
                                Select Department
                            </option>

                            {departments.map((department) => (

                                <option
                                    key={department.id}
                                    value={department.id}
                                >
                                    {department.name}
                                </option>

                            ))}

                        </Form.Select>

                    </Form.Group>

                    <Form.Group className="mb-3">

                        <Form.Label>
                            Fiscal Year
                        </Form.Label>

                        <Form.Select
                            name="fiscal_year"
                            value={formData.fiscal_year}
                            onChange={handleChange}
                            required
                        >
                            <option value="">
                                Select Fiscal Year
                            </option>

                            {fiscalYears.map((year) => (

                                <option
                                    key={year.id}
                                    value={year.id}
                                >
                                    {year.year}
                                </option>

                            ))}

                        </Form.Select>

                    </Form.Group>

                    <Form.Group>

                        <Form.Label>
                            Allocated Budget
                        </Form.Label>

                        <Form.Control
                            type="number"
                            name="allocated_budget"
                            value={formData.allocated_budget}
                            onChange={handleChange}
                            placeholder="Enter allocated budget"
                            required
                        />

                    </Form.Group>

                </Modal.Body>

                <Modal.Footer>

                    <Button
                        variant="secondary"
                        onClick={handleModalClose}
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="primary"
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Allocating..."
                            : "Allocate Budget"}
                    </Button>

                </Modal.Footer>

            </Form>

        </Modal>
    );
};

export default AllocateBudgetModal;