
import crypto from "node:crypto";

const records = [
  {
    udyam_number: "UDYAM-TN-00-0000001",
    enterprise_name: "Sunrise Components",
    organisation_type: "Proprietorship",
    major_activity: "Manufacturing",
    category: "Micro",
    investment_crore: 0.45,
    turnover_crore: 1.8,
    state: "Tamil Nadu",
    district: "Chennai",
    status: "Active"
  },
  {
    udyam_number: "UDYAM-KA-00-0000002",
    enterprise_name: "BluePeak Digital Services",
    organisation_type: "Partnership",
    major_activity: "Services",
    category: "Micro",
    investment_crore: 0.8,
    turnover_crore: 4.2,
    state: "Karnataka",
    district: "Bengaluru Urban",
    status: "Active"
  },
  {
    udyam_number: "UDYAM-MH-00-0000003",
    enterprise_name: "Western Fabricators",
    organisation_type: "Private Limited Company",
    major_activity: "Manufacturing",
    category: "Small",
    investment_crore: 12,
    turnover_crore: 62,
    state: "Maharashtra",
    district: "Pune",
    status: "Active"
  },
  {
    udyam_number: "UDYAM-TN-00-0000004",
    enterprise_name: "GreenLeaf Foods",
    organisation_type: "LLP",
    major_activity: "Manufacturing",
    category: "Micro",
    investment_crore: 1.1,
    turnover_crore: 7.5,
    state: "Tamil Nadu",
    district: "Coimbatore",
    status: "Active"
  },
  {
    udyam_number: "UDYAM-DL-00-0000005",
    enterprise_name: "NorthStar Logistics",
    organisation_type: "Private Limited Company",
    major_activity: "Services",
    category: "Medium",
    investment_crore: 78,
    turnover_crore: 310,
    state: "Delhi",
    district: "New Delhi",
    status: "Active"
  }
];

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "Content-Type, X-API-Key, X-Admin-Token, Authorization",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
};

const response = (data, status = 200) =>
  new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      ...cors,
      "Content-Type": "application/json"
    }
  });

const b64 = (s) => Buffer.from(s).toString("base64url");

function sign(payload, secret) {
  return crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
}

function validKey(key, secret) {
  try {
    const raw = key.replace(/^udyam_/, "");
    const [p, s] = raw.split(".");

    if (!p || !s || sign(p, secret) !== s) {
      return false;
    }

    const data = JSON.parse(
      Buffer.from(p, "base64url").toString()
    );

    return data.exp > Date.now();
  } catch {
    return false;
  }
}

function classify(investment, turnover) {
  if (investment <= 2.5 && turnover <= 10) {
    return "Micro";
  }

  if (investment <= 25 && turnover <= 100) {
    return "Small";
  }

  if (investment <= 125 && turnover <= 500) {
    return "Medium";
  }

  return "Above MSME limits";
}

export default async (req) => {

  // Handle browser preflight requests
  if (req.method === "OPTIONS") {
    return new Response("", {
      status: 204,
      headers: cors
    });
  }

  const url = new URL(req.url);

  let path = url.pathname
    .replace(/^\/\.netlify\/functions\/api/, "")
    .replace(/^\/api/, "") || "/";

  // 1. Public API health check
  if (path === "/health") {
    return response({
      status: "ok",
      service: "Udyam Mock Bureau API",
      version: "1.0.0",
      data_type: "fictional_demo_data"
    });
  }

  // 2. Public API documentation
  if (path === "/openapi.json") {
    return response({
      openapi: "3.0.0",
      info: {
        title: "Udyam Mock Bureau API",
        version: "1.0.0"
      },
      servers: [{ url: "/api" }],
      paths: {
        "/health": {
          get: { summary: "API health" }
        },
        "/enterprises": {
          get: { summary: "List synthetic enterprises" }
        },
        "/udyam/{udyam_number}": {
          get: { summary: "Get synthetic enterprise record" }
        },
        "/classification": {
          get: { summary: "Classification thresholds" },
          post: { summary: "Calculate demo classification" }
        }
      }
    });
  }

  // 3. Public classification thresholds
  if (path === "/classification" && req.method === "GET") {
    return response({
      effective_from: "2025-04-01",
      currency: "INR",
      unit: "crore",
      categories: {
        Micro: {
          investment_limit: 2.5,
          turnover_limit: 10
        },
        Small: {
          investment_limit: 25,
          turnover_limit: 100
        },
        Medium: {
          investment_limit: 125,
          turnover_limit: 500
        }
      },
      note: "Educational demo; thresholds shown for demonstration."
    });
  }

  // 4. Public registration classification preview
  if (path === "/classification" && req.method === "POST") {
    let data;

    try {
      data = await req.json();
    } catch {
      return response({
        error: "Invalid JSON"
      }, 400);
    }

    const investment = Number(data.investment_crore);
    const turnover = Number(data.turnover_crore);

    if (
      !Number.isFinite(investment) ||
      !Number.isFinite(turnover) ||
      investment < 0 ||
      turnover < 0
    ) {
      return response({
        error: "Investment and turnover must be non-negative numbers."
      }, 400);
    }

    return response({
      enterprise_name: String(
        data.enterprise_name || "Demo enterprise"
      ),
      organisation_type: String(
        data.organisation_type || "Not specified"
      ),
      major_activity: String(
        data.major_activity || "Not specified"
      ),
      investment_crore: investment,
      turnover_crore: turnover,
      classification: classify(investment, turnover),
      data_type: "calculated_demo_result",
      note: "This is not an official MSME classification or registration."
    });
  }

  const secret = process.env.UDYAM_KEY_SECRET || "";

  // 5. Admin-only API key generation
  if (path === "/admin/keys" && req.method === "POST") {
    const admin = process.env.UDYAM_ADMIN_TOKEN || "";

    if (
      !admin ||
      req.headers.get("x-admin-token") !== admin
    ) {
      return response({
        error: "Unauthorized",
        message: "Administrator authentication required."
      }, 401);
    }

    if (!secret) {
      return response({
        error: "Server configuration error",
        message: "UDYAM_KEY_SECRET is not configured."
      }, 500);
    }

    const payload = b64(JSON.stringify({
      iat: Date.now(),
      exp: Date.now() + 90 * 24 * 60 * 60 * 1000,
      scope: "udyam:read",
      id: crypto.randomUUID()
    }));

    return response({
      api_key: "udyam_" + payload + "." + sign(payload, secret),
      expires_in_days: 90,
      message: "Store this key securely. It will not be shown again."
    }, 201);
  }

  // 6. API key validation for protected endpoints
  const key =
    req.headers.get("x-api-key") ||
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
    "";

  if (!secret || !key || !validKey(key, secret)) {
    return response({
      error: "Unauthorized",
      message: "A valid API key is required. Ask the project administrator for an individual demo key."
    }, 401);
  }

  // 7. Protected enterprise directory
  if (path === "/enterprises" && req.method === "GET") {
    return response({
      count: records.length,
      data: records
    });
  }

  // 8. Protected individual enterprise lookup
  if (path.startsWith("/udyam/") && req.method === "GET") {
    const number = decodeURIComponent(
      path.split("/")[2] || ""
    ).toUpperCase();

    const item = records.find(
      (record) => record.udyam_number === number
    );

    return item
      ? response({ data: item })
      : response({
          error: "Not found",
          message: "No matching synthetic record."
        }, 404);
  }

  return response({
    error: "Not found"
  }, 404);
};
