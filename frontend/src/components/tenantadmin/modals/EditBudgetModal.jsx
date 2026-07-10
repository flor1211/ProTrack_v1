import { useEffect, useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";

import { updateDepartmentBudget } from "../../../services/planningService";

const EditBudgetModal = ({
    show,
    handleClose,
    budget,
    refreshData,
}) => {

    const [allocatedBudget, setAllocatedBudget] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {

        if (budget) {
            setAllocatedBudget(budget.allocated_budget);
        }

    }, [budget]);

    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            setLoading(true);

            await updateDepartmentBudget(
                budget.id,
                {
                    allocated_budget: allocatedBudget,
                }
            );

            refreshData();

            handleClose();

        } catch (error) {

            console.error(error);

            alert(
                error?.response?.data?.message ||
                "Unable to update department budget."
            );

        } finally {

            setLoading(false);

        }

    };

    return (

        <Modal
            show={show}
            onHide={handleClose}
            centered
        >

            <Form onSubmit={handleSubmit}>

                <Modal.Header closeButton>

                    <Modal.Title>
                        Edit Department Budget
                    </Modal.Title>

                </Modal.Header>

                <Modal.Body>

                    <Form.Group>

                        <Form.Label>
                            Allocated Budget
                        </Form.Label>

                        <Form.Control
                            type="number"
                            value={allocatedBudget}
                            onChange={(e) =>
                                setAllocatedBudget(e.target.value)
                            }
                            required
                        />

                    </Form.Group>

                </Modal.Body>

                <Modal.Footer>

                    <Button
                        variant="secondary"
                        onClick={handleClose}
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="primary"
                        type="submit"
                        disabled={loading}
                    >
                        {
                            loading
                                ? "Updating..."
                                : "Save Changes"
                        }
                    </Button>

                </Modal.Footer>

            </Form>

        </Modal>

    );

};

export default EditBudgetModal;