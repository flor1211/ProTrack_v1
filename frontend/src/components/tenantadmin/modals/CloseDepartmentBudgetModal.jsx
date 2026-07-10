import { Modal, Button } from "react-bootstrap";

import { closeDepartmentBudget } from "../../../services/planningService";

const CloseDepartmentBudgetModal = ({
    show,
    handleClose,
    budget,
    refreshData,
}) => {

    const handleCloseBudget = async () => {

        try {

            await closeDepartmentBudget(
                budget.id
            );

            refreshData();

            handleClose();

        } catch (error) {

            console.error(error);

            alert(
                error?.response?.data?.message ||
                "Unable to close department budget."
            );

        }

    };

    return (

        <Modal
            show={show}
            onHide={handleClose}
            centered
        >

            <Modal.Header closeButton>

                <Modal.Title>
                    Close Department Budget
                </Modal.Title>

            </Modal.Header>

            <Modal.Body>

                <p>
                    Are you sure you want to close this department budget?
                </p>

                <div className="alert alert-warning mb-0">

                    Once closed, this budget can no longer be modified.

                </div>

            </Modal.Body>

            <Modal.Footer>

                <Button
                    variant="secondary"
                    onClick={handleClose}
                >
                    Cancel
                </Button>

                <Button
                    variant="danger"
                    onClick={handleCloseBudget}
                >
                    Close Budget
                </Button>

            </Modal.Footer>

        </Modal>

    );

};

export default CloseDepartmentBudgetModal;