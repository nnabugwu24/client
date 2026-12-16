import crypto from "crypto";

const BASE_URL =
  process.env.KUDA_ENV === "production"
    ? "https://kuda-openapi.kuda.com/v2.1"
    : "https://kuda-openapi-uat.kudabank.com/v2.1";

export async function getKudaToken() {
  const response = await fetch(
    `${BASE_URL}/Account/GetToken`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: process.env.KUDA_BUSINESS_EMAIL,
        apiKey: process.env.KUDA_API_KEY
      })
    }
  );

  const token = (await response.text()).trim();

  if (!response.ok || !token) {
    throw new Error("Kuda authentication failed");
  }

  return token;
}

export async function kudaRequest(serviceType, data = {}) {
  const token = await getKudaToken();

  const requestRef =
    `ENCO${Date.now()}${Math.floor(Math.random() * 1000)}`;

  const response = await fetch(BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      serviceType,
      requestRef,
      data
    })
  });

  const result = await response.text();

  let parsed;

  try {
    parsed = JSON.parse(result);
  } catch {
    throw new Error("Invalid Kuda API response");
  }

  if (!response.ok || parsed.status !== true) {
    throw new Error(
      parsed.message || "Kuda API request failed"
    );
  }

  return parsed;
}
