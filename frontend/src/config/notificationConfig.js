export const getNotificationPath = ({
    notificationType,
    referenceId,
    role,
}) => {
    if (!referenceId) {
        return getNotificationsPath(role);
    }

    switch (notificationType) {

        // PPMP
        case "PPMP_SUBMITTED":
        case "PPMP_REVIEWED":
        case "PPMP_APPROVED":
        case "PPMP_REJECTED":
        case "PPMP_RESUBMITTED":

            if (role === "PROCUREMENT_STAFF") {
                return `/staff/ppmps/${referenceId}`;
            }

            if (role === "PROCUREMENT_HEAD") {
                return `/head/ppmps/${referenceId}`;
            }

            if (role === "DEPARTMENT_HEAD") {
                return `/department/ppmps/${referenceId}`;
            }

            break;

        // APP
        case "APP_SUBMITTED":
        case "APP_APPROVED":
        case "APP_REJECTED":
        case "APP_RESUBMITTED":

            if (role === "PROCUREMENT_STAFF") {
                return `/staff/apps/${referenceId}`;
            }

            if (role === "PROCUREMENT_HEAD") {
                return `/head/apps/${referenceId}`;
            }

            break;

        // PR
        case "PR_SUBMITTED":
        case "PR_RESUBMITTED":

            if (role === "PROCUREMENT_STAFF") {
                return `/staff/pr/${referenceId}`;
            }

            break;
        case "PR_REVIEWED":
        case "PR_APPROVED":
        case "PR_REJECTED":
        case "PR_BAC_RECOMMENDED":
        case "PR_BAC_RETURNED":
        case "PR_BAC_REJECTED":
            if (role === "PROCUREMENT_HEAD") {
                return `/head/pr/${referenceId}`;
            }
            break;
        case "PR_SENT_TO_BAC":

            if (role === "BAC_MEMBER") {
                return `/bac/pr/${referenceId}`;
            }

            break;

        // RFQ
        case "RFQ_INVITATION":
            if (role === "SUPPLIER") {
                return `/supplier/rfqs/${referenceId}`;
            }
            break;
        case "RFQ_CLOSED":
            if (role === "BAC_MEMBER") {
                return `/bac/evaluation/${referenceId}`;
            }
            break;

        // Quotation
        case "QUOTATION_SUBMITTED":
        case "QUOTATION_RECOMMENDED":
        case "QUOTATION_REJECTED":
            if (role === "PROCUREMENT_HEAD") {
                return `/head/recommendations/${referenceId}`;
            }
            break;
        case "QUOTATION_AWARDED":
        case "QUOTATION_NOT_SELECTED":
            if (role === "SUPPLIER") {
                return `/supplier/quotations/${referenceId}`;
            }
            break;

        // PO   
        case "PURCHASE_ORDER_ISSUED":
        case "PURCHASE_ORDER_ACCEPTED":
        case "PURCHASE_ORDER_REJECTED":
            if (role === "SUPPLIER") {
                return `/supplier/po/${referenceId}`;
            }
            if (role === "PROCUREMENT_HEAD") {
                return `/head/po/${referenceId}`;
            }
            break;

        // Delivery
        case "DELIVERY_STARTED":
        case "DELIVERY_COMPLETED":
            if (role === "PROCUREMENT_STAFF") {
                return `/staff/delivery/${referenceId}`;
            }
            break;
        case "DELIVERY_RECEIVED":
        case "DELIVERY_CONFIRMED":
            if (role === "SUPPLIER") {
                return `/supplier/po/${referenceId}`;
            }
            break;


        // Document
        case "DOCUMENT_APPROVED":
        case "DOCUMENT_REJECTED":
            if (role === "SUPPLIER") {
                return `/supplier/documents/${referenceId}`;
            }
            break;
    }

    return getNotificationsPath(role);
};


export const getNotificationsPath = (role) => {

    switch (role) {

        case "PROCUREMENT_HEAD":
            return "/head/notifications";

        case "PROCUREMENT_STAFF":
            return "/staff/notifications";

        case "BAC_MEMBER":
            return "/bac/notifications";

        case "DEPARTMENT_HEAD":
            return "/department/notifications";

        case "SUPPLIER":
            return "/supplier/notifications";

        case "TENANT_ADMIN":
            return "/tenantadmin/notifications";

        default:
            return "/notifications";
    }
};