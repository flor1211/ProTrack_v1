import { useParams, useNavigate, Link } from "react-router-dom";
import SupplierLayout from "../../layouts/SupplierLayout";
import { Ban, FileText, Download, Check, Info, ClipboardList, Folder, ArrowLeft, Zap, CheckCircle2, X, Clock } from "lucide-react";

const QUOTATION_DATA = {
    "RFQ-2026-001": {
        title: "Office Supplies and Materials",
        agency: "Batangas State University - Lipa",
        status: "UNDER REVIEW",
        submittedOn: "Jun 20, 2026 - 02:15 PM",
        amount: 269500,
        noticeRoute: "/supplier/underreview",
    },
    "RFQ-2026-002": {
        title: "IT Equipment and Accessories",
        agency: "National Power Corporation",
        status: "AWARDED",
        submittedOn: "Jun 15, 2026 - 10:30 AM",
        amount: 616000,
        noticeRoute: "/supplier/awarded",
    },
    "RFQ-2026-003": {
        title: "Janitorial Supplies",
        agency: "Philippine Science High School",
        status: "NOT AWARDED",
        submittedOn: "Jun 10, 2026 - 09:00 AM",
        amount: 134400,
        noticeRoute: "/supplier/notawarded",
    },
    "RFQ-2026-004": {
        title: "Printing Services",
        agency: "City Government of Manila",
        status: "CANCELLED",
        submittedOn: "Jun 8, 2026 - 11:00 AM",
        amount: 89600,
        noticeRoute: null,
    },
};

const STATUS_NOTICE = {
    "UNDER REVIEW": {
        icon: Info,
        color: "#92660a",
        bg: "#fdf0d5",
        border: "#f0d9a8",
        text: "Your quotation is currently under technical review by the procurement officer.",
        label: "UNDER REVIEW",
        pillBg: "#fdf0d5",
        pillColor: "#92660a",
    },
    "AWARDED": {
        icon: CheckCircle2,
        color: "#1a7a45",
        bg: "#e6f9f0",
        border: "#7dd4a8",
        text: "Congratulations! Your quotation has been awarded. The procurement team has selected your proposal.",
        label: "AWARDED",
        pillBg: "#e6f9f0",
        pillColor: "#1a7a45",
    },
    "NOT AWARDED": {
        icon: X,
        color: "#7a1620",
        bg: "#fde8e8",
        border: "#f0a0a0",
        text: "Your quotation was not selected for this requirement. Thank you for participating.",
        label: "NOT AWARDED",
        pillBg: "#fde8e8",
        pillColor: "#7a1620",
    },
    "CANCELLED": {
        icon: Clock,
        color: "#4b5563",
        bg: "#f0f0f0",
        border: "#d1d5db",
        text: "This bidding has been terminated by the agency. No award will be issued for this RFQ.",
        label: "CANCELLED",
        pillBg: "#f0f0f0",
        pillColor: "#4b5563",
    },
};

const QuotationDetails = () => {
    const { quotationId } = useParams();
    const navigate = useNavigate();
    const displayId = quotationId || "RFQ-2026-001";
    const qData = QUOTATION_DATA[displayId] || QUOTATION_DATA["RFQ-2026-001"];
    const notice = STATUS_NOTICE[qData.status];
    const NoticeIcon = notice.icon;

    const items = [
        { name: "Bond Paper A4 70gsm", note: "Paper One Premium Quality", qty: 100, unitPrice: 150.0, total: 15000.0 },
        { name: "Ballpen (Black) Fine Tip", note: "Pilot G-Tec C4 Precise Line", qty: 500, unitPrice: 8.0, total: 4000.0 },
        { name: "Other Office Consumables", note: "Bulk consolidated items", qty: 1, unitPrice: 223500.0, total: 223500.0 },
    ];

    const subtotal = items.reduce((sum, i) => sum + i.total, 0);
    const vat = subtotal * 0.12;
    const deliveryCost = 0;
    const grandTotal = subtotal + vat + deliveryCost;

    const peso = (n) => `₱${n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const documents = [
        { name: "Quotation.pdf", size: "245 KB" },
        { name: "Company Proposal.pdf", size: "512 KB" },
    ];

    const history = [
        { label: "Quotation Submitted", date: qData.submittedOn, status: "done" },
        {
            label: qData.status === "UNDER REVIEW" ? "Under Technical Review"
                : qData.status === "AWARDED" ? "Awarded"
                : qData.status === "NOT AWARDED" ? "Not Awarded"
                : "Cancelled",
            date: qData.status === "UNDER REVIEW" ? "Processing by procurement officer"
                : qData.status === "AWARDED" ? "Jun 25, 2026"
                : qData.status === "NOT AWARDED" ? "Jun 18, 2026"
                : "Jun 8, 2026",
            status: "current",
        },
        {
            label: "Awarding Notification",
            date: qData.status === "UNDER REVIEW" ? "Pending completion of review" : "Completed",
            status: qData.status === "UNDER REVIEW" ? "upcoming" : "done",
        },
    ];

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
                            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "6px" }}>
                                <h1 className="qd-detail-title" style={{ margin: 0 }}>
                                    {`${displayId}: ${qData.title}`}
                                </h1>
                                <span style={{
                                    padding: "4px 14px",
                                    borderRadius: "999px",
                                    fontSize: "11px",
                                    fontWeight: 700,
                                    letterSpacing: "0.04em",
                                    background: notice.pillBg,
                                    color: notice.pillColor,
                                    whiteSpace: "nowrap",
                                    flexShrink: 0,
                                }}>
                                    {notice.label}
                                </span>
                            </div>
                            <p className="qd-detail-subtitle">{qData.agency}</p>
                        </div>
                    </div>
                    </div>
                    <div className="qd-page-header__actions">
                        <button type="button" className="qd-btn qd-btn--ghost">
                            <Ban size={16} />
                            <span>Withdraw Quotation</span>
                        </button>
                        <button type="button" className="qd-btn qd-btn--primary">
                            <FileText size={16} />
                            <span>View RFQ Details</span>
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
                                <span className="qd-card__meta">Total Items: {items.length}</span>
                            </div>
                            <div className="qd-table">
                                <div className="qd-table__head">
                                    <span>Item Description</span>
                                    <span className="qd-align-center">Qty</span>
                                    <span className="qd-align-right">Unit Price</span>
                                    <span className="qd-align-right">Total</span>
                                </div>
                                {items.map((item) => (
                                    <div className="qd-table__row" key={item.name}>
                                        <div className="qd-item-desc">
                                            <span className="qd-item-name">{item.name}</span>
                                            <span className="qd-item-note">{item.note}</span>
                                        </div>
                                        <span className="qd-align-center">{item.qty}</span>
                                        <span className="qd-align-right">{peso(item.unitPrice)}</span>
                                        <span className="qd-align-right qd-item-total">{peso(item.total)}</span>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <div className="qd-bottom-grid">
                            <section className="qd-card qd-calc-card">
                                <h2 className="qd-card__title qd-card__title--red">
                                    <Zap size={18} />
                                    Cost Breakdown
                                </h2>
                                <div className="qd-calc">
                                    <div className="qd-calc__row"><span>Subtotal</span><span>{peso(subtotal)}</span></div>
                                    <div className="qd-calc__row"><span>VAT (12%)</span><span>{peso(vat)}</span></div>
                                    <div className="qd-calc__row"><span>Delivery Cost</span><span>{peso(deliveryCost)}</span></div>
                                    <div className="qd-calc__row qd-calc__row--total"><span>Grand Total</span><span>{peso(grandTotal)}</span></div>
                                </div>
                            </section>

                            <section className="qd-card qd-docs-card">
                                <h2 className="qd-card__title qd-card__title--red">
                                    <Folder size={18} />
                                    Documents
                                </h2>
                                <div className="qd-docs">
                                    {documents.map((doc) => (
                                        <div className="qd-doc" key={doc.name}>
                                            <span className="qd-doc__icon"><FileText size={18} /></span>
                                            <div className="qd-doc__info">
                                                <p className="qd-doc__name">{doc.name}</p>
                                                <p className="qd-doc__meta">PDF • {doc.size}</p>
                                            </div>
                                            <button type="button" className="qd-doc__download" aria-label={`Download ${doc.name}`}>
                                                <Download size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </div>
                    </div>

                    {/* Right column */}
                    <aside className="qd-side">
                        <section className="qd-card">
                            <span className="qd-label">Submitted On</span>
                            <p className="qd-value">{qData.submittedOn}</p>

                            <span className="qd-label">Quotation Amount</span>
                            <p className="qd-value qd-value--amount">{peso(grandTotal)}</p>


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
                            {qData.noticeRoute && (
                                <Link
                                    to={qData.noticeRoute}
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        gap: "6px",
                                        marginTop: "12px",
                                        width: "100%",
                                        padding: "8px 10px",
                                        borderRadius: "8px",
                                        background: "#7a1620",
                                        border: "2px solid #7a1620",
                                        color: "#fff",
                                        fontSize: "13px",
                                        fontWeight: 700,
                                        textAlign: "center",
                                        textDecoration: "none",
                                        transition: "background 0.15s",
                                        boxSizing: "border-box",
                                        minHeight: "36px",
                                    }}
                                    onMouseEnter={e => { e.currentTarget.style.background = "#5e1018"; }}
                                    onMouseLeave={e => { e.currentTarget.style.background = "#7a1620"; }}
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
                .qd-page { --maroon: #7a1f2b; --maroon-dark: #5c1620; --cream: #faf8f5; --border: #e7e2dc; --text: #2b2622; --text-soft: #7a736a; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: var(--text); width: 100%; max-width: 100%; margin: 0 auto; }
                .qd-page-header { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; flex-wrap: wrap; margin-bottom: 20px; width: 100%; }
                .qd-page-header__title { min-width: 0; }
                .qd-title-row { display: flex; align-items: flex-start; gap: 14px; }
                .qd-back-btn { display: flex; align-items: center; justify-content: center; width: 38px; height: 38px; flex-shrink: 0; margin-top: 2px; background: #fff; border: 1px solid var(--border); border-radius: 8px; color: var(--maroon); cursor: pointer; transition: background 0.15s ease, transform 0.1s ease; }
                .qd-back-btn:hover { background: #f5f3f0; }
                .qd-back-btn:active { transform: translateY(1px); }
                .qd-detail-title { font-size: 28px; font-weight: 700; margin: 0 0 8px; line-height: 1.2; }
                .qd-detail-subtitle { margin: 0; color: var(--text-soft); font-size: 14px; }
                .qd-page-header__actions { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
                .qd-btn { display: inline-flex; align-items: center; gap: 8px; border-radius: 8px; padding: 10px 14px; font-size: 13px; font-weight: 600; border: 1px solid var(--border); cursor: pointer; line-height: 1.3; transition: background 0.15s ease, transform 0.1s ease; white-space: nowrap; }
                .qd-btn:active { transform: translateY(1px); }
                .qd-btn--ghost { background: #fff; color: var(--text); }
                .qd-btn--ghost:hover { background: #f5f3f0; }
                .qd-btn--primary { background: var(--maroon); color: #fff; border-color: var(--maroon); }
                .qd-btn--primary:hover { background: var(--maroon-dark); }
                .qd-grid { display: grid; grid-template-columns: 1fr 320px; gap: 20px; align-items: start; width: 100%; }
                @media (max-width: 1024px) { .qd-grid { grid-template-columns: 1fr; } }
                .qd-main, .qd-side { display: flex; flex-direction: column; gap: 20px; }
                .qd-bottom-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; align-items: stretch; }
                @media (max-width: 640px) { .qd-bottom-grid { grid-template-columns: 1fr; } }
                .qd-card { background: #fff; border: 1px solid var(--border); border-radius: 12px; padding: 20px; width: 100%; }
                .qd-card__header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
                .qd-card__title { display: flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 700; margin: 0 0 14px; color: var(--maroon); }
                .qd-card__title--red { color: var(--maroon); }
                .qd-card__meta { font-size: 13px; color: var(--text-soft); }
                .qd-items-card { padding-bottom: 0; }
                .qd-table { margin: 0 -20px; width: calc(100% + 40px); }
                .qd-table__head, .qd-table__row { display: grid; grid-template-columns: 1fr 70px 110px 110px; gap: 12px; align-items: center; padding: 12px 20px; }
                .qd-table__head { background: var(--maroon); color: #fff; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.03em; margin-bottom: 4px; }
                .qd-table__row { padding: 14px 20px; border-bottom: 1px solid var(--border); font-size: 14px; }
                .qd-table__row:last-child { border-bottom: none; }
                .qd-item-desc { display: flex; flex-direction: column; gap: 2px; }
                .qd-item-name { font-weight: 600; }
                .qd-item-note { font-size: 12px; color: var(--text-soft); }
                .qd-item-total { font-weight: 700; }
                .qd-align-center { text-align: center; }
                .qd-align-right { text-align: right; }
                .qd-label { display: block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-soft); margin-bottom: 4px; }
                .qd-value { font-size: 15px; font-weight: 600; margin: 0 0 16px; }
                .qd-value--amount { color: var(--maroon); font-size: 20px; font-weight: 800; }
                .qd-notice { display: flex; align-items: flex-start; gap: 8px; font-size: 13px; line-height: 1.5; padding: 12px 14px; border-radius: 8px; border: 1px solid; }
                .qd-notice__icon { flex-shrink: 0; margin-top: 1px; }
                .qd-calc { display: flex; flex-direction: column; }
                .qd-calc__row { display: flex; justify-content: space-between; padding: 7px 0; font-size: 14px; }
                .qd-calc__row span:first-child { color: var(--text-soft); }
                .qd-calc__row span:last-child { color: var(--text); font-weight: 600; }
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
                .qd-timeline__date { font-size: 12px; color: var(--text-soft); margin: 2px 0 0; }
                .qd-docs-card { display: flex; flex-direction: column; }
                .qd-docs { display: flex; flex-direction: column; gap: 14px; flex: 1; justify-content: center; }
                .qd-doc { display: flex; align-items: center; gap: 12px; border: 1px solid var(--border); border-radius: 10px; padding: 14px 16px; width: 100%; }
                .qd-doc__icon { width: 36px; height: 36px; border-radius: 8px; background: #fdeceb; color: var(--maroon); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
                .qd-doc__info { flex: 1; min-width: 0; display: flex; align-items: baseline; gap: 8px; }
                .qd-doc__name { font-size: 14px; font-weight: 600; margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
                .qd-doc__meta { font-size: 12px; color: var(--text-soft); margin: 0; flex-shrink: 0; white-space: nowrap; }
                .qd-doc__download { border: none; background: transparent; color: var(--text-soft); cursor: pointer; padding: 6px; border-radius: 6px; flex-shrink: 0; }
                .qd-doc__download:hover { background: #f5f3f0; color: var(--maroon); }
            `}</style>
        </SupplierLayout>
    );
};

export default QuotationDetails;