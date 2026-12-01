const API_URL = "https://coin-pulse-ebon-nine.vercel.app".replace(/\/+$/, "");

export const apiFetcher = async (
    endpoint: string,
    options: RequestInit = {},
) => {
    const headers = new Headers(options.headers);
    const token = localStorage.getItem("token");

    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    headers.set("Content-Type", "application/json");

    const response = await fetch(`${API_URL}/${endpoint.replace(/^\/+/, "")}`, {
        ...options,
        headers,
    });

    return response;
};

export default API_URL;