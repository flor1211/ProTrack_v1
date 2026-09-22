import { createContext } from "react";
import toastr from "toastr";

export const AlertContext = createContext(null);

toastr.options = {
    closeButton: true,
    newestOnTop: true,
    progressBar: true,
    positionClass: "toast-top-right",
    preventDuplicates: true,
    timeOut: 4000,
    extendedTimeOut: 1000,
};

export const AlertProvider = ({ children }) => {

    const showAlert = ({
        type = "info",
        title = "",
        message
    }) => {

        if (!message) return;

        switch (type) {
            case "success":
                toastr.success(message, title);
                break;

            case "error":
                toastr.error(message, title);
                break;

            case "warning":
                toastr.warning(message, title);
                break;

            case "info":
            default:
                toastr.info(message, title);
                break;
        }
    };

    return (
        <AlertContext.Provider value={{ showAlert }}>
            {children}
        </AlertContext.Provider>
    );
};