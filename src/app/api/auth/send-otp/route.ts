import { INVALID_REQUEST } from "@/contants/errors";
import { phoneSchema } from "@/schema/auth.schema";
import { authConfig, consumeRateLimit, getRequestIp } from "@/server/auth";
import { badRequest, tooManyRequests } from "@/server/http";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    // get the body
    const body = await req.json();
    const { phone } = phoneSchema.parse(body);

    // validate request body
    if (!phone) {
      throw badRequest("INVALID_JSON", INVALID_REQUEST);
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

      // throw tooManyRequests(
      //   "OTP_RATE_LIMITED",
      //   `Too many requests. Try ${retryAfter} seconds.`,
      //   {
      //     retryAfterSeconds: retryAfter,
      //   },
      // );

      return NextResponse.json(
        { message: `Too many requests. Try ${retryAfter} seconds.` },
        { status: 429 },
      );
    }

    return NextResponse.json({
      success: true,
      message: `OTP send to ${phone} with IP: ${ip}. 
      Other details: {phoneLimit: ${JSON.stringify(phoneLimit)}}, {ipLimit: ${JSON.stringify(ipLimit)}}
      , {phoneIpLimit: ${JSON.stringify(phoneIpLimit)}}`,
    });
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
