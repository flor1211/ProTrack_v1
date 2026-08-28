import api from './api';

export const getMarketBasket = (params = {}) => {
    return api.get("/analytics/market-basket/", {
        params,
    });
};

