import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PhoneFormValues, phoneSchema } from "@/schema/auth.schema";
import { normalizeLocalizedDigitsAndTrim } from "@/lib/digits";
import  { axiosInstance, endpoints } from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";

type SendOtpResponse = {
  ok: true;
  data: Record<string, never>;
};

const LoginForm = () => {
  const phoneForm = useForm<PhoneFormValues>({
    defaultValues: { phone: "" },
    resolver: zodResolver(phoneSchema),
  });

  const handleSendOtp = phoneForm.handleSubmit(async (values) => {
    try {
      await axiosInstance.post<SendOtpResponse>(endpoints.auth.sendOtp, {
        phone: values.phone,
      });
      // setSubmittedPhone(values.phone)
      // codeForm.reset({ code: '' })
      toast.success(`OTP code sent to ${values.phone}`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to send OTP code.'))

    }
  });

  const isPhoneSubmitting = phoneForm.formState.isSubmitting;

  return (
    <form className="space-y-4" onSubmit={handleSendOtp}>
      <div className="flex flex-col gap-2 px-1 mb-5">
        <label className="text-sm font-medium" htmlFor="phone">
          Phone Number
        </label>
        <Input
          className="min-h-16"
          autoComplete="tel"
          id="phone"
          inputMode="numeric"
          pattern="[0-9]*"
          placeholder="09123456789"
          {...phoneForm.register("phone", {
            onChange: (event) => {
              const normalized = normalizeLocalizedDigitsAndTrim(
                event.target.value,
              )
                .replace(/\D/g, "")
                .slice(0, 11);
              phoneForm.setValue("phone", normalized, {
                shouldDirty: true,
                shouldTouch: true,
                shouldValidate: false,
              });
            },
          })}
          disabled={isPhoneSubmitting}
        />
        {phoneForm.formState.errors.phone ? (
          <p className="text-destructive text-xs">
            {phoneForm.formState.errors.phone.message}
          </p>
        ) : null}
      </div>

      <Button className="w-full" disabled={isPhoneSubmitting} type="submit">
        {isPhoneSubmitting ? "Wait..." : "Send Code"}
      </Button>
    </form>
  );
};

export default LoginForm;
