import { toast } from "sonner";
import axios from "axios";

export const axiosInstance = axios.create({
  // baseURL: "https://db.shanyascans.com/api/v1",
  // baseURL: "http://localhost:5001/api/v1",
  baseURL: "https://backend-shanya.onrender.com/api/v1",
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

// ✅ Custom Axios Base Query for RTK Query
const axiosBaseQuery = async ({ url, method, data,params, returnFullResponse = false }) => {
  try {
    console.log("Request Data:", data);

    const response = await axiosInstance({
      url,
      method,
      params,
      ...(data instanceof FormData
        ? { data, headers: { "Content-Type": "multipart/form-data" } }
        : { data }),
    });

    console.log(response);

    if (response?.data?.message) {
      toast.success(response.data.message);
    }

    // ✅ Default: GET -> data.data (backward compatible)
    // ✅ returnFullResponse=true -> pura response.data (pagination ke liye)
    if (returnFullResponse) {
      return { data: response?.data };
    }

    return { data: method === "GET" ? response?.data?.data : response?.data };
  } catch (error) {
    console.error("Request Error:", error);

    const errorMessage =
      error.response?.data?.message || error.message || "Something went wrong";

    return {
      error: {
        status: error.response?.status || 500,
        message: errorMessage,
      },
    };
  }
};

export default axiosBaseQuery;