import axios from "axios";

const BASE_URL = "https://backend-shanya.onrender.com/api/v1/";

// const BASE_URL = "https://shanvi-backend.onrender.com/api/v1/";
// const BASE_URL = "https://db.shanyascans.com/api/v1/";

const axiosInstance = axios.create();

axiosInstance.defaults.baseURL = BASE_URL;
axiosInstance.defaults.withCredentials = true;

export default axiosInstance;
