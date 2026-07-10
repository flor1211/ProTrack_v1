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

export const getAccessToken = () => {

    return localStorage.getIte('access')

};

export const getRefreshToken = () => {

    return localStorage.getItem('refresh')

};


export const isAuthenticated = () => {

    return !!getAccessToken();

};

export const logout = () => {

    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("user");

};