// import { useEffect, useMemo, useState } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import {
//     AlertCircle,
//     ArrowLeft,
//     CalendarClock,
//     CheckCircle2,
//     ClipboardList,
//     FileText,
//     Info,
//     Loader2,
//     ShieldCheck,
//     Users,
// } from "lucide-react";

// import ProcurementStaffLayout from "../../../layouts/ProcurementStaffLayout";
// import ProcurementPageHeader from "../../../components/procurement/ProcurementPageHeader";

// import { getPRDetails } from "../../../services/procurementService";
// import { createRFQ } from "../../../services/rfqService";

// const CRIMSON = "var(--brand-primary)";
// const CRIMSON_DARK = "var(--brand-primary-hover)";
// const INK = "#1A1A1A";
// const MUTED = "#737373";
// const BORDER = "#E7E2DD";
// const SOFT = "#F8F6F3";
// const GREEN = "#1E8E4C";
// const GREEN_SOFT = "#F2FAF5";
// const WARNING = "#9A7200";
// const WARNING_SOFT = "#FFF9E8";
// const PURPLE = "#6B4BA1";
// const PURPLE_SOFT = "#F2ECFA";

// const fontFamily =
//     'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

// const cardStyle = {
//     backgroundColor: "#FFFFFF",
//     border: `1px solid ${BORDER}`,
//     borderRadius: "16px",
//     overflow: "hidden",
// };

// const labelStyle = {
//     display: "block",
//     color: MUTED,
//     fontSize: "10px",
//     fontWeight: 800,
//     letterSpacing: "0.06em",
//     textTransform: "uppercase",
//     marginBottom: "5px",
//     fontFamily,
// };

// const valueStyle = {
//     color: INK,
//     fontSize: "14px",
//     fontWeight: 650,
//     fontFamily,
// };

// const toDateTimeLocal = (date) => {
//     const d = new Date(date);
//     const pad = (n) => String(n).padStart(2, "0");

//     return [
//         `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
//         `${pad(d.getHours())}:${pad(d.getMinutes())}`,
//     ].join("T");
// };

// const normalizeText = (value) =>
//     String(value || "")
//         .trim()
//         .toUpperCase()
//         .replaceAll("-", "_")
//         .replaceAll(" ", "_");

// const CreateStaffRFQ = () => {
//     const navigate = useNavigate();
//     const { id: prId } = useParams();

//     const [purchaseRequest, setPurchaseRequest] = useState(null);
//     const [loading, setLoading] = useState(true);
//     const [creating, setCreating] = useState(false);
//     const [error, setError] = useState("");
//     const [success, setSuccess] = useState("");
//     const [createdRFQ, setCreatedRFQ] = useState(null);

//     const [closingDate, setClosingDate] = useState(() => {
//         const defaultDate = new Date();
//         defaultDate.setDate(defaultDate.getDate() + 7);
//         defaultDate.setHours(10, 0, 0, 0);
//         return toDateTimeLocal(defaultDate);
//     });

//     useEffect(() => {
//         loadPurchaseRequest();
//         // eslint-disable-next-line react-hooks/exhaustive-deps
//     }, [prId]);

//     const loadPurchaseRequest = async () => {
//         try {
//             setLoading(true);
//             setError("");
//             setSuccess("");
//             setCreatedRFQ(null);

//             const response = await getPRDetails(prId);

//             // The API returns { success, data: <PR serializer>, existing_rfq }.
//             // Keep the top-level payload so the existing RFQ is not lost
//             // when extracting the serialized Purchase Request.
//             const payload = response?.data ?? {};
//             const data = payload?.data ?? payload;
//             const existingRFQ =
//                 payload?.existing_rfq ??
//                 data?.existing_rfq ??
//                 data?.rfq ??
//                 null;

//             setPurchaseRequest(data);

//             if (existingRFQ?.id) {
//                 setCreatedRFQ(existingRFQ);

//                 // Keep the existing deadline visible when reopening a draft.
//                 if (existingRFQ.closing_date) {
//                     setClosingDate(toDateTimeLocal(existingRFQ.closing_date));
//                 }
//             }
//         } catch (err) {
//             console.error(err);
//             setError(
//                 err?.response?.data?.message ||
//                 err?.response?.data?.detail ||
//                 "Unable to load the Purchase Request."
//             );
//         } finally {
//             setLoading(false);
//         }
//     };

//     const activity = purchaseRequest?.procurement_activity;
//     const items = purchaseRequest?.items || [];

//     const normalizedMethod = normalizeText(activity?.procurement_method);
//     const normalizedStatus = normalizeText(activity?.status);

//     // Competitive Bidding reuses the existing RFQ draft and supplier-invitation
//     // workflow, while keeping method-specific wording in this screen.
//     const isCompetitiveBidding = ["COMPETITIVE_BIDDING", "BIDDING"].includes(
//         normalizedMethod
//     );
//     const isLimitedSourceBidding = normalizedMethod === "LIMITED_SOURCE_BIDDING";
//     const isCompetitiveDialogue = normalizedMethod === "COMPETITIVE_DIALOGUE";

//     const canCreateRFQMethod = [
//         "SMALL_VALUE_PROCUREMENT",
//         "DIRECT_CONTRACTING",
//         "COMPETITIVE_BIDDING",
//         "BIDDING",
//         "LIMITED_SOURCE_BIDDING",
//         "COMPETITIVE_DIALOGUE",
//     ].includes(normalizedMethod);

//     const canCreate =
//         normalizeText(purchaseRequest?.status) === "APPROVED" &&
//         canCreateRFQMethod &&
//         normalizedStatus === "BAC_IN_PROGRESS" &&
//         (activity?.requires_bac === true ||
//             String(activity?.requires_bac).toLowerCase() === "true") &&
//         !createdRFQ;

//     const grandTotal = useMemo(
//         () =>
//             items.reduce(
//                 (total, item) => total + Number(item?.line_total || 0),
//                 0
//             ),
//         [items]
//     );

//     const formatCurrency = (amount) =>
//         Number(amount || 0).toLocaleString("en-PH", {
//             style: "currency",
//             currency: "PHP",
//         });

//     const formatMethod = (method) => {
//         if (!method) return "-";

//         return String(method)
//             .replaceAll("_", " ")
//             .replace(/\b\w/g, (letter) => letter.toUpperCase());
//     };

//     const formatDate = (date) => {
//         if (!date) return "-";

//         const parsed = new Date(date);
//         if (Number.isNaN(parsed.getTime())) return "-";

//         return parsed.toLocaleString("en-PH", {
//             year: "numeric",
//             month: "long",
//             day: "numeric",
//             hour: "2-digit",
//             minute: "2-digit",
//         });
//     };

//     const getMinClosingDate = () => toDateTimeLocal(new Date());

//     const handleCreateRFQ = async () => {
//         if (!canCreate || !closingDate || creating) return;

//         const selectedDate = new Date(closingDate);

//         if (Number.isNaN(selectedDate.getTime())) {
//             setError("Please enter a valid RFQ closing date.");
//             return;
//         }

//         if (selectedDate <= new Date()) {
//             setError("The RFQ closing date must be in the future.");
//             return;
//         }

//         const confirmed = window.confirm(
//             `${isCompetitiveBidding ? "Create the bidding draft" : "Create the RFQ"} for ${purchaseRequest?.pr_number || "this Purchase Request"
//             }?\n\nThe draft will be created in DRAFT status. You can then continue to supplier invitations.`
//         );

//         if (!confirmed) return;

//         try {
//             setCreating(true);
//             setError("");
//             setSuccess("");

//             const response = await createRFQ(prId, {
//                 closing_date: selectedDate.toISOString(),
//             });

//             const payload = response?.data;
//             const data = payload?.data ?? {};
//             const rfq = data?.rfq ?? data;

//             setCreatedRFQ(rfq);
//             setSuccess(
//                 payload?.message || "RFQ draft created successfully."
//             );
//         } catch (err) {
//             console.error(err);
//             setError(
//                 err?.response?.data?.message ||
//                 err?.response?.data?.detail ||
//                 "Unable to create the RFQ draft."
//             );
//         } finally {
//             setCreating(false);
//         }
//     };

//     const handleContinue = () => {
//         if (!createdRFQ?.id) return;
//         navigate(`/staff/rfq/${createdRFQ.id}`);
//     };

//     if (loading) {
//         return (
//             <ProcurementStaffLayout>
//                 <ProcurementPageHeader
//                     title={isCompetitiveBidding ? "Create Bidding Draft" : isLimitedSourceBidding ? "Create Limited Source Bidding Draft" : isCompetitiveDialogue ? "Create Competitive Dialogue Draft" : "Create RFQ"}
//                     subtitle={isCompetitiveBidding ? "Prepare the Competitive Bidding draft." : isLimitedSourceBidding ? "Prepare the Limited Source Bidding draft before inviting selected suppliers." : isCompetitiveDialogue ? "Prepare the Competitive Dialogue draft before inviting suppliers." : "Preparing the Request for Quotation."}
//                 />

//                 <div
//                     style={{
//                         ...cardStyle,
//                         padding: "56px 24px",
//                         textAlign: "center",
//                         marginTop: "8px",
//                     }}
//                 >
//                     <Loader2
//                         size={28}
//                         color={CRIMSON}
//                         style={{
//                             animation: "spin 1s linear infinite",
//                             marginBottom: "12px",
//                         }}
//                     />
//                     <div
//                         style={{
//                             color: INK,
//                             fontWeight: 700,
//                             fontFamily,
//                         }}
//                     >
//                         Loading Purchase Request
//                     </div>
//                     <div
//                         style={{
//                             color: MUTED,
//                             fontSize: "13px",
//                             marginTop: "4px",
//                             fontFamily,
//                         }}
//                     >
//                         Preparing the information needed for the RFQ draft.
//                     </div>
//                 </div>

//                 <style>{`
//                     @keyframes spin {
//                         from { transform: rotate(0deg); }
//                         to { transform: rotate(360deg); }
//                     }
//                 `}</style>
//             </ProcurementStaffLayout>
//         );
//     }

//     if (error && !purchaseRequest) {
//         return (
//             <ProcurementStaffLayout>
//                 <ProcurementPageHeader
//                     title={isCompetitiveBidding ? "Create Bidding Draft" : isLimitedSourceBidding ? "Create Limited Source Bidding Draft" : isCompetitiveDialogue ? "Create Competitive Dialogue Draft" : "Create RFQ"}
//                     subtitle={isCompetitiveBidding ? "Competitive Bidding" : isLimitedSourceBidding ? "Limited Source Bidding" : isCompetitiveDialogue ? "Competitive Dialogue" : "Request for Quotation"}
//                 />

//                 <div
//                     className="alert d-flex align-items-start gap-2"
//                     style={{
//                         backgroundColor: "#FCE6E6",
//                         border: "1px solid #F1C8C8",
//                         color: "#A42B2B",
//                         fontFamily,
//                     }}
//                 >
//                     <AlertCircle size={18} style={{ marginTop: "2px" }} />
//                     <span>{error}</span>
//                 </div>

//                 <button
//                     type="button"
//                     className="btn btn-link text-decoration-none px-0"
//                     onClick={() => navigate(`/staff/pr/${prId}`)}
//                     style={{
//                         color: CRIMSON,
//                         fontWeight: 700,
//                         fontFamily,
//                     }}
//                 >
//                     <ArrowLeft size={16} className="me-1" />
//                     Back to Purchase Request
//                 </button>
//             </ProcurementStaffLayout>
//         );
//     }

//     const isReady = canCreate || Boolean(createdRFQ);

//     return (
//         <ProcurementStaffLayout>
//             <ProcurementPageHeader
//                 title={isCompetitiveBidding ? "Create Bidding Draft" : isLimitedSourceBidding ? "Create Limited Source Bidding Draft" : isCompetitiveDialogue ? "Create Competitive Dialogue Draft" : "Create Request for Quotation"}
//                 subtitle={isCompetitiveBidding ? "Prepare the bidding draft before supplier invitations." : isLimitedSourceBidding ? "Prepare the draft before inviting selected suppliers." : isCompetitiveDialogue ? "Prepare the draft before supplier invitations." : "Prepare the RFQ draft before supplier invitations."}
//             />

//             <div
//                 style={{
//                     display: "flex",
//                     justifyContent: "space-between",
//                     alignItems: "center",
//                     gap: "12px",
//                     flexWrap: "wrap",
//                     marginBottom: "16px",
//                 }}
//             >
//                 <button
//                     type="button"
//                     className="btn btn-link text-decoration-none px-0"
//                     onClick={() => navigate(`/staff/pr/${prId}`)}
//                     style={{
//                         color: CRIMSON,
//                         fontWeight: 700,
//                         fontFamily,
//                     }}
//                 >
//                     <ArrowLeft size={16} className="me-1" />
//                     Back to Purchase Request
//                 </button>

//                 <div
//                     style={{
//                         display: "inline-flex",
//                         alignItems: "center",
//                         gap: "7px",
//                         padding: "7px 11px",
//                         borderRadius: "20px",
//                         backgroundColor: PURPLE_SOFT,
//                         color: PURPLE,
//                         fontSize: "11px",
//                         fontWeight: 800,
//                         letterSpacing: "0.02em",
//                         fontFamily,
//                     }}
//                 >
//                     <ShieldCheck size={14} />
//                     BAC Processing
//                 </div>
//             </div>

//             {error && (
//                 <div
//                     className="alert d-flex align-items-start gap-2"
//                     style={{
//                         backgroundColor: "#FCE6E6",
//                         border: "1px solid #F1C8C8",
//                         color: "#A42B2B",
//                         fontFamily,
//                     }}
//                 >
//                     <AlertCircle size={18} style={{ marginTop: "2px" }} />
//                     <span>{error}</span>
//                 </div>
//             )}

//             {success && (
//                 <div
//                     className="alert d-flex align-items-start gap-2"
//                     style={{
//                         backgroundColor: GREEN_SOFT,
//                         border: "1px solid #CBE8D6",
//                         color: "#1E6F3C",
//                         fontFamily,
//                     }}
//                 >
//                     <CheckCircle2 size={18} style={{ marginTop: "2px" }} />
//                     <span>{success}</span>
//                 </div>
//             )}

//             {/* Workflow steps */}
//             <div style={{ ...cardStyle, marginBottom: "16px" }}>
//                 <div style={{ padding: "18px 20px" }}>
//                     <div
//                         style={{
//                             display: "grid",
//                             gridTemplateColumns:
//                                 "repeat(3, minmax(0, 1fr))",
//                             gap: "10px",
//                         }}
//                     >
//                         {[
//                             {
//                                 number: "01",
//                                 title: "Prepare RFQ",
//                                 description: "Set submission deadline",
//                                 active: !createdRFQ,
//                                 done: Boolean(createdRFQ),
//                                 icon: FileText,
//                             },
//                             {
//                                 number: "02",
//                                 title: "Invite Suppliers",
//                                 description: "Select verified suppliers",
//                                 active: Boolean(createdRFQ),
//                                 done: false,
//                                 icon: Users,
//                             },
//                             {
//                                 number: "03",
//                                 title: "BAC Publication",
//                                 description: "BAC publishes the RFQ",
//                                 active: false,
//                                 done: false,
//                                 icon: ShieldCheck,
//                             },
//                         ].map((step) => {
//                             const Icon = step.icon;

//                             return (
//                                 <div
//                                     key={step.number}
//                                     style={{
//                                         minWidth: 0,
//                                         padding: "13px",
//                                         borderRadius: "12px",
//                                         border: `1px solid ${step.active || step.done
//                                             ? step.done
//                                                 ? "#CBE8D6"
//                                                 : "#E6CACA"
//                                             : BORDER
//                                             }`,
//                                         backgroundColor: step.done
//                                             ? GREEN_SOFT
//                                             : step.active
//                                                 ? "#FFF8F7"
//                                                 : SOFT,
//                                     }}
//                                 >
//                                     <div
//                                         style={{
//                                             display: "flex",
//                                             alignItems: "center",
//                                             gap: "9px",
//                                         }}
//                                     >
//                                         <div
//                                             style={{
//                                                 width: "30px",
//                                                 height: "30px",
//                                                 borderRadius: "9px",
//                                                 display: "flex",
//                                                 alignItems: "center",
//                                                 justifyContent: "center",
//                                                 flexShrink: 0,
//                                                 backgroundColor: step.done
//                                                     ? GREEN
//                                                     : step.active
//                                                         ? CRIMSON
//                                                         : "#DDD8D2",
//                                                 color: "#FFFFFF",
//                                             }}
//                                         >
//                                             {step.done ? (
//                                                 <CheckCircle2 size={16} />
//                                             ) : (
//                                                 <Icon size={15} />
//                                             )}
//                                         </div>

//                                         <div style={{ minWidth: 0 }}>
//                                             <div
//                                                 style={{
//                                                     fontSize: "12px",
//                                                     fontWeight: 800,
//                                                     color: INK,
//                                                     fontFamily,
//                                                 }}
//                                             >
//                                                 {step.number} · {step.title}
//                                             </div>
//                                             <div
//                                                 style={{
//                                                     marginTop: "2px",
//                                                     color: MUTED,
//                                                     fontSize: "11px",
//                                                     fontFamily,
//                                                 }}
//                                             >
//                                                 {step.description}
//                                             </div>
//                                         </div>
//                                     </div>
//                                 </div>
//                             );
//                         })}
//                     </div>
//                 </div>
//             </div>

//             {/* PR summary */}
//             <div style={{ ...cardStyle, marginBottom: "16px" }}>
//                 <div
//                     style={{
//                         padding: "15px 20px",
//                         borderBottom: `1px solid ${BORDER}`,
//                         display: "flex",
//                         alignItems: "center",
//                         justifyContent: "space-between",
//                         gap: "12px",
//                         flexWrap: "wrap",
//                     }}
//                 >
//                     <div>
//                         <div
//                             style={{
//                                 display: "flex",
//                                 alignItems: "center",
//                                 gap: "8px",
//                             }}
//                         >
//                             <ClipboardList size={18} color={CRIMSON} />
//                             <h5
//                                 className="mb-0"
//                                 style={{
//                                     color: CRIMSON,
//                                     fontWeight: 800,
//                                     fontSize: "15px",
//                                     fontFamily,
//                                 }}
//                             >
//                                 Purchase Request
//                             </h5>
//                         </div>

//                         <div
//                             style={{
//                                 color: MUTED,
//                                 fontSize: "12px",
//                                 marginTop: "3px",
//                                 fontFamily,
//                             }}
//                         >
//                             RFQ information is based on this approved request.
//                         </div>
//                     </div>

//                     {purchaseRequest?.status === "APPROVED" && (
//                         <span
//                             style={{
//                                 padding: "6px 10px",
//                                 borderRadius: "20px",
//                                 backgroundColor: GREEN_SOFT,
//                                 color: GREEN,
//                                 fontSize: "10px",
//                                 fontWeight: 800,
//                                 textTransform: "uppercase",
//                                 letterSpacing: "0.04em",
//                                 fontFamily,
//                             }}
//                         >
//                             Approved PR
//                         </span>
//                     )}
//                 </div>

//                 <div style={{ padding: "20px" }}>
//                     <div className="row g-4">
//                         <div className="col-md-4">
//                             <span style={labelStyle}>PR Number</span>
//                             <div style={valueStyle}>
//                                 {purchaseRequest?.pr_number || "-"}
//                             </div>
//                         </div>

//                         <div className="col-md-4">
//                             <span style={labelStyle}>Department</span>
//                             <div style={valueStyle}>
//                                 {purchaseRequest?.department_name || "-"}
//                             </div>
//                         </div>

//                         <div className="col-md-4">
//                             <span style={labelStyle}>PR Amount</span>
//                             <div
//                                 style={{
//                                     ...valueStyle,
//                                     color: CRIMSON,
//                                     fontSize: "16px",
//                                 }}
//                             >
//                                 {formatCurrency(
//                                     purchaseRequest?.total_amount
//                                 )}
//                             </div>
//                         </div>

//                         <div className="col-md-4">
//                             <span style={labelStyle}>Procurement Method</span>
//                             <div style={valueStyle}>
//                                 {formatMethod(
//                                     activity?.procurement_method
//                                 )}
//                             </div>
//                         </div>

//                         <div className="col-md-4">
//                             <span style={labelStyle}>BAC Requirement</span>
//                             <div style={valueStyle}>Required</div>
//                         </div>

//                         <div className="col-md-4">
//                             <span style={labelStyle}>Activity Status</span>
//                             <span
//                                 style={{
//                                     display: "inline-flex",
//                                     alignItems: "center",
//                                     gap: "6px",
//                                     padding: "6px 10px",
//                                     borderRadius: "20px",
//                                     backgroundColor: PURPLE_SOFT,
//                                     color: PURPLE,
//                                     fontSize: "10px",
//                                     fontWeight: 800,
//                                     textTransform: "uppercase",
//                                     letterSpacing: "0.03em",
//                                     fontFamily,
//                                 }}
//                             >
//                                 <CheckCircle2 size={13} />
//                                 BAC Processing
//                             </span>
//                         </div>
//                     </div>

//                     <div
//                         style={{
//                             marginTop: "18px",
//                             padding: "14px 15px",
//                             borderRadius: "11px",
//                             backgroundColor: SOFT,
//                             border: `1px solid ${BORDER}`,
//                         }}
//                     >
//                         <span style={labelStyle}>Purpose</span>
//                         <div
//                             style={{
//                                 color: INK,
//                                 fontSize: "13.5px",
//                                 lineHeight: 1.65,
//                                 fontWeight: 550,
//                                 fontFamily,
//                             }}
//                         >
//                             {purchaseRequest?.purpose || "-"}
//                         </div>
//                     </div>
//                 </div>
//             </div>

//             {/* RFQ configuration */}
//             <div
//                 className="row g-3"
//                 style={{ marginBottom: "16px" }}
//             >
//                 <div className="col-lg-8">
//                     <div style={cardStyle}>
//                         <div
//                             style={{
//                                 padding: "15px 20px",
//                                 borderBottom: `1px solid ${BORDER}`,
//                             }}
//                         >
//                             <div
//                                 style={{
//                                     display: "flex",
//                                     alignItems: "center",
//                                     gap: "8px",
//                                 }}
//                             >
//                                 <CalendarClock size={18} color={CRIMSON} />
//                                 <h5
//                                     className="mb-0"
//                                     style={{
//                                         color: CRIMSON,
//                                         fontWeight: 800,
//                                         fontSize: "15px",
//                                         fontFamily,
//                                     }}
//                                 >
//                                     {isCompetitiveBidding ? "Bidding Draft Configuration" : isLimitedSourceBidding ? "Limited Source Bidding Configuration" : isCompetitiveDialogue ? "Competitive Dialogue Configuration" : "RFQ Configuration"}
//                                 </h5>
//                             </div>
//                         </div>

//                         <div style={{ padding: "20px" }}>
//                             <div
//                                 style={{
//                                     padding: "14px 15px",
//                                     borderRadius: "11px",
//                                     backgroundColor: "#FBFAF9",
//                                     border: `1px solid ${BORDER}`,
//                                     marginBottom: "18px",
//                                 }}
//                             >
//                                 <span style={labelStyle}>RFQ Title</span>
//                                 <div
//                                     style={{
//                                         color: INK,
//                                         fontSize: "15px",
//                                         fontWeight: 750,
//                                         fontFamily,
//                                     }}
//                                 >
//                                     RFQ - {purchaseRequest?.pr_number || "-"}
//                                 </div>
//                                 <div
//                                     style={{
//                                         marginTop: "4px",
//                                         color: MUTED,
//                                         fontSize: "12px",
//                                         lineHeight: 1.5,
//                                         fontFamily,
//                                     }}
//                                 >
//                                     The RFQ title and description are generated
//                                     from the approved Purchase Request.
//                                 </div>
//                             </div>

//                             <label
//                                 htmlFor="closingDate"
//                                 style={labelStyle}
//                             >
//                                 Closing Date & Time
//                             </label>

//                             <input
//                                 id="closingDate"
//                                 type="datetime-local"
//                                 className="form-control"
//                                 value={closingDate}
//                                 min={getMinClosingDate()}
//                                 onChange={(e) => {
//                                     setClosingDate(e.target.value);
//                                     setError("");
//                                 }}
//                                 disabled={!canCreate || creating}
//                                 style={{
//                                     height: "46px",
//                                     borderRadius: "9px",
//                                     borderColor: BORDER,
//                                     fontFamily,
//                                 }}
//                             />

//                             <div
//                                 style={{
//                                     display: "flex",
//                                     alignItems: "flex-start",
//                                     gap: "7px",
//                                     marginTop: "9px",
//                                     color: MUTED,
//                                     fontSize: "12px",
//                                     lineHeight: 1.5,
//                                     fontFamily,
//                                 }}
//                             >
//                                 <Info size={14} style={{ marginTop: "2px" }} />
//                                 <span>
//                                     Suppliers can submit quotations until this
//                                     date and time.
//                                 </span>
//                             </div>

//                             {createdRFQ?.closing_date && (
//                                 <div
//                                     style={{
//                                         marginTop: "16px",
//                                         padding: "11px 13px",
//                                         borderRadius: "9px",
//                                         backgroundColor: GREEN_SOFT,
//                                         border: "1px solid #CBE8D6",
//                                         color: "#23663B",
//                                         fontSize: "12px",
//                                         fontFamily,
//                                     }}
//                                 >
//                                     <strong>Closing date:</strong>{" "}
//                                     {formatDate(createdRFQ.closing_date)}
//                                 </div>
//                             )}
//                         </div>
//                     </div>
//                 </div>

//                 <div className="col-lg-4">
//                     <div
//                         style={{
//                             ...cardStyle,
//                             height: "100%",
//                         }}
//                     >
//                         <div
//                             style={{
//                                 padding: "15px 18px",
//                                 borderBottom: `1px solid ${BORDER}`,
//                             }}
//                         >
//                             <h5
//                                 className="mb-0"
//                                 style={{
//                                     color: CRIMSON,
//                                     fontWeight: 800,
//                                     fontSize: "15px",
//                                     fontFamily,
//                                 }}
//                             >
//                                 What happens next?
//                             </h5>
//                         </div>

//                         <div style={{ padding: "18px" }}>
//                             <div
//                                 style={{
//                                     display: "grid",
//                                     gap: "12px",
//                                 }}
//                             >
//                                 {[
//                                     {
//                                         icon: FileText,
//                                         title: "RFQ Draft",
//                                         text: "This step creates the RFQ record only. It is not yet published.",
//                                     },
//                                     {
//                                         icon: Users,
//                                         title: "Supplier Invitations",
//                                         text: "Next, select verified suppliers who will receive the RFQ.",
//                                     },
//                                     {
//                                         icon: ShieldCheck,
//                                         title: "BAC Publication",
//                                         text: "BAC will publish the completed RFQ for quotation submission.",
//                                     },
//                                 ].map((item, index) => {
//                                     const Icon = item.icon;

//                                     return (
//                                         <div
//                                             key={item.title}
//                                             style={{
//                                                 display: "flex",
//                                                 alignItems: "flex-start",
//                                                 gap: "10px",
//                                             }}
//                                         >
//                                             <div
//                                                 style={{
//                                                     width: "28px",
//                                                     height: "28px",
//                                                     borderRadius: "8px",
//                                                     backgroundColor:
//                                                         index === 0
//                                                             ? "#F8EDED"
//                                                             : SOFT,
//                                                     color:
//                                                         index === 0
//                                                             ? CRIMSON
//                                                             : MUTED,
//                                                     display: "flex",
//                                                     alignItems: "center",
//                                                     justifyContent: "center",
//                                                     flexShrink: 0,
//                                                 }}
//                                             >
//                                                 <Icon size={14} />
//                                             </div>

//                                             <div>
//                                                 <div
//                                                     style={{
//                                                         color: INK,
//                                                         fontSize: "12.5px",
//                                                         fontWeight: 750,
//                                                         fontFamily,
//                                                     }}
//                                                 >
//                                                     {item.title}
//                                                 </div>
//                                                 <div
//                                                     style={{
//                                                         marginTop: "2px",
//                                                         color: MUTED,
//                                                         fontSize: "11.5px",
//                                                         lineHeight: 1.5,
//                                                         fontFamily,
//                                                     }}
//                                                 >
//                                                     {item.text}
//                                                 </div>
//                                             </div>
//                                         </div>
//                                     );
//                                 })}
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             </div>

//             {/* Items */}
//             <div style={{ ...cardStyle, marginBottom: "16px" }}>
//                 <div
//                     style={{
//                         padding: "15px 20px",
//                         borderBottom: `1px solid ${BORDER}`,
//                         display: "flex",
//                         justifyContent: "space-between",
//                         alignItems: "center",
//                         gap: "10px",
//                         flexWrap: "wrap",
//                     }}
//                 >
//                     <div>
//                         <h5
//                             className="mb-0"
//                             style={{
//                                 color: CRIMSON,
//                                 fontWeight: 800,
//                                 fontSize: "15px",
//                                 fontFamily,
//                             }}
//                         >
//                             Procurement Items
//                         </h5>
//                         <div
//                             style={{
//                                 color: MUTED,
//                                 fontSize: "12px",
//                                 marginTop: "3px",
//                                 fontFamily,
//                             }}
//                         >
//                             These items are carried over from the approved PR.
//                         </div>
//                     </div>

//                     <span
//                         style={{
//                             padding: "6px 10px",
//                             borderRadius: "20px",
//                             backgroundColor: SOFT,
//                             border: `1px solid ${BORDER}`,
//                             color: MUTED,
//                             fontSize: "10px",
//                             fontWeight: 800,
//                             fontFamily,
//                         }}
//                     >
//                         {items.length} {items.length === 1 ? "Item" : "Items"}
//                     </span>
//                 </div>

//                 <div className="table-responsive">
//                     <table className="table align-middle mb-0">
//                         <thead>
//                             <tr>
//                                 {[
//                                     "Item",
//                                     "Specification",
//                                     "Qty",
//                                     "Unit",
//                                     "Unit Cost",
//                                     "Total",
//                                 ].map((heading, index) => (
//                                     <th
//                                         key={heading}
//                                         className={`small text-uppercase ${index === 2
//                                             ? "text-center"
//                                             : index >= 4
//                                                 ? "text-end"
//                                                 : ""
//                                             }`}
//                                         style={{
//                                             backgroundColor: CRIMSON,
//                                             color: "#FFFFFF",
//                                             padding: "11px 14px",
//                                             whiteSpace: "nowrap",
//                                         }}
//                                     >
//                                         {heading}
//                                     </th>
//                                 ))}
//                             </tr>
//                         </thead>

//                         <tbody>
//                             {items.length === 0 ? (
//                                 <tr>
//                                     <td
//                                         colSpan="6"
//                                         className="text-center"
//                                         style={{
//                                             padding: "40px 18px",
//                                             color: MUTED,
//                                             fontFamily,
//                                         }}
//                                     >
//                                         No procurement items found.
//                                     </td>
//                                 </tr>
//                             ) : (
//                                 items.map((item) => (
//                                     <tr key={item.id}>
//                                         <td
//                                             style={{
//                                                 padding: "12px 14px",
//                                                 fontWeight: 700,
//                                                 color: INK,
//                                                 minWidth: "180px",
//                                                 fontFamily,
//                                             }}
//                                         >
//                                             {item.item_name || "-"}
//                                         </td>
//                                         <td
//                                             style={{
//                                                 padding: "12px 14px",
//                                                 color: "#4A4A4A",
//                                                 fontSize: "12px",
//                                                 minWidth: "220px",
//                                                 lineHeight: 1.45,
//                                                 fontFamily,
//                                             }}
//                                         >
//                                             {item.specification || "-"}
//                                         </td>
//                                         <td
//                                             className="text-center"
//                                             style={{
//                                                 padding: "12px 14px",
//                                                 fontFamily,
//                                             }}
//                                         >
//                                             {item.quantity ?? "-"}
//                                         </td>
//                                         <td
//                                             style={{
//                                                 padding: "12px 14px",
//                                                 fontFamily,
//                                             }}
//                                         >
//                                             {item.unit || "-"}
//                                         </td>
//                                         <td
//                                             className="text-end"
//                                             style={{
//                                                 padding: "12px 14px",
//                                                 whiteSpace: "nowrap",
//                                                 fontFamily,
//                                             }}
//                                         >
//                                             {formatCurrency(item.unit_cost)}
//                                         </td>
//                                         <td
//                                             className="text-end"
//                                             style={{
//                                                 padding: "12px 14px",
//                                                 whiteSpace: "nowrap",
//                                                 fontWeight: 750,
//                                                 fontFamily,
//                                             }}
//                                         >
//                                             {formatCurrency(item.line_total)}
//                                         </td>
//                                     </tr>
//                                 ))
//                             )}
//                         </tbody>

//                         <tfoot>
//                             <tr>
//                                 <td
//                                     colSpan="5"
//                                     className="text-end"
//                                     style={{
//                                         padding: "15px 18px",
//                                         fontWeight: 800,
//                                         fontFamily,
//                                     }}
//                                 >
//                                     Grand Total
//                                 </td>
//                                 <td
//                                     className="text-end"
//                                     style={{
//                                         padding: "15px 18px",
//                                         fontWeight: 850,
//                                         color: CRIMSON,
//                                         fontSize: "16px",
//                                         whiteSpace: "nowrap",
//                                         fontFamily,
//                                     }}
//                                 >
//                                     {formatCurrency(grandTotal)}
//                                 </td>
//                             </tr>
//                         </tfoot>
//                     </table>
//                 </div>
//             </div>

//             {/* Bottom action */}
//             <div
//                 style={{
//                     ...cardStyle,
//                     position: "sticky",
//                     bottom: "16px",
//                     zIndex: 10,
//                     boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
//                 }}
//             >
//                 <div
//                     style={{
//                         padding: "15px 18px",
//                         display: "flex",
//                         justifyContent: "space-between",
//                         alignItems: "center",
//                         gap: "14px",
//                         flexWrap: "wrap",
//                     }}
//                 >
//                     <div>
//                         {createdRFQ ? (
//                             <>
//                                 <div
//                                     style={{
//                                         display: "flex",
//                                         alignItems: "center",
//                                         gap: "7px",
//                                         color: GREEN,
//                                         fontWeight: 800,
//                                         fontSize: "13px",
//                                         fontFamily,
//                                     }}
//                                 >
//                                     <CheckCircle2 size={17} />
//                                     {isCompetitiveBidding ? "Bidding draft available" : isLimitedSourceBidding ? "Limited Source Bidding draft available" : isCompetitiveDialogue ? "Competitive Dialogue draft available" : "RFQ draft available"}
//                                     {createdRFQ?.rfq_number
//                                         ? ` · ${createdRFQ.rfq_number}`
//                                         : ""}
//                                 </div>
//                                 <div
//                                     style={{
//                                         color: MUTED,
//                                         fontSize: "11.5px",
//                                         marginTop: "3px",
//                                         fontFamily,
//                                     }}
//                                 >
//                                     {isCompetitiveBidding
//                                         ? "Continue to supplier invitations for this existing bidding draft."
//                                         : isLimitedSourceBidding
//                                             ? "Continue to invite the selected eligible suppliers for this draft."
//                                             : "Continue to supplier invitations for this existing RFQ draft."}
//                                 </div>
//                             </>
//                         ) : (
//                             <>
//                                 <div
//                                     style={{
//                                         color: INK,
//                                         fontWeight: 750,
//                                         fontSize: "13px",
//                                         fontFamily,
//                                     }}
//                                 >
//                                     Ready to create the RFQ draft?
//                                 </div>
//                                 <div
//                                     style={{
//                                         color: MUTED,
//                                         fontSize: "11.5px",
//                                         marginTop: "3px",
//                                         fontFamily,
//                                     }}
//                                 >
//                                     The RFQ will remain in DRAFT status until BAC
//                                     publishes it.
//                                 </div>
//                             </>
//                         )}
//                     </div>

//                     <div
//                         style={{
//                             display: "flex",
//                             gap: "8px",
//                             flexWrap: "wrap",
//                             justifyContent: "flex-end",
//                         }}
//                     >
//                         {createdRFQ ? (
//                             <button
//                                 type="button"
//                                 className="btn"
//                                 onClick={handleContinue}
//                                 style={{
//                                     border: "none",
//                                     borderRadius: "9px",
//                                     backgroundColor: CRIMSON,
//                                     color: "#FFFFFF",
//                                     padding: "11px 17px",
//                                     fontSize: "13px",
//                                     fontWeight: 800,
//                                     fontFamily,
//                                     display: "inline-flex",
//                                     alignItems: "center",
//                                     gap: "8px",
//                                 }}
//                             >
//                                 <Users size={16} />
//                                 Continue to Supplier Invitations
//                             </button>
//                         ) : (
//                             <button
//                                 type="button"
//                                 className="btn"
//                                 onClick={handleCreateRFQ}
//                                 disabled={!isReady || creating}
//                                 style={{
//                                     border: "none",
//                                     borderRadius: "9px",
//                                     backgroundColor: CRIMSON,
//                                     color: "#FFFFFF",
//                                     padding: "11px 18px",
//                                     fontSize: "13px",
//                                     fontWeight: 800,
//                                     fontFamily,
//                                     display: "inline-flex",
//                                     alignItems: "center",
//                                     gap: "8px",
//                                     opacity:
//                                         !isReady || creating ? 0.6 : 1,
//                                     cursor:
//                                         !isReady || creating
//                                             ? "not-allowed"
//                                             : "pointer",
//                                 }}
//                             >
//                                 {creating ? (
//                                     <>
//                                         <Loader2
//                                             size={16}
//                                             style={{
//                                                 animation:
//                                                     "spin 1s linear infinite",
//                                             }}
//                                         />
//                                         Creating RFQ...
//                                     </>
//                                 ) : (
//                                     <>
//                                         <FileText size={16} />
//                                         Create RFQ Draft
//                                     </>
//                                 )}
//                             </button>
//                         )}
//                     </div>
//                 </div>
//             </div>

//             {!canCreate && !createdRFQ && (
//                 <div
//                     style={{
//                         marginTop: "12px",
//                         padding: "11px 13px",
//                         borderRadius: "9px",
//                         backgroundColor: WARNING_SOFT,
//                         border: "1px solid #F0E0AC",
//                         color: WARNING,
//                         fontSize: "11.5px",
//                         lineHeight: 1.5,
//                         fontFamily,
//                     }}
//                 >
//                     <strong>RFQ creation is currently unavailable.</strong>{" "}
//                     This Purchase Request must be approved, use a supported RFQ-based
//                     procurement method, require BAC, and be in BAC Processing.
//                 </div>
//             )}

//             <style>{`
//                 @keyframes spin {
//                     from { transform: rotate(0deg); }
//                     to { transform: rotate(360deg); }
//                 }

//                 @media (max-width: 768px) {
//                     .staff-rfq-action {
//                         position: static !important;
//                     }
//                 }
//             `}</style>
//         </ProcurementStaffLayout>
//     );
// };

// export default CreateStaffRFQ;

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";

import {
    getAvailablePurchaseRequests,
    getRFQPreview,
    createRFQ,
} from "../../../services/rfqService";

/* Route of the Head RFQ list page. Change here if your route differs. */
const RFQ_LIST_ROUTE = "/staff/rfq";

/* ---------- Design tokens (same as RFQDetails) ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    /* ---------- KPI cards ---------- */
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: "16px",
        marginTop: "8px",
        marginBottom: "16px",
    },
    statCard: {
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        padding: "18px 20px",
    },
    statHeader: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        marginBottom: "14px",
    },
    statLabel: {
        fontSize: "12px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: CRIMSON,
        margin: 0,
        fontFamily,
    },
    statValueRow: {
        display: "flex",
        alignItems: "baseline",
        gap: "8px",
        flexWrap: "wrap",
    },
    statValue: {
        fontSize: "24px",
        fontWeight: 800,
        color: INK,
        lineHeight: 1.1,
        margin: 0,
        fontFamily,
    },
    statSubtext: {
        display: "flex",
        alignItems: "center",
        gap: "4px",
        fontSize: "12.5px",
        color: MUTED,
        margin: 0,
        fontFamily,
    },

    /* ---------- Buttons ---------- */
    primaryBtn: {
        height: "40px",
        borderRadius: "6px",
        border: "none",
        padding: "0 18px",
        fontSize: "15px",
        fontWeight: 600,
        color: "#FFFFFF",
        backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
    },
    outlineBtn: {
        height: "40px",
        borderRadius: "6px",
        border: `1px solid ${CRIMSON}`,
        padding: "0 18px",
        fontSize: "15px",
        fontWeight: 600,
        color: CRIMSON,
        backgroundColor: "#FFFFFF",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
    },

    /* ---------- Form fields ---------- */
    label: {
        fontSize: "0.8rem",
        fontWeight: 700,
        letterSpacing: "0.5px",
        textTransform: "uppercase",
        color: MUTED,
        display: "block",
        marginBottom: "6px",
        fontFamily,
    },
    field: {
        width: "100%",
        boxSizing: "border-box",
        height: "42px",
        borderRadius: "6px",
        border: `1px solid ${BORDER}`,
        padding: "0 14px",
        fontSize: "14px",
        color: INK,
        outline: "none",
        backgroundColor: "#ffffff",
        fontFamily,
    },
    helper: {
        fontSize: "0.82rem",
        color: MUTED,
        margin: "8px 0 0",
        fontFamily,
    },
};

/* ---------- Icons (inline SVG, same style as RFQDetails) ---------- */
const BackButton = ({ onClick }) => (
    <button
        type="button"
        onClick={onClick}
        title="Back"
        style={{
            background: "none",
            border: "1px solid #D1D5DB",
            borderRadius: 6,
            width: 34,
            height: 34,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            flexShrink: 0,
        }}
    >
        <svg width="10" height="16" viewBox="0 0 10 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 2L2 8L8 14" stroke="var(--brand-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    </button>
);

const IconFile = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 3h8l4 4v14H6V3z" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M14 3v4h4M9 12h6M9 16h4" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconDepartments = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="10" width="6" height="10" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="9.5" y="4" width="6" height="16" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="16" y="8" width="5" height="12" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
    </svg>
);

const IconClipboard = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="9" y="2.5" width="6" height="3.5" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M8 12h8M8 16h5" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);

const IconPeso = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M9.5 17V7.5h3a2.5 2.5 0 010 5h-3M8 10h7M8 12h7" stroke="var(--brand-primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

/* ---------- Helpers ---------- */
const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

/* ---------- Shared UI pieces ---------- */
const StatusBadge = ({ bg, color, label }) => (
    <span
        className="badge rounded-pill px-3 py-2"
        style={{
            backgroundColor: bg,
            color,
            fontWeight: 600,
            fontSize: "0.75rem",
            whiteSpace: "nowrap",
        }}
    >
        {label}
    </span>
);

const InfoField = ({ label, children, cols = "col-md-3", plain = false }) => (
    <div className={cols}>
        <div
            className="text-uppercase small fw-bold mb-1"
            style={{ letterSpacing: "0.5px", color: MUTED }}
        >
            {label}
        </div>

        <div
            className={plain ? "" : "fw-bold"}
            style={{ color: "#000000", lineHeight: 1.6 }}
        >
            {children}
        </div>
    </div>
);

const PageTitle = ({ onBack }) => (
    <div className="d-flex align-items-center gap-3 mb-4">
        <BackButton onClick={onBack} />
        <div>
            <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                Create Request for Quotation
            </h4>
            <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                Generate an RFQ from a BAC Recommended Purchase Request.
            </p>
        </div>
    </div>
);

const Panel = ({ title, children }) => (
    <div className="border rounded mb-4">
        <div
            className="d-flex align-items-center gap-2 px-3 py-3"
            style={{ backgroundColor: "#ffffff", color: CRIMSON, borderRadius: "0.375rem 0.375rem 0 0" }}
        >
            <span className="fw-bold">{title}</span>
        </div>

        <div className="px-4 pb-3 pt-2">{children}</div>
    </div>
);

/* ---------- Page ---------- */
const CreateRFQ = () => {
    const navigate = useNavigate();

    const [purchaseRequests, setPurchaseRequests] = useState([]);
    const [selectedPR, setSelectedPR] = useState("");
    const [preview, setPreview] = useState(null);
    const [closingDate, setClosingDate] = useState("");

    const [loading, setLoading] = useState(true);
    const [loadingPreview, setLoadingPreview] = useState(false);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");

    const goBack = () => navigate(RFQ_LIST_ROUTE);

    useEffect(() => {
        fetchPurchaseRequests();
    }, []);

    const fetchPurchaseRequests = async () => {
        try {
            setLoading(true);
            setError("");
            const response = await getAvailablePurchaseRequests();
            setPurchaseRequests(response.data.data);
        } catch (err) {
            console.error(err);
            setError(
                err?.response?.data?.message ||
                "Unable to load purchase requests."
            );
        } finally {
            setLoading(false);
        }
    };

    const handlePurchaseRequestChange = async (prId) => {
        setSelectedPR(prId);
        setError("");

        if (!prId) {
            setPreview(null);
            setClosingDate("");
            return;
        }

        try {
            setLoadingPreview(true);
            const response = await getRFQPreview(prId);
            setPreview(response.data.data);
            setClosingDate(response.data.data.suggested_closing_date);
        } catch (err) {
            console.error(err);
            setPreview(null);
            setError(
                err?.response?.data?.message ||
                "Unable to load the RFQ preview."
            );
        } finally {
            setLoadingPreview(false);
        }
    };

    const handleSubmit = async () => {
        if (!selectedPR) {
            setError("Please select a Purchase Request.");
            return;
        }

        if (!closingDate) {
            setError("Please select a closing date.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            const response = await createRFQ(selectedPR, {
                closing_date: closingDate,
            });
            navigate(`/staff/rfq/${response.data.data.id}`);
        } catch (err) {
            console.error(err);
            setError(err?.response?.data?.message || "Unable to create RFQ.");
        } finally {
            setSaving(false);
        }
    };

    /* ---------- Loading ---------- */
    if (loading) {
        return (
            <ProcurementHeadLayout>
                <PageTitle onBack={goBack} />

                <div className="border rounded">
                    <div className="text-center py-5">
                        <div className="spinner-border" style={{ color: CRIMSON }} />
                    </div>
                </div>
            </ProcurementHeadLayout>
        );
    }

    return (
        <ProcurementHeadLayout>

            <PageTitle onBack={goBack} />

            {error && (
                <div
                    className="alert"
                    style={{
                        backgroundColor: "#FCE6E6",
                        border: "1px solid #F1C8C8",
                        color: "#A42B2B",
                        fontFamily,
                    }}
                >
                    {error}
                </div>
            )}

            {/* Purchase Request selector */}
            <Panel title="Purchase Request">
                <label style={styles.label}>
                    Select BAC Recommended Purchase Request
                </label>

                <select
                    style={{ ...styles.field, cursor: "pointer" }}
                    value={selectedPR}
                    onChange={(e) => handlePurchaseRequestChange(e.target.value)}
                >
                    <option value="">-- Select Purchase Request --</option>

                    {purchaseRequests.map((pr) => (
                        <option key={pr.id} value={pr.id}>
                            {pr.pr_number} • {pr.department_name}
                        </option>
                    ))}
                </select>

                {purchaseRequests.length === 0 && (
                    <p style={styles.helper}>
                        No BAC recommended purchase requests are available for RFQ creation.
                    </p>
                )}
            </Panel>

            {loadingPreview && (
                <div className="border rounded mb-4">
                    <div className="text-center py-5">
                        <div className="spinner-border" style={{ color: CRIMSON }} />
                    </div>
                </div>
            )}

            {preview && !loadingPreview && (
                <>

                    {/* Summary card (RFQ number, status, title) */}
                    <div
                        style={{
                            ...styles.statCard,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "16px",
                            flexWrap: "wrap",
                            marginBottom: "16px",
                        }}
                    >
                        <div>
                            <div className="d-flex align-items-center gap-3 flex-wrap">
                                <h3
                                    className="mb-0 fw-bold"
                                    style={{ fontSize: "1.4rem", color: INK, fontFamily }}
                                >
                                    {preview.rfq_number}
                                </h3>
                                <StatusBadge bg="#EAEAEA" color="#555555" label="Draft Preview" />
                            </div>

                            <p className="mb-0 mt-1" style={{ fontSize: "0.88rem", color: MUTED, fontFamily }}>
                                {preview.title || "Request for Quotation"}
                            </p>
                        </div>
                    </div>

                    {/* KPI cards */}
                    <div style={styles.cardGrid} className="head-rfq-kpi-grid">

                        <div style={styles.statCard}>
                            <div style={styles.statHeader}>
                                <IconFile />
                                <p style={styles.statLabel}>PR NUMBER</p>
                            </div>
                            <div style={styles.statValueRow}>
                                <p style={{ ...styles.statValue, fontSize: "20px" }}>{preview.pr_number}</p>
                            </div>
                        </div>

                        <div style={styles.statCard}>
                            <div style={styles.statHeader}>
                                <IconDepartments />
                                <p style={styles.statLabel}>DEPARTMENT</p>
                            </div>
                            <div style={styles.statValueRow}>
                                <p style={{ ...styles.statValue, fontSize: "20px" }}>{preview.department_name}</p>
                            </div>
                        </div>

                        <div style={styles.statCard}>
                            <div style={styles.statHeader}>
                                <IconPeso />
                                <p style={styles.statLabel}>TOTAL BUDGET</p>
                            </div>
                            <div style={styles.statValueRow}>
                                <p style={{ ...styles.statValue, fontSize: "20px" }}>
                                    {formatCurrency(preview.total_amount)}
                                </p>
                            </div>
                        </div>

                        <div style={styles.statCard}>
                            <div style={styles.statHeader}>
                                <IconClipboard />
                                <p style={styles.statLabel}>PROCUREMENT ITEMS</p>
                            </div>
                            <div style={styles.statValueRow}>
                                <p style={styles.statValue}>{preview.item_count}</p>
                                <p style={styles.statSubtext}>Items included</p>
                            </div>
                        </div>

                    </div>

                    {/* Purchase Request Information */}
                    <Panel title="Purchase Request Information">
                        <div className="row g-4">

                            <InfoField label="PR Number">
                                {preview.pr_number || "-"}
                            </InfoField>

                            <InfoField label="Department">
                                {preview.department_name || "-"}
                            </InfoField>

                            <InfoField label="Total Budget" cols="col-md-6">
                                <span style={{ color: CRIMSON }}>
                                    {formatCurrency(preview.total_amount)}
                                </span>
                            </InfoField>

                            <InfoField label="Purpose" cols="col-12" plain>
                                {preview.purpose || "-"}
                            </InfoField>

                        </div>
                    </Panel>

                    {/* Generated RFQ */}
                    <Panel title="Generated RFQ">
                        <div className="row g-4">

                            <InfoField label="RFQ Number" cols="col-md-6">
                                {preview.rfq_number || "-"}
                            </InfoField>

                            <InfoField label="Status" cols="col-md-6">
                                <StatusBadge bg="#EAEAEA" color="#555555" label="Draft" />
                            </InfoField>

                            <InfoField label="Title" cols="col-12" plain>
                                {preview.title || "-"}
                            </InfoField>

                            <InfoField label="Description" cols="col-12" plain>
                                {preview.description || "-"}
                            </InfoField>

                        </div>
                    </Panel>

                    {/* Quotation Submission */}
                    <Panel title="Quotation Submission">
                        <label style={styles.label}>Closing Date</label>

                        <input
                            type="datetime-local"
                            style={styles.field}
                            value={closingDate}
                            onChange={(e) => setClosingDate(e.target.value)}
                        />

                        <p style={styles.helper}>
                            Suppliers can submit quotations until this date and time.
                        </p>
                    </Panel>

                    {/* Footer actions */}
                    <div className="d-flex justify-content-end gap-2 flex-wrap mb-4">
                        <button
                            type="button"
                            style={styles.outlineBtn}
                            onClick={goBack}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            style={{
                                ...styles.primaryBtn,
                                opacity: saving ? 0.65 : 1,
                                cursor: saving ? "default" : "pointer",
                            }}
                            onClick={handleSubmit}
                            disabled={saving}
                        >
                            {saving ? (
                                <>
                                    <span
                                        className="spinner-border spinner-border-sm"
                                        style={{ width: "14px", height: "14px" }}
                                    />
                                    Creating...
                                </>
                            ) : (
                                "Create RFQ"
                            )}
                        </button>
                    </div>

                </>
            )}

            <style>{`
                @media (max-width: 1100px) {
                    .head-rfq-kpi-grid {
                        grid-template-columns: repeat(2, 1fr) !important;
                    }
                }

                @media (max-width: 600px) {
                    .head-rfq-kpi-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>

        </ProcurementHeadLayout>
    );
};

export default CreateRFQ;