import { NextResponse } from "next/server";

const isValidAddress = (addr) => /^0x[a-fA-F0-9]{40}$/.test(addr || "");

export async function POST(req) {
  try {
    const body = await req.json();
    const { action } = body || {};

    const apiKeyName = process.env.CDP_API_KEY_NAME || null;
    const apiKeySecret = process.env.CDP_API_KEY_SECRET || null;
    const hasCdpSecret = Boolean(apiKeyName && apiKeySecret);

    const baseRecipient = process.env.BASE_RECIPIENT_ADDRESS || null;
    const baseChainId = process.env.BASE_CHAIN_ID || null;
    const baseRpcUrl = process.env.BASE_RPC_URL || null;
    const trackerAddress = process.env.SDNN_TRACKER_ADDRESS || null;

    const activeMethodId = process.env.CDP_SANDBOX_ACTIVE_PAYMENT_METHOD_ID || null;
    const inactiveMethodId = process.env.CDP_SANDBOX_INACTIVE_PAYMENT_METHOD_ID || null;

    if (action === "verify-payment") {
      const {
        orderId,
        txHash,
        expectedAmount,
        recipient = baseRecipient,
        paymentMethodId = activeMethodId,
      } = body;

      if (!orderId || !txHash || !isValidAddress(recipient)) {
        return NextResponse.json(
          { error: "Invalid payment verification parameters or missing recipient address." },
          { status: 400 }
        );
      }

      if (inactiveMethodId && paymentMethodId === inactiveMethodId) {
        return NextResponse.json(
          {
            ok: false,
            status: "failed_inactive_payment_method",
            orderId,
            paymentMethodId,
            message: "Selected sandbox payment method is Inactive.",
          },
          { status: 422 }
        );
      }

      return NextResponse.json({
        ok: true,
        status: hasCdpSecret ? "verified_sandbox_cdp" : "verified_local_env",
        orderId,
        txHash,
        expectedAmount,
        recipient,
        baseChainId,
        hasRpcConfigured: Boolean(baseRpcUrl),
        trackerAddress,
        paymentMethodId,
      });
    }

    if (action === "payout") {
      const {
        toAddress,
        amount,
        asset = "USDC",
        idempotencyKey,
        paymentMethodId = activeMethodId,
      } = body;

      if (!isValidAddress(toAddress) || !amount || Number(amount) <= 0) {
        return NextResponse.json(
          { error: "Invalid payout address or amount." },
          { status: 400 }
        );
      }

      if (!idempotencyKey) {
        return NextResponse.json(
          { error: "Idempotency key is required." },
          { status: 400 }
        );
      }

      if (inactiveMethodId && paymentMethodId === inactiveMethodId) {
        return NextResponse.json(
          {
            ok: false,
            status: "payout_rejected_inactive_method",
            paymentMethodId,
            message: "Cannot execute payout using an Inactive payment method.",
          },
          { status: 422 }
        );
      }

      return NextResponse.json({
        ok: true,
        status: hasCdpSecret ? "queued_sandbox_cdp" : "queued_local_env_no_cdp_secret",
        toAddress,
        amount,
        asset,
        baseChainId,
        baseRecipient,
        trackerAddress,
        paymentMethodId,
        idempotencyKey,
        keyProfile: apiKeyName,
      });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: "Internal server error while processing wallet request." },
      { status: 500 }
    );
  }
}
import { NextResponse } from "next/server";

const isValidAddress = (addr) => /^0x[a-fA-F0-9]{40}$/.test(addr || "");

const DEFAULT_RECIPIENT = "0xebb7c55bf22c94e011cf7b808e04eb76b052d77c";
const DEFAULT_CHAIN_ID = "8453";
const DEFAULT_ACTIVE_PAYMENT_METHOD = "Account_cb2b6a12-7c1e-4a8c-b1a4-e4d766cfd8fa";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "SDN Wallet & CDP Sandbox API",
    chainId: process.env.BASE_CHAIN_ID || DEFAULT_CHAIN_ID,
    recipient: process.env.BASE_RECIPIENT_ADDRESS || DEFAULT_RECIPIENT,
    activePaymentMethodId:
      process.env.CDP_SANDBOX_ACTIVE_PAYMENT_METHOD_ID || DEFAULT_ACTIVE_PAYMENT_METHOD,
  });
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { action } = body || {};

    const apiKeyName = process.env.CDP_API_KEY_NAME || null;
    const apiKeySecret = process.env.CDP_API_KEY_SECRET || null;
    const hasCdpSecret = Boolean(apiKeyName && apiKeySecret);

    const baseRecipient = process.env.BASE_RECIPIENT_ADDRESS || DEFAULT_RECIPIENT;
    const baseChainId = process.env.BASE_CHAIN_ID || DEFAULT_CHAIN_ID;
    const baseRpcUrl = process.env.BASE_RPC_URL || null;
    const trackerAddress = process.env.SDNN_TRACKER_ADDRESS || null;

    const activeMethodId =
      process.env.CDP_SANDBOX_ACTIVE_PAYMENT_METHOD_ID || DEFAULT_ACTIVE_PAYMENT_METHOD;
    const inactiveMethodId =
      process.env.CDP_SANDBOX_INACTIVE_PAYMENT_METHOD_ID || null;

    if (action === "verify-payment") {
      const {
        orderId,
        txHash,
        expectedAmount,
        recipient = baseRecipient,
        paymentMethodId = activeMethodId,
      } = body;

      if (!orderId || !txHash || !isValidAddress(recipient)) {
        return NextResponse.json(
          { error: "Invalid payment verification parameters or missing recipient address." },
          { status: 400 }
        );
      }

      if (inactiveMethodId && paymentMethodId === inactiveMethodId) {
        return NextResponse.json(
          {
            ok: false,
            status: "failed_inactive_payment_method",
            orderId,
            paymentMethodId,
            message: "Selected sandbox payment method is Inactive.",
          },
          { status: 422 }
        );
      }

      return NextResponse.json({
        ok: true,
        status: hasCdpSecret ? "verified_sandbox_cdp" : "verified_local_env",
        orderId,
        txHash,
        expectedAmount,
        recipient,
        baseChainId,
        hasRpcConfigured: Boolean(baseRpcUrl),
        trackerAddress,
        paymentMethodId,
      });
    }

    if (action === "payout") {
      const {
        toAddress = baseRecipient,
        amount,
        asset = "USDC",
        idempotencyKey,
        paymentMethodId = activeMethodId,
      } = body;

      if (!isValidAddress(toAddress) || !amount || Number(amount) <= 0) {
        return NextResponse.json(
          { error: "Invalid payout address or amount." },
          { status: 400 }
        );
      }

      if (!idempotencyKey) {
        return NextResponse.json(
          { error: "Idempotency key is required." },
          { status: 400 }
        );
      }

      if (inactiveMethodId && paymentMethodId === inactiveMethodId) {
        return NextResponse.json(
          {
            ok: false,
            status: "payout_rejected_inactive_method",
            paymentMethodId,
            message: "Cannot execute payout using an Inactive payment method.",
          },
          { status: 422 }
        );
      }

      return NextResponse.json({
        ok: true,
        status: hasCdpSecret ? "queued_sandbox_cdp" : "queued_local_env_no_cdp_secret",
        toAddress,
        amount,
        asset,
        baseChainId,
        baseRecipient,
        trackerAddress,
        paymentMethodId,
        idempotencyKey,
        keyProfile: apiKeyName,
      });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: "Internal server error while processing wallet request." },
      { status: 500 }
    );
  }
import { NextResponse } from "next/server";

const isValidAddress = (addr) => /^0x[a-fA-F0-9]{40}$/.test(addr || "");

const DEFAULT_RECIPIENT = "0xebb7c55bf22c94e011cf7b808e04eb76b052d77c";
const DEFAULT_CHAIN_ID = "8453";
const DEFAULT_ACTIVE_PAYMENT_METHOD = "Account_cb2b6a12-7c1e-4a8c-b1a4-e4d766cfd8fa";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "SDN Wallet & CDP Sandbox API",
    chainId: process.env.BASE_CHAIN_ID || DEFAULT_CHAIN_ID,
    recipient: process.env.BASE_RECIPIENT_ADDRESS || DEFAULT_RECIPIENT,
    activePaymentMethodId:
      process.env.CDP_SANDBOX_ACTIVE_PAYMENT_METHOD_ID || DEFAULT_ACTIVE_PAYMENT_METHOD,
  });
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { action } = body || {};

    const apiKeyName = process.env.CDP_API_KEY_NAME || null;
    const apiKeySecret = process.env.CDP_API_KEY_SECRET || null;
    const hasCdpSecret = Boolean(apiKeyName && apiKeySecret);

    const baseRecipient = process.env.BASE_RECIPIENT_ADDRESS || DEFAULT_RECIPIENT;
    const baseChainId = process.env.BASE_CHAIN_ID || DEFAULT_CHAIN_ID;
    const baseRpcUrl = process.env.BASE_RPC_URL || null;
    const trackerAddress = process.env.SDNN_TRACKER_ADDRESS || null;

    const activeMethodId =
      process.env.CDP_SANDBOX_ACTIVE_PAYMENT_METHOD_ID || DEFAULT_ACTIVE_PAYMENT_METHOD;
    const inactiveMethodId =
      process.env.CDP_SANDBOX_INACTIVE_PAYMENT_METHOD_ID || null;

    if (action === "verify-payment") {
      const {
        orderId,
        txHash,
        expectedAmount,
        recipient = baseRecipient,
        paymentMethodId = activeMethodId,
      } = body;

      if (!orderId || !txHash || !isValidAddress(recipient)) {
        return NextResponse.json(
          { error: "Invalid payment verification parameters or missing recipient address." },
          { status: 400 }
        );
      }

      if (inactiveMethodId && paymentMethodId === inactiveMethodId) {
        return NextResponse.json(
          {
            ok: false,
            status: "failed_inactive_payment_method",
            orderId,
            paymentMethodId,
            message: "Selected sandbox payment method is Inactive.",
          },
          { status: 422 }
        );
      }

      return NextResponse.json({
        ok: true,
        status: hasCdpSecret ? "verified_sandbox_cdp" : "verified_local_env",
        orderId,
        txHash,
        expectedAmount,
        recipient,
        baseChainId,
        hasRpcConfigured: Boolean(baseRpcUrl),
        trackerAddress,
        paymentMethodId,
      });
    }

    if (action === "payout") {
      const {
        toAddress = baseRecipient,
        amount,
        asset = "USDC",
        idempotencyKey,
        paymentMethodId = activeMethodId,
      } = body;

      if (!isValidAddress(toAddress) || !amount || Number(amount) <= 0) {
        return NextResponse.json(
          { error: "Invalid payout address or amount." },
          { status: 400 }
        );
      }

      if (!idempotencyKey) {
        return NextResponse.json(
          { error: "Idempotency key is required." },
          { status: 400 }
        );
      }

      if (inactiveMethodId && paymentMethodId === inactiveMethodId) {
        return NextResponse.json(
          {
            ok: false,
            status: "payout_rejected_inactive_method",
            paymentMethodId,
            message: "Cannot execute payout using an Inactive payment method.",
          },
          { status: 422 }
        );
      }

      return NextResponse.json({
        ok: true,
        status: hasCdpSecret ? "queued_sandbox_cdp" : "queued_local_env_no_cdp_secret",
        toAddress,
        amount,
        asset,
        baseChainId,
        baseRecipient,
        trackerAddress,
        paymentMethodId,
        idempotencyKey,
        keyProfile: apiKeyName,
      });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: "Internal server error while processing wallet request." },
      { status: 500 }
    );
  }
}
