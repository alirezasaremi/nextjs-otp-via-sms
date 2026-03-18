import { ApiResponse } from "@/types/api";
import axios, { AxiosRequestConfig } from "axios";

const axiosInstance = axios.create({
  baseURL: "",
  headers: {
    "Content-Type": "application/json",
    "Cache-Control": "no-cache",
  },
});

// Global Axios error handler
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    // ignore aborted request
    if (axios.isCancel(error) || error.message?.include("aborted")) {
      if (process.env.NODE_ENV === "development") {
        console.warn("Axios request aborted:", error.config?.url);
      }
      return Promise.resolve({ data: null }); // safely ignore
    }
    const message =
      error?.response?.data?.message ||
      error?.message ||
      "Something went wrong!";
    console.error("Axios error:", message);
    return Promise.reject(new Error(message));
  },
);

export default axiosInstance;

// Fetcher
export async function fetcher<T>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<ApiResponse<T>> {
  try {
    const res = await axiosInstance.request<ApiResponse<T>>({
      url,
      ...config,
    });
    return res.data;
  } catch (error: any) {
    console.error("Fetcher failed:", error);
    return {
      success: false,
      error:
        error?.response?.data?.error ||
        error?.message ||
        "Network or server error",
    } as ApiResponse<T>;
  }
}

// Centralize API endpoints

export const endpoints = {
  auth: {
    sendOtp: "/api/auth/send-otp",
  },
};
