import { apiRequest } from "@/lib/api";

type ApiEnvelope<T> = {
  data: T;
  meta?: unknown;
};

export type ReferralSummary = {
  referral_code: string;
  referrals: {
    total: number;
    pending_verification: number;
    verified: number;
    qualified: number;
  };
  referred_by: {
    referrer_name: string;
    status: string;
    joined_at: string;
  } | null;
};

export type ReferralInvitationStatus =
  | "pending_delivery"
  | "sent"
  | "delivery_failed"
  | "accepted"
  | "expired"
  | "revoked";

export type ReferralInvitation = {
  id: string;
  email: string;
  status: ReferralInvitationStatus;
  sent_at: string | null;
  expires_at: string;
  created_at: string;
};

export type ReferralInvitations = {
  items: ReferralInvitation[];
  pagination: {
    limit: number;
    next_cursor: string | null;
    has_more: boolean;
  };
};

export type CreateReferralInvitationResponse = {
  accepted: boolean;
  invitation: {
    id: string;
    status: "sent" | "delivery_failed";
  };
};

export async function getReferralSummary(): Promise<ReferralSummary> {
  const response = await apiRequest<ApiEnvelope<ReferralSummary>>(
    "/v1/referrals/me",
    { method: "GET" },
  );

  return response.data;
}

export async function getReferralInvitations(options?: {
  limit?: number;
  cursor?: string | null;
}): Promise<ReferralInvitations> {
  const params = new URLSearchParams();

  if (options?.limit) {
    params.set("limit", String(options.limit));
  }

  if (options?.cursor) {
    params.set("cursor", options.cursor);
  }

  const query = params.toString();
  const endpoint = `/v1/referrals/me/invitations${query ? `?${query}` : ""}`;

  const response = await apiRequest<ApiEnvelope<ReferralInvitations>>(
    endpoint,
    { method: "GET" },
  );

  return response.data;
}

export async function createReferralInvitation(
  email: string,
  idempotencyKey: string,
): Promise<CreateReferralInvitationResponse> {
  const response = await apiRequest<
    ApiEnvelope<CreateReferralInvitationResponse>
  >("/v1/referrals/invitations", {
    method: "POST",
    headers: {
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({ email }),
  });

  return response.data;
}
