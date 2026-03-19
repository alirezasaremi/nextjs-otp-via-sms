import { endpoints, fetcher } from "@/lib/axios";
import { useMutation } from "@tanstack/react-query";

type SendOTPPayload = { phone: string };
type SendOTPResult = { success: boolean; message: string };

export function useSendOTP() {
  return useMutation({
    mutationFn: async (payload: SendOTPPayload) => {
      const res = await fetcher<SendOTPResult>(endpoints.auth.sendOtp, {
        method: "POST",
        data: payload,
      });
      if (!res.success) throw new Error(res.message);
      return res.data;
    },
  });
}
