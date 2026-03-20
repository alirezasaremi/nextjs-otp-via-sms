import { INVALID_REQUEST } from "@/contants/errors";
import { OtpStatus } from "@/generated/prisma/enums";
import prisma from "@/lib/prisma";
import { phoneSchema } from "@/schema/auth.schema";
import {
  authConfig,
  consumeRateLimit,
  createOtpCode,
  getOtpExpiresAt,
  getRequestIp,
  hashOtpCode,
} from "@/server/auth";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    // get the body
    const body = await req.json();
    const { phone } = phoneSchema.parse(body);

    // validate request body
    if (!phone) {
      return NextResponse.json({ message: INVALID_REQUEST }, { status: 400 });
    }

    // check the ip (for ip limitation)
    const ip = getRequestIp(req);

    // rate limits
    const phoneLimit = consumeRateLimit(
      `send-otp:phone:${phone}`,
      authConfig.sendOtpRateLimit.perPhone,
    );

    const ipLimit = consumeRateLimit(
      `send-otp:ip:${ip}`,
      authConfig.sendOtpRateLimit.perIp,
    );

    const phoneIpLimit = consumeRateLimit(
      `send-otp:phone-ip:${phone}:${ip}`,
      authConfig.sendOtpRateLimit.perPhoneIp,
    );

    if (!phoneLimit.allowed || !ipLimit.allowed || !phoneIpLimit.allowed) {
      const retryAfter = Math.max(
        phoneLimit.retryAfterSeconds,
        ipLimit.retryAfterSeconds,
        phoneIpLimit.retryAfterSeconds,
      );

      return NextResponse.json(
        { message: `Too many requests. Try ${retryAfter} seconds.` },
        { status: 429 },
      );
    }

    //create OTP
    const code = createOtpCode();
    const codeHash = hashOtpCode(phone, code);
    const expiresAt = getOtpExpiresAt();

    // save to database
    await prisma.$transaction(async (tx) => {
      await tx.otpRequest.updateMany({
        data: { status: OtpStatus.EXPIRED },
        where: { phone, status: OtpStatus.PENDING },
      });

      await tx.otpRequest.create({
        data: {
          codeHash,
          expiresAt,
          ip,
          phone,
          status: OtpStatus.PENDING,
        },
      });
    });

    if (process.env.NODE_ENV !== "production") {
      console.info(`Code (${code}) has been sent to ${phone}`);
    }

    // call sms provider

    // response
    return NextResponse.json(
      {
        success: true,
        message: `Code has been sent to ${phone}`,
      },
      { status: 200 },
    );
  } catch (error) {
    console.log("POST /api/auth/send-otp error: ", error);
    return NextResponse.json(
      {
        success: false,
        message: "Error on sending OTP. Check the server console.",
      },
      { status: 500 },
    );
  }
}
