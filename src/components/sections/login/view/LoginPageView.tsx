import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useState } from "react";
import LoginForm from "../LoginForm";
import OTPForm from "../OTPForm";

export const LoginPageView = () => {
  const [submittedPhone, setSubmittedPhone] = useState<string | null>(null);

  return (
    <main className="container mx-auto flex min-h-dvh items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center">Sign Up | Sign In</CardTitle>
          <CardDescription className="text-center">
            {submittedPhone
              ? `Enter the 6 digits code that sends to ${submittedPhone}.`
              : "Enter your phone number to get the code"}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {!submittedPhone ? (
            <LoginForm onSetPhone={(p) => setSubmittedPhone(p)} />
          ) : (
            <OTPForm
              submittedPhone={submittedPhone}
              onSetPhone={(p) => setSubmittedPhone(p)}
            />
          )}
        </CardContent>
      </Card>
    </main>
  );
};
