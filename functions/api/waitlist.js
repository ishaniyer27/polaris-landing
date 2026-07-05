const jsonHeaders = {
  "content-type": "application/json; charset=utf-8",
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers": "content-type",
};

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: jsonHeaders,
  });
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: jsonHeaders,
  });
}

export async function onRequestPost({ request, env }) {
  let input;

  try {
    input = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid request body." }, 400);
  }

  const email = normalizeEmail(input.email);
  if (!isValidEmail(email)) {
    return jsonResponse({ error: "Please enter a valid email." }, 400);
  }

  const supabaseUrl = env.SUPABASE_URL;
  const supabaseAnonKey = env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return jsonResponse({ error: "Waitlist is not configured yet." }, 500);
  }

  const allowedRoles = new Set(["student", "parent", "counselor"]);
  const role = allowedRoles.has(input.role) ? input.role : "student";
  const source = String(input.source || "landing").slice(0, 80);
  const userAgent = request.headers.get("user-agent") || input.user_agent || "";

  const response = await fetch(`${supabaseUrl}/rest/v1/waitlist`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      apikey: supabaseAnonKey,
      authorization: `Bearer ${supabaseAnonKey}`,
      prefer: "return=minimal",
    },
    body: JSON.stringify({
      email,
      role,
      source,
      user_agent: String(userAgent).slice(0, 500),
    }),
  });

  if (response.ok || response.status === 409) {
    return jsonResponse({ ok: true });
  }

  return jsonResponse(
    { error: "Could not join the waitlist yet." },
    response.status >= 400 && response.status < 500 ? 400 : 502,
  );
}
