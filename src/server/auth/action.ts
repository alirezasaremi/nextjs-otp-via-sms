import { axiosInstance, endpoints } from "@/lib/axios";

export type SendOtpParams = {
  phone: string;
};

export type SendOtpResponse = {
  ok: true;
  data: Record<string, never>;
};

/** **************************************
 * Send OTP
 *************************************** */
export const sendOtp = async ({
  phone,
}: SendOtpParams): Promise<SendOtpResponse> => {
  const { data } = await axiosInstance.post<SendOtpResponse>(
    endpoints.auth.sendOtp,
    {
      phone,
    },
  );

  return data;
};
