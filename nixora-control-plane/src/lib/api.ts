const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

type ApiErrorResponse = {
  message?: string;
  code?: string;
  error?:
    | string
    | {
        message?: string;
        code?: string;
      };
};

export class ApiError extends Error {
  status: number;
  data: unknown;
  code?: string;

  constructor(message: string, status: number, data: unknown, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
    this.code = code;
  }
}

function handleExpiredSession() {
  if (typeof window === "undefined") return;

  sessionStorage.removeItem("access_token");
  sessionStorage.removeItem("refresh_token");
  sessionStorage.removeItem("user_id");

  window.location.replace("/sign-in");
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error(
      "API URL is not configured. Add NEXT_PUBLIC_API_BASE_URL to .env.local",
    );
  }

  const baseUrl = API_BASE_URL.replace(/\/+$/, "");
  const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;

  const headers = new Headers(options.headers);

  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (typeof window !== "undefined" && !headers.has("Authorization")) {
    const accessToken = sessionStorage.getItem("access_token");

    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }
  }

  let response: Response;

  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      "Unable to connect to the server. Please check your connection and API URL.",
    );
  }

  const responseText = await response.text();

  let data: unknown = null;

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = responseText;
    }
  }

  if (!response.ok) {
    const errorData =
      typeof data === "object" && data !== null
        ? (data as ApiErrorResponse)
        : {};

    const nestedError =
      typeof errorData.error === "object" && errorData.error !== null
        ? errorData.error
        : undefined;

    const message =
      nestedError?.message ||
      errorData.message ||
      (typeof errorData.error === "string" ? errorData.error : undefined) ||
      `Request failed with status ${response.status}`;

    const code = nestedError?.code || errorData.code;

    if (response.status === 401 && code === "ACCESS_TOKEN_EXPIRED") {
      handleExpiredSession();
    }

    throw new ApiError(message, response.status, data, code);
  }

  return data as T;
}

export function apiUploadWithProgress<T>(
  endpoint: string,
  body: FormData,
  onProgress: (percentage: number) => void,
): Promise<T> {
  return new Promise((resolve, reject) => {
    if (!API_BASE_URL) {
      reject(
        new Error(
          "API URL is not configured. Add NEXT_PUBLIC_API_BASE_URL to .env.local",
        ),
      );
      return;
    }

    const baseUrl = API_BASE_URL.replace(/\/+$/, "");
    const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    const xhr = new XMLHttpRequest();

    xhr.open("POST", `${baseUrl}${path}`);

    if (typeof window !== "undefined") {
      const accessToken = sessionStorage.getItem("access_token");

      if (accessToken) {
        xhr.setRequestHeader("Authorization", `Bearer ${accessToken}`);
      }
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percentage = Math.floor((event.loaded / event.total) * 100);

        // 100% is reserved for successful server confirmation.
        onProgress(Math.min(percentage, 99));
      }
    };

    xhr.onload = () => {
      let data: unknown = null;

      if (xhr.responseText) {
        try {
          data = JSON.parse(xhr.responseText);
        } catch {
          data = xhr.responseText;
        }
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        resolve(data as T);
        return;
      }

      const errorData =
        typeof data === "object" && data !== null
          ? (data as ApiErrorResponse)
          : {};

      const nestedError =
        typeof errorData.error === "object" && errorData.error !== null
          ? errorData.error
          : undefined;

      const message =
        nestedError?.message ||
        errorData.message ||
        (typeof errorData.error === "string" ? errorData.error : undefined) ||
        `Request failed with status ${xhr.status}`;

      const code = nestedError?.code || errorData.code;

      if (xhr.status === 401 && code === "ACCESS_TOKEN_EXPIRED") {
        handleExpiredSession();
      }

      reject(new ApiError(message, xhr.status, data, code));
    };

    xhr.onerror = () => {
      reject(
        new Error(
          "Unable to connect to the server. Please check your connection and API URL.",
        ),
      );
    };

    xhr.onabort = () => {
      reject(new Error("File upload was cancelled."));
    };

    xhr.send(body);
  });
}

interface RefreshResponse {
  data: {
    access_token?: string;
    refresh_token: string;
    token_type?: string;
    expires_in?: number;
    expires_at: string;
  };
}

export async function refreshSession() {
  if (typeof window === "undefined") {
    throw new Error("Session refresh is only available in the browser.");
  }

  const currentRefreshToken = sessionStorage.getItem("refresh_token");

  if (!currentRefreshToken) {
    throw new Error("No refresh token found. Please sign in again.");
  }

  const response = await apiRequest<RefreshResponse>("/v1/auth/refresh", {
    method: "POST",
    body: JSON.stringify({
      refresh_token: currentRefreshToken,
    }),
  });

  const result = response.data;

  if (result.refresh_token) {
    sessionStorage.setItem("refresh_token", result.refresh_token);
  }

  if (!result.access_token) {
    throw new Error("New access token was not returned by the server.");
  }

  sessionStorage.setItem("access_token", result.access_token);

  return result;
}
