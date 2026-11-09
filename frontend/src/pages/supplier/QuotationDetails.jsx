import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import SupplierLayout from "../../layouts/SupplierLayout";
import { Ban, FileText, Download, Check, Info, Folder, ArrowLeft, Zap, CheckCircle2, X, Clock } from "lucide-react";

import { getQuotationDetails } from "../../services/supplierQuotationService";

import { useAlert } from "../../contexts/useAlert";

/* Table tokens (same as RFQ Details) */
const TABLE_RED = "var(--brand-primary)";
const thStyle = { backgroundColor: TABLE_RED, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap" };
const thClass = "text-uppercase small fw-semibold py-3";

const STATUS_NOTICE = {

    SUBMITTED: {
        icon: Clock,
        color: "#4338ca",
        bg: "#eef2ff",
        border: "#c7d2fe",
        text: "Your quotation has been successfully submitted and is waiting for evaluation.",
        label: "SUBMITTED",
        pillBg: "#eef2ff",
        pillColor: "#4338ca",
    },

    UNDER_EVALUATION: {
        icon: Info,
        color: "#92660a",
        bg: "#fdf0d5",
        border: "#f0d9a8",
        text: "Your quotation is currently under evaluation by the procurement office.",
        label: "UNDER EVALUATION",
        pillBg: "#fdf0d5",
        pillColor: "#92660a",
    },

    AWARDED: {
        icon: CheckCircle2,
        color: "#1a7a45",
        bg: "#e6f9f0",
        border: "#7dd4a8",
        text: "Congratulations! Your quotation has been awarded.",
        label: "AWARDED",
        pillBg: "#e6f9f0",
        pillColor: "#1a7a45",
    },

    NOT_RECOMMENDED: {
        icon: X,
        color: "#7a1620",
        bg: "#fde8e8",
        border: "#f0a0a0",
        text: "Your quotation was not selected.",
        label: "NOT AWARDED",
        pillBg: "#fde8e8",
        pillColor: "#7a1620",
    },

    NOT_AWARDED: {
        icon: X,
        color: "#7a1620",
        bg: "#fde8e8",
        border: "#f0a0a0",
        text: "Your quotation was not selected.",
        label: "NOT AWARDED",
        pillBg: "#fde8e8",
        pillColor: "#7a1620",
    },


    CANCELLED: {
        icon: Ban,
        color: "#4b5563",
        bg: "#f0f0f0",
        border: "#d1d5db",
        text: "This procurement has been cancelled.",
        label: "CANCELLED",
        pillBg: "#f0f0f0",
        pillColor: "#4b5563",
    }

};

const QuotationDetails = () => {

    const { showAlert } = useAlert();
    const { quotationId } = useParams();

    const navigate = useNavigate();
    const [quotation, setQuotation] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchQuotation();
    }, []);

    const fetchQuotation = async () => {
        try {
            const response = await getQuotationDetails(quotationId);
            setQuotation(response.data.data);
        } catch (err) {
            console.error(err);
            showAlert({
                type: "failed",
                title: "An error occurred",
                message: "Failed to fetch data. Please try again."
            })
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <SupplierLayout>
                <div className="text-center py-5">
                    <div className="spinner-border text-danger" />
                </div>
            </SupplierLayout>
        );
    }

    if (!quotation) {
        return (
            <SupplierLayout>
                <div className="text-center py-5">
                    Quotation not found.
                </div>
            </SupplierLayout>
        );
    }

    const notice = STATUS_NOTICE[quotation.status];
    const NoticeIcon = notice.icon;

    const peso = (value) => {

        if (value === null || value === undefined) {
            return "₱ 0.00";
        }

        return `₱ ${Number(value).toLocaleString("en-PH", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;

    };

    const history = [
        {
            label: "Quotation Submitted",
            date: new Date(
                quotation.submitted_at
            ).toLocaleString(),
            status: "done"
        }
    ];

    if (
        quotation.status === "UNDER_EVALUATION"
    ) {
        history.push({
            label: "Under Evaluation",
            date: "Currently under evaluation",
            status: "current"
        });
    }
    if (

        quotation.status === "AWARDED"

    ) {
        history.push(
            {
                label: "Under Evaluation",
                date: "Completed",
                status: "done"
            },
            {
                label: "Awarded",
                date: "Quotation selected",
                status: "done"
            }
        );
    }
    if (
        quotation.status === "NOT_RECOMMENDED"
    ) {
        history.push(
            {
                label: "Under Evaluation",
                date: "Completed",
                status: "done"
            },
            {
                label: "Not Awarded",
                date: "Another supplier was selected",
                status: "current"
            }
        );
    }

    if (
        quotation.status === "SUBMITTED"
    ) {
        history.push({
            label: "Waiting for Evaluation",
            date: "Pending",
            status: "upcoming"
        });
    }


    return (
        <SupplierLayout>
            <div className="qd-page">
                <div className="qd-page-header">
                    <div className="qd-page-header__title">
                        <div className="qd-title-row">
                            <button
                                type="button"
                                className="qd-back-btn"
                                aria-label="Go back"
                                onClick={() => navigate(-1)}
                            >
                                <ArrowLeft size={18} />
                            </button>
                            <div>
                                <div className="qd-title-badge-row">
                                    <h1 className="qd-detail-title" style={{ margin: 0 }}>
                                        {quotation.rfq.rfq_number}: {quotation.rfq.title}
                                    </h1>
                                    <span className="qd-status-pill" style={{
                                        background: notice.pillBg,
                                        color: notice.pillColor,
                                    }}>
                                        {notice.label}
                                    </span>
                                </div>
                                <p className="qd-detail-subtitle">Supplier Quotation</p>
                            </div>
                        </div>
                    </div>
                    <div className="qd-page-header__actions">
                        <button
                            type="button"
                            className="qd-btn qd-btn--primary"
                            onClick={() => navigate(`/supplier/rfqs/${quotation.rfq.id}`)}
                        >
                            <FileText size={16} />
                            <span>
                                View RFQ
                            </span>
                        </button>
                    </div>
                </div>

                <div className="qd-main">

                    {/* Items: full width, same table design as RFQ Details */}
                    <section className="qd-card qd-items-card">
                        <div
                            style={{
                                padding: "12px 18px",
                                borderBottom: "1px solid #F0F0F0",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            <h5 style={{ margin: 0, fontWeight: 700, color: "var(--brand-primary)", fontSize: "15px" }}>
                                Items
                            </h5>
                            <span style={{ color: "#9A9A9A", fontSize: "12.5px", fontWeight: 600 }}>
                                {quotation.items.length} Items
                            </span>
                        </div>

                        <div className="table-responsive">
                            <table className="table align-middle mb-0">
                                <thead>
                                    <tr style={{ backgroundColor: TABLE_RED }}>
                                        <th className={`${thClass} ps-3`} style={thStyle}>#</th>
                                        <th className={thClass} style={{ ...thStyle, whiteSpace: "normal" }}>Item Name</th>
                                        <th className={thClass} style={{ ...thStyle, whiteSpace: "normal" }}>Specifications</th>
                                        <th className={`${thClass} text-center`} style={thStyle}>Quantity</th>
                                        <th className={`${thClass} text-end`} style={thStyle}>Unit Price</th>
                                        <th className={`${thClass} text-end`} style={{ ...thStyle, paddingRight: "18px" }}>Total</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {quotation.items.map((item, index) => (
                                        <tr key={item.item_name}>
                                            <td className="ps-3">{index + 1}</td>

                                            <td className="fw-semibold" style={{ color: "#2B2B2B" }}>
                                                {item.item_name}
                                            </td>

                                            <td>{item.specifications}</td>

                                            <td className="text-center">{item.quantity}</td>

                                            <td className="text-end" style={{ whiteSpace: "nowrap" }}>{peso(item.price)}</td>

                                            <td className="text-end fw-bold" style={{ color: "#2B2B2B", paddingRight: "18px", whiteSpace: "nowrap" }}>
                                                {peso(item.line_total)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>

                                <tfoot>
                                    <tr style={{ borderTop: "2px solid #F0F0F0" }}>
                                        <td
                                            colSpan="5"
                                            style={{
                                                padding: "16px 18px",
                                                textAlign: "right",
                                                fontWeight: 700,
                                                fontSize: "14px",
                                                color: TABLE_RED,
                                            }}
                                        >
                                            Grand Total
                                        </td>
                                        <td
                                            className="text-end"
                                            style={{
                                                padding: "16px 18px",
                                                fontWeight: 700,
                                                fontSize: "15px",
                                                color: TABLE_RED,
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            {peso(quotation.total_amount)}
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </section>

                    <div className="qd-bottom-grid">

                        {/* Quotation Summary (includes the info that was in the side card) */}
                        <section className="qd-card qd-calc-card">
                            <h2 className="qd-card__title qd-card__title--red">
                                <Zap size={18} />
                                Quotation Summary
                            </h2>

                            <div className="qd-calc">
                                <div className="qd-calc__row">
                                    <span>Total Items</span>
                                    <span>{quotation.items.length}</span>
                                </div>
                                <div className="qd-calc__row">
                                    <span>Submitted On</span>
                                    <span>{new Date(quotation.submitted_at).toLocaleDateString()}</span>
                                </div>
                                <div className="qd-calc__row qd-calc__row--total">
                                    <span>Grand Total</span>
                                    <span>{peso(quotation.total_amount)}</span>
                                </div>
                            </div>

                            {/* Dynamic notice */}
                            <div
                                className="qd-notice"
                                style={{
                                    background: notice.bg,
                                    borderColor: notice.border,
                                    color: notice.color,
                                }}
                            >
                                <NoticeIcon size={15} className="qd-notice__icon" style={{ flexShrink: 0, marginTop: 1 }} />
                                <span>{notice.text}</span>
                            </div>

                            {/* View Status button — hidden for CANCELLED */}
                            {quotation.noticeRoute && (
                                <Link
                                    to={quotation.noticeRoute}
                                    className="qd-status-link"
                                >
                                    View Status
                                </Link>
                            )}
                        </section>

                        {/* Right column: Document + Remarks, together matching the Summary height */}
                        <div className="qd-side-stack">

                            {/* Quotation Document */}
                            <section className="qd-card qd-docs-card">

                                <h2 className="qd-card__title qd-card__title--red">
                                    <Folder size={18} />
                                    Quotation Document
                                </h2>

                                <div className="qd-doc">
                                    <span className="qd-doc__icon">
                                        <FileText size={18} />
                                    </span>

                                    <div className="qd-doc__info">
                                        <p className="qd-doc__name">Supplier Quotation</p>
                                        <p className="qd-doc__meta">PDF Document</p>
                                    </div>

                                    <button
                                        type="button"
                                        className="qd-doc__download"
                                        onClick={() => window.open(quotation.file_url, "_blank")}
                                    >
                                        <Download size={18} />
                                    </button>
                                </div>

                            </section>

                            {/* Remarks */}
                            <section className="qd-card qd-remarks-card">

                                <h2 className="qd-card__title qd-card__title--red">
                                    Remarks
                                </h2>

                                <p
                                    className="qd-remarks"
                                    aria-label={quotation.remarks || "No remarks provided."}
                                >
                                    {quotation.remarks || "No remarks provided."}
                                </p>

                            </section>

                        
                        </div>

                        {/* History & Progress (below Remarks) */}
                        <section className="qd-card qd-history-card">
                            <h2 className="qd-card__title qd-card__title--red">History &amp; Progress</h2>
                            <ol className="qd-timeline">
                                {history.map((step, idx) => (
                                    <li className={`qd-timeline__item qd-timeline__item--${step.status}`} key={step.label}>
                                        <span className="qd-timeline__marker">
                                            {step.status === "done" && <Check size={12} />}
                                            {step.status === "current" && <span className="qd-timeline__dot" />}
                                        </span>
                                        {idx < history.length - 1 && <span className="qd-timeline__line" />}
                                        <div className="qd-timeline__content">
                                            <p className="qd-timeline__label">{step.label}</p>
                                            <p className="qd-timeline__date">{step.date}</p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </section>

                    </div>
                </div>
            </div>

            <style>{`
                * { box-sizing: border-box; }
                .qd-page { --maroon: var(--brand-primary); --maroon-dark: var(--brand-primary-hover); --cream: #faf8f5; --border: #e7e2dc; --text: #2b2622; --text-soft: #7a736a; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: var(--text); width: 100%; max-width: 100%; margin: 0 auto; padding: 0 16px; container-type: inline-size; container-name: qdpage; }

                .qd-page-header { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; flex-wrap: wrap; margin-bottom: 20px; width: 100%; }
                .qd-page-header__title { min-width: 0; flex: 1 1 320px; }
                .qd-title-row { display: flex; align-items: flex-start; gap: 14px; min-width: 0; }
                .qd-back-btn { display: flex; align-items: center; justify-content: center; width: 38px; height: 38px; flex-shrink: 0; margin-top: 2px; background: #fff; border: 1px solid var(--border); border-radius: 8px; color: var(--maroon); cursor: pointer; transition: background 0.15s ease, transform 0.1s ease; }
                .qd-back-btn:hover { background: #f5f3f0; }
                .qd-back-btn:active { transform: translateY(1px); }
                .qd-title-badge-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 6px; min-width: 0; }
                .qd-detail-title { font-size: 28px; font-weight: 700; margin: 0 0 8px; line-height: 1.2; overflow-wrap: break-word; }
                .qd-detail-subtitle { margin: 0; color: var(--text-soft); font-size: 14px; }
                .qd-status-pill { padding: 4px 14px; border-radius: 999px; font-size: 11px; font-weight: 700; letter-spacing: 0.04em; white-space: nowrap; flex-shrink: 0; }
                .qd-page-header__actions { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
                .qd-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; border-radius: 8px; padding: 10px 14px; font-size: 13px; font-weight: 600; border: 1px solid var(--border); cursor: pointer; line-height: 1.3; transition: background 0.15s ease, transform 0.1s ease; white-space: nowrap; }
                .qd-btn:active { transform: translateY(1px); }
                .qd-btn--primary { background: var(--maroon); color: var(--brand-primary-foreground); border-color: var(--maroon); }
                .qd-btn--primary:hover { background: var(--maroon-dark); }

                .qd-main { display: flex; flex-direction: column; gap: 20px; min-width: 0; width: 100%; container-type: inline-size; container-name: qdmain; }
                .qd-bottom-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; align-items: stretch; }

                .qd-card { background: #fff; border: 1px solid var(--border); border-radius: 12px; padding: 20px; width: 100%; min-width: 0; }
                .qd-card__title { display: flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 700; margin: 0 0 14px; color: var(--maroon); }
                .qd-card__title--red { color: var(--maroon); }
                .qd-card__meta { font-size: 13px; color: var(--text-soft); }
                .qd-side-stack { display: flex; flex-direction: column; gap: 20px; min-width: 0; }
                .qd-remarks-card { flex: 1 1 auto; }
                .qd-card.qd-items-card { padding: 0 !important; overflow: hidden; border-radius: 14px; border-color: #F0F0F0; box-shadow: 0 2px 10px rgba(0,0,0,0.06); }
                .qd-history-card { grid-column: 1 / -1; }
                .qd-remarks { margin: 0; color: #555; line-height: 1.7; white-space: pre-line; overflow-wrap: anywhere; max-width: 100%; }


                .qd-notice { display: flex; align-items: flex-start; gap: 8px; font-size: 13px; line-height: 1.5; padding: 12px 14px; border-radius: 8px; border: 1px solid; }
                .qd-notice__icon { flex-shrink: 0; margin-top: 1px; }
                .qd-calc-card .qd-notice { margin-top: 14px; }

                .qd-status-link { display: flex; align-items: center; justify-content: center; gap: 6px; margin-top: 12px; width: 100%; padding: 8px 10px; border-radius: 8px; background: var(--brand-primary); border: 2px solid var(--brand-primary); color: var(--brand-primary-foreground); font-size: 13px; font-weight: 700; text-align: center; text-decoration: none; transition: background 0.15s; box-sizing: border-box; min-height: 36px; }
                .qd-status-link:hover { background: var(--brand-primary-hover); }

                .qd-calc { display: flex; flex-direction: column; }
                .qd-calc__row { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px 8px; padding: 7px 0; font-size: 14px; }
                .qd-calc__row span:first-child { color: var(--text-soft); white-space: nowrap; }
                .qd-calc__row span:last-child { color: var(--text); font-weight: 600; white-space: nowrap; margin-left: auto; }
                .qd-calc__row--total { margin-top: 8px; padding-top: 12px; border-top: 1px solid var(--border); }
                .qd-calc__row--total span:first-child { color: var(--text); font-weight: 700; font-size: 15px; }
                .qd-calc__row--total span:last-child { color: var(--maroon); font-weight: 800; font-size: 19px; }

                .qd-timeline { list-style: none; margin: 0; padding: 0; }
                .qd-timeline__item { position: relative; display: flex; gap: 12px; padding-bottom: 24px; }
                .qd-timeline__item:last-child { padding-bottom: 0; }
                .qd-timeline__marker { width: 20px; height: 20px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center; color: var(--brand-primary-foreground); z-index: 1; }
                .qd-timeline__item--done .qd-timeline__marker { background: var(--maroon); }
                .qd-timeline__item--current .qd-timeline__marker { background: #fff; border: 4px solid var(--maroon); }
                .qd-timeline__dot { width: 6px; height: 6px; border-radius: 50%; background: var(--maroon); }
                .qd-timeline__item--upcoming .qd-timeline__marker { background: #fff; border: 2px solid var(--border); }
                .qd-timeline__line { position: absolute; left: 9px; top: 20px; bottom: -4px; width: 2px; background: var(--border); }
                .qd-timeline__label { font-size: 14px; font-weight: 700; margin: 0; }
                .qd-timeline__item--upcoming .qd-timeline__label, .qd-timeline__item--upcoming .qd-timeline__date { color: var(--text-soft); }
                .qd-timeline__date { font-size: 12px; color: var(--text-soft); margin: 2px 0 0; word-break: break-word; }

                .qd-docs-card { display: flex; flex-direction: column; }
                .qd-doc { display: flex; align-items: center; gap: 12px; border: 1px solid var(--border); border-radius: 10px; padding: 14px 16px; width: 100%; flex-wrap: wrap; }
                .qd-doc__icon { width: 36px; height: 36px; border-radius: 8px; background: #fdeceb; color: var(--maroon); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
                .qd-doc__info { flex: 1; min-width: 120px; display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
                .qd-doc__name { font-size: 14px; font-weight: 600; margin: 0; overflow-wrap: break-word; }
                .qd-doc__meta { font-size: 12px; color: var(--text-soft); margin: 0; flex-shrink: 0; white-space: nowrap; }
                .qd-doc__download { border: none; background: transparent; color: var(--text-soft); cursor: pointer; padding: 6px; border-radius: 6px; flex-shrink: 0; }
                .qd-doc__download:hover { background: #f5f3f0; color: var(--maroon); }

                /* ---------- Responsive breakpoints ---------- */
                @container qdpage (max-width: 768px) {
                    .qd-page-header { align-items: stretch; }
                    .qd-page-header__actions { width: 100%; }
                    .qd-page-header__actions .qd-btn { flex: 1 1 auto; }
                    .qd-detail-title { font-size: 22px; }
                    .qd-card { padding: 16px; }
                }

                @container qdpage (max-width: 480px) {
                    .qd-page { padding: 0 8px; }
                    .qd-title-row { gap: 10px; }
                    .qd-back-btn { width: 34px; height: 34px; }
                    .qd-detail-title { font-size: 18px; }
                    .qd-card { padding: 14px; }
                }

                @container qdmain (max-width: 620px) {
                    .qd-bottom-grid { grid-template-columns: 1fr; }
                }

                @container qdmain (max-width: 480px) {
                    .qd-doc__name { white-space: normal; }
                }
            `}</style>
        </SupplierLayout>
    );
};

export default QuotationDetails;
