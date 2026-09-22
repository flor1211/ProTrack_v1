import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import SupplierLayout from "../../layouts/SupplierLayout";
import { Ban, FileText, Download, Check, Info, ClipboardList, Folder, ArrowLeft, Zap, CheckCircle2, X, Clock } from "lucide-react";

import { getQuotationDetails } from "../../services/supplierQuotationService";

import { useAlert } from "../../contexts/useAlert";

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

                <div className="qd-grid">
                    {/* Left column */}
                    <div className="qd-main">
                        <section className="qd-card qd-items-card">
                            <div className="qd-card__header">
                                <h2 className="qd-card__title">
                                    <ClipboardList size={18} />
                                    Items
                                </h2>
                                <span className="qd-card__meta">Total Items: {quotation.items.length}</span>
                            </div>
                            <div className="qd-table">
                                <div className="qd-table__head">
                                    <span>Item Description</span>
                                    <span className="qd-align-center">Qty</span>
                                    <span className="qd-align-right">Unit Price</span>
                                    <span className="qd-align-right">Total</span>
                                </div>
                                {quotation.items.map((item) => (
                                    <div className="qd-table__row" key={item.item_name}>
                                        <div className="qd-item-desc" data-label="Item Description">
                                            <span className="qd-item-name">{item.item_name}</span>
                                            <span className="qd-item-note">{item.specifications}</span>
                                        </div>
                                        <span className="qd-align-center" data-label="Qty">{item.quantity}</span>
                                        <span className="qd-align-right" data-label="Unit Price">{peso(item.price)}</span>
                                        <span className="qd-align-right qd-item-total" data-label="Total">{peso(item.line_total)}</span>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <div className="qd-bottom-grid">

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
                                    <div className="qd-calc__row qd-calc__row--total">
                                        <span>Grand Total</span>
                                        <span>{peso(quotation.total_amount)}</span>
                                    </div>
                                </div>
                            </section>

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

                                        <p className="qd-doc__name">

                                            Supplier Quotation

                                        </p>

                                        <p className="qd-doc__meta">

                                            PDF Document

                                        </p>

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
                    </div>

                    {/* Right column */}
                    <aside className="qd-side">
                        <section className="qd-card">
                            <span className="qd-label">Submitted On</span>
                            <p className="qd-value">{new Date(quotation.submitted_at).toLocaleDateString()}</p>

                            <span className="qd-label">Quotation Amount</span>
                            <p className="qd-value qd-value--amount">{peso(quotation.total_amount)}</p>

                            {/* Dynamic notice */}
                            <div className="qd-notice" style={{
                                background: notice.bg,
                                borderColor: notice.border,
                                color: notice.color,
                            }}>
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

                        <section className="qd-card">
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
                    </aside>
                </div>
            </div>

            <style>{`
                * { box-sizing: border-box; }
                .qd-page { --maroon: #7a1f2b; --maroon-dark: #5c1620; --cream: #faf8f5; --border: #e7e2dc; --text: #2b2622; --text-soft: #7a736a; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: var(--text); width: 100%; max-width: 100%; margin: 0 auto; padding: 0 16px; container-type: inline-size; container-name: qdpage; }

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
                .qd-btn--ghost { background: #fff; color: var(--text); }
                .qd-btn--ghost:hover { background: #f5f3f0; }
                .qd-btn--primary { background: var(--maroon); color: #fff; border-color: var(--maroon); }
                .qd-btn--primary:hover { background: var(--maroon-dark); }

                .qd-grid { display: grid; grid-template-columns: 1fr 320px; gap: 20px; align-items: start; width: 100%; }
                .qd-main, .qd-side { display: flex; flex-direction: column; gap: 20px; min-width: 0; }
                .qd-main { container-type: inline-size; container-name: qdmain; }
                .qd-bottom-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; align-items: stretch; }

                .qd-card { background: #fff; border: 1px solid var(--border); border-radius: 12px; padding: 20px; width: 100%; min-width: 0; }
                .qd-card__header { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 14px; flex-wrap: wrap; }
                .qd-card__title { display: flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 700; margin: 0 0 14px; color: var(--maroon); }
                .qd-card__title--red { color: var(--maroon); }
                .qd-card__meta { font-size: 13px; color: var(--text-soft); }
                .qd-remarks-card { grid-column: 1 / -1; }
                .qd-remarks { margin: 0; color: #555; line-height: 1.7; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }

                .qd-items-card { padding-bottom: 0; }
                .qd-table { margin: 0 -20px; width: calc(100% + 40px); }
                .qd-table__head, .qd-table__row { display: grid; grid-template-columns: 1fr 70px 110px 110px; gap: 12px; align-items: center; padding: 12px 20px; }
                .qd-table__head { background: var(--maroon); color: #fff; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.03em; margin-bottom: 4px; }
                .qd-table__row { padding: 14px 20px; border-bottom: 1px solid var(--border); font-size: 14px; }
                .qd-table__row:last-child { border-bottom: none; }
                .qd-item-desc { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
                .qd-item-name { font-weight: 600; overflow-wrap: break-word; }
                .qd-item-note { font-size: 12px; color: var(--text-soft); overflow-wrap: break-word; }
                .qd-item-total { font-weight: 700; }
                .qd-align-center { text-align: center; }
                .qd-align-right { text-align: right; }

                .qd-label { display: block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-soft); margin-bottom: 4px; }
                .qd-value { font-size: 15px; font-weight: 600; margin: 0 0 16px; overflow-wrap: break-word; }
                .qd-value--amount { color: var(--maroon); font-size: 20px; font-weight: 800; }
                .qd-notice { display: flex; align-items: flex-start; gap: 8px; font-size: 13px; line-height: 1.5; padding: 12px 14px; border-radius: 8px; border: 1px solid; }
                .qd-notice__icon { flex-shrink: 0; margin-top: 1px; }

                .qd-status-link { display: flex; align-items: center; justify-content: center; gap: 6px; margin-top: 12px; width: 100%; padding: 8px 10px; border-radius: 8px; background: #7a1620; border: 2px solid #7a1620; color: #fff; font-size: 13px; font-weight: 700; text-align: center; text-decoration: none; transition: background 0.15s; box-sizing: border-box; min-height: 36px; }
                .qd-status-link:hover { background: #5e1018; }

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
                .qd-timeline__marker { width: 20px; height: 20px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center; color: #fff; z-index: 1; }
                .qd-timeline__item--done .qd-timeline__marker { background: var(--maroon); }
                .qd-timeline__item--current .qd-timeline__marker { background: #fff; border: 4px solid var(--maroon); }
                .qd-timeline__dot { width: 6px; height: 6px; border-radius: 50%; background: var(--maroon); }
                .qd-timeline__item--upcoming .qd-timeline__marker { background: #fff; border: 2px solid var(--border); }
                .qd-timeline__line { position: absolute; left: 9px; top: 20px; bottom: -4px; width: 2px; background: var(--border); }
                .qd-timeline__label { font-size: 14px; font-weight: 700; margin: 0; }
                .qd-timeline__item--upcoming .qd-timeline__label, .qd-timeline__item--upcoming .qd-timeline__date { color: var(--text-soft); }
                .qd-timeline__date { font-size: 12px; color: var(--text-soft); margin: 2px 0 0; word-break: break-word; }

                .qd-docs-card { display: flex; flex-direction: column; }
                .qd-docs { display: flex; flex-direction: column; gap: 14px; flex: 1; justify-content: center; }
                .qd-doc { display: flex; align-items: center; gap: 12px; border: 1px solid var(--border); border-radius: 10px; padding: 14px 16px; width: 100%; flex-wrap: wrap; }
                .qd-doc__icon { width: 36px; height: 36px; border-radius: 8px; background: #fdeceb; color: var(--maroon); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
                .qd-doc__info { flex: 1; min-width: 120px; display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
                .qd-doc__name { font-size: 14px; font-weight: 600; margin: 0; overflow-wrap: break-word; }
                .qd-doc__meta { font-size: 12px; color: var(--text-soft); margin: 0; flex-shrink: 0; white-space: nowrap; }
                .qd-doc__download { border: none; background: transparent; color: var(--text-soft); cursor: pointer; padding: 6px; border-radius: 6px; flex-shrink: 0; }
                .qd-doc__download:hover { background: #f5f3f0; color: var(--maroon); }

                /* ---------- Responsive breakpoints ---------- */
                /* Container queries are used (not @media) because this component sits
                   next to a sidebar/aside column, so its actual available width is often
                   much narrower than the browser viewport. Media queries were checking the
                   wrong number, which is why the item table was cramming text into ~60px. */

                /* Page-level container: reacts to the width qd-page itself actually has */
                @container qdpage (max-width: 1024px) {
                    .qd-grid { grid-template-columns: 1fr; }
                }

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

                /* Main-column container: reacts to the width qd-main actually has,
                   which shrinks once the 320px aside sits next to it — independent
                   of how wide the overall page is. */
                @container qdmain (max-width: 620px) {
                    .qd-bottom-grid { grid-template-columns: 1fr; }
                }

                /* Below this width, four fixed-ish table columns can't fit legibly,
                   so switch each row to a stacked card instead of shrinking text. */
                @container qdmain (max-width: 480px) {
                    .qd-table { margin: 0 -16px; width: calc(100% + 32px); }

                    .qd-table__head { display: none; }
                    .qd-table__row {
                        grid-template-columns: 1fr 1fr;
                        gap: 8px 12px;
                        padding: 14px 16px;
                        background: var(--cream);
                        border-radius: 8px;
                        margin: 0 16px 10px;
                        border-bottom: none;
                    }
                    .qd-table__row:last-child { margin-bottom: 0; }
                    .qd-item-desc { grid-column: 1 / -1; }
                    .qd-table__row > * { text-align: left !important; }
                    .qd-table__row > [data-label]::before,
                    .qd-item-desc[data-label]::before {
                        content: attr(data-label);
                        display: block;
                        font-size: 10px;
                        font-weight: 700;
                        text-transform: uppercase;
                        letter-spacing: 0.04em;
                        color: var(--text-soft);
                        margin-bottom: 2px;
                    }

                    .qd-value--amount { font-size: 18px; }
                    .qd-doc__name { white-space: normal; }
                }
            `}</style>
        </SupplierLayout>
    );
};

export default QuotationDetails;