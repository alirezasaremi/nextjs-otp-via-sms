import { ApiResponse } from "@/types/api";
import axios, { AxiosError, AxiosRequestConfig } from "axios";
import { ApiClientError } from "./api-error";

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
  (
    error: AxiosError<{
      error?: { code?: string; details?: unknown; message?: string }
      message?: string
    }>,
  ) => {
    const payload = error.response?.data
    const apiError = payload?.error
    const message = apiError?.message || payload?.message || error.message || 'Something went wrong!'
    // console.error('Axios error:', message)

    return Promise.reject(
      new ApiClientError(message, {
        code: apiError?.code,
        details: apiError?.details,
        status: error.response?.status,
      }),
    )
  },
)

export default axiosInstance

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
      message:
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
