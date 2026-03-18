import { INVALID_REQUEST } from "@/contants/errors";
import { phoneSchema } from "@/schema/auth.schema";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const { phone } = phoneSchema.parse(body);

    if (!phone) {
      return NextResponse.json({ error: INVALID_REQUEST }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.log("POST /api/auth/send-otp error: ", error);
    return NextResponse.json(
      {
        success: false,
        error: "Error on sending OTP. Check the server console.",
      },
      { status: 500 },
    );
  }
}
