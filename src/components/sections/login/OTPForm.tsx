import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { normalizeLocalizedDigitsAndTrim } from "@/lib/digits";
import { CodeFormValues, codeSchema } from "@/schema/auth.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

interface OTPFormProps {
  submittedPhone: string;
  onSetPhone: (phone: string | null)=>void;
}

const OTPForm = ({ submittedPhone, onSetPhone }: OTPFormProps) => {
  const handleBackToPhone = () => {
    onSetPhone(null);
    codeForm.reset({ code: "" });
  };

  const codeForm = useForm<CodeFormValues>({
    defaultValues: { code: "" },
    resolver: zodResolver(codeSchema),
  });

  const handleVerifyOtp = codeForm.handleSubmit(async (values) => {
    toast.info(values.code);
  });

  const isCodeSubmitting = codeForm.formState.isSubmitting;

  return (
    <form className="space-y-4" onSubmit={handleVerifyOtp}>
      <div className="space-y-2">
        <Controller
          control={codeForm.control}
          name="code"
          render={({ field }) => (
            <InputOTP
              autoFocus
              id="code"
              inputMode="numeric"
              maxLength={6}
              pattern="[0-9]*"
              value={field.value}
              onBlur={field.onBlur}
              onChange={(value) => {
                field.onChange(normalizeLocalizedDigitsAndTrim(value));
              }}
            >
              <InputOTPGroup className="w-full justify-center" dir="ltr">
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
          )}
        />
        {codeForm.formState.errors.code ? (
          <p className="text-destructive text-xs">
            {codeForm.formState.errors.code.message}
          </p>
        ) : null}
      </div>

      <Button className="w-full" disabled={isCodeSubmitting} type="submit">
        {isCodeSubmitting ? "Wait..." : "Confirm"}
      </Button>

      <Button
        className="w-full"
        disabled={isCodeSubmitting}
        onClick={handleBackToPhone}
        type="button"
        variant="outline"
      >
        Edit Phone
      </Button>
    </form>
  );
};

export default OTPForm;
