import axios from "axios";

export const axiosInstance = axios.create({
  baseURL: "",
  headers: {
    "Content-Type": "application/json",
  },
});


// Centralize API endpoints
export const endpoints = {
  auth: {
    sendOtp: "/api/auth/send-otp",
  },
};
