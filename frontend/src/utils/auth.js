export const saveAuth = (data) => {

    localStorage.setItem("access", data.access);

    localStorage.setItem("refresh", data.refresh);

    localStorage.setItem("user", JSON.stringify(data.user));

};

export const getUser = () => {

    return JSON.parse(
        localStorage.getItem("user")
    )

};

export const logout = () => {

    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("user");

};