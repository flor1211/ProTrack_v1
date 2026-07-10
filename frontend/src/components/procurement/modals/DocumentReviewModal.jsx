import { useEffect, useState } from "react"

import { getDocumentDetails } from '../../../services/procurementSupplierService'

import ApproveDocumentModal from './ApproveDocumentModal'
import RejectDocumentModal from './RejectDocumentModal'

const DocumentReviewModal = ({

    supplierId,
    documentId,
    show,
    onClose,
    onUpdated

}) => {

    const [document, setDocument] = useState(null);

    const [showApprove, setShowApprove] = useState(false);

    const [showReject, setShowReject] = useState(false);

    useEffect(() => {
        if (show && documentId) {
            loadDocument();
        }
    }, [show, documentId]);

    const loadDocument = async () => {

        try {

            const response = await getDocumentDetails(supplierId, documentId);
            setDocument(response.data);

        } catch (error) {

            console.error(error);

        }

    };

    if (!show) return null

    if (!document) return null

    const isPdf = document.file_url.toLowerCase().includes(".pdf")

    return (

        <>

            <div
                className="modal fade show"
                style={{
                    display: "block",
                    backgroundColor: "rgba(0,0,0,.5)"
                }}
            >

                <div className="modal-dialog modal-xl">

                    <div className="modal-content">

                        <div className="modal-header">

                            <div>

                                <h4>

                                    Document Review

                                </h4>

                                <small
                                    className="text-muted"
                                >

                                    {

                                        document.requirement_name

                                    }

                                </small>

                            </div>

                            <button

                                className="btn-close"

                                onClick={onClose}

                            />

                        </div>

                        <div className="modal-body">

                            <div className="row">

                                <div className="col-lg-8">

                                    {

                                        isPdf ? (

                                            <iframe

                                                src={
                                                    document.file_url
                                                }

                                                style={{

                                                    width: "100%",
                                                    height: "550px",
                                                    border: "none"

                                                }}

                                            />

                                        ) : (

                                            <img

                                                src={
                                                    document.file_url
                                                }

                                                className="img-fluid"

                                            />

                                        )

                                    }

                                </div>

                                <div className="col-lg-4">

                                    <table className="table">

                                        <tbody>

                                            <tr>

                                                <th>

                                                    Supplier

                                                </th>

                                                <td>

                                                    {

                                                        document.supplier_name

                                                    }

                                                </td>

                                            </tr>

                                            <tr>

                                                <th>

                                                    Requirement

                                                </th>

                                                <td>

                                                    {

                                                        document.requirement_name

                                                    }

                                                </td>

                                            </tr>

                                            <tr>

                                                <th>

                                                    Document #

                                                </th>

                                                <td>

                                                    {

                                                        document.document_number

                                                    }

                                                </td>

                                            </tr>

                                            <tr>

                                                <th>

                                                    Status

                                                </th>

                                                <td>

                                                    {

                                                        document.status

                                                    }

                                                </td>

                                            </tr>

                                            <tr>

                                                <th>

                                                    Uploaded

                                                </th>

                                                <td>

                                                    {

                                                        new Date(

                                                            document.uploaded_at

                                                        ).toLocaleString()

                                                    }

                                                </td>

                                            </tr>

                                        </tbody>

                                    </table>

                                    {

                                        document.remarks && (

                                            <div
                                                className="alert alert-warning"
                                            >

                                                <strong>

                                                    Previous Remarks

                                                </strong>

                                                <hr />

                                                {

                                                    document.remarks

                                                }

                                            </div>

                                        )

                                    }

                                </div>

                            </div>

                        </div>

                        <div className="modal-footer">

                            <button

                                className="btn btn-secondary"

                                onClick={onClose}

                            >

                                Close

                            </button>

                            <a

                                href={
                                    document.file_url
                                }

                                target="_blank"

                                rel="noreferrer"

                                className="btn btn-outline-secondary"

                            >

                                Download

                            </a>

                            {

                                document.status === "PENDING" && (

                                    <>

                                        <button

                                            className="btn btn-outline-danger"

                                            onClick={() =>
                                                setShowReject(true)
                                            }

                                        >

                                            Reject

                                        </button>

                                        <button

                                            className="btn btn-success"

                                            onClick={() =>
                                                setShowApprove(true)
                                            }

                                        >

                                            Approve

                                        </button>

                                    </>

                                )

                            }

                        </div>

                    </div>

                </div>

            </div>

            <ApproveDocumentModal

                show={showApprove}

                document={document}

                onClose={() =>
                    setShowApprove(false)
                }

                onUpdated={() => {

                    loadDocument();

                    onUpdated();

                }}

            />

            <RejectDocumentModal

                show={showReject}

                document={document}

                onClose={() =>
                    setShowReject(false)
                }

                onUpdated={() => {

                    loadDocument();

                    onUpdated();

                }}

            />

        </>

    );

};

export default DocumentReviewModal;