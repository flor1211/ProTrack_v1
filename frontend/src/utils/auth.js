export const saveAuth = (data) => {
    const accessToken = data.access || data.access_token;
    const refreshToken = data.refresh || data.refresh_token;
    const userData = data.user || data.profile || data.data || null;

    if (accessToken) {
        localStorage.setItem("access", accessToken);
    }

    if (refreshToken) {
        localStorage.setItem("refresh", refreshToken);
    }

    if (userData) {
        localStorage.setItem("user", JSON.stringify(userData));
    }
};

export const getUser = () => {

    return JSON.parse(
        localStorage.getItem("user")
    )

};

export const getAccessToken = () => {

    return localStorage.getItem('access')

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