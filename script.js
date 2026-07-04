const form = document.querySelector("#waitlist");
const note = document.querySelector("#form-note");
const submitButton = form?.querySelector("button");

const params = new URLSearchParams(window.location.search);
const source = params.get("utm_source") || params.get("ref") || "direct";

function setNote(message, type) {
  note.textContent = message;
  note.className = type ? `form-note ${type}` : "form-note";
}

function normalizeEmail(value) {
  return value.trim().toLowerCase();
}

async function saveToSupabase(payload) {
  const config = window.POLARIS_CONFIG || {};
  const url = config.supabaseUrl;
  const key = config.supabaseAnonKey;

  if (!url || !key) {
    const local = JSON.parse(localStorage.getItem("polaris_waitlist") || "[]");
    local.push({ ...payload, created_at: new Date().toISOString() });
    localStorage.setItem("polaris_waitlist", JSON.stringify(local));
    return { mode: "local" };
  }

  const response = await fetch(`${url}/rest/v1/waitlist`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: key,
      Authorization: `Bearer ${key}`,
      Prefer: "return=minimal",
    },
    body: JSON.stringify(payload),
  });

  if (response.status === 409) {
    return { mode: "duplicate" };
  }

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || "Could not join the waitlist.");
  }

  return { mode: "remote" };
}

form?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const email = normalizeEmail(String(formData.get("email") || ""));
  const role = String(formData.get("role") || "student");

  if (!email || !email.includes("@")) {
    setNote("Add a real email so we can send early access.", "bad");
    return;
  }

  submitButton.disabled = true;
  setNote("Saving your spot...", "");

  try {
    const result = await saveToSupabase({
      email,
      role,
      source,
      user_agent: navigator.userAgent,
    });

    form.reset();

    if (result.mode === "duplicate") {
      setNote("You are already on the list. Good signal.", "good");
    } else if (result.mode === "local") {
      setNote("Saved in local demo mode. Add Supabase keys before sharing this page.", "good");
    } else {
      setNote("You are on the list. We will send early access when it is ready.", "good");
    }
  } catch (error) {
    setNote("Something did not save. Try again in a minute.", "bad");
    console.error(error);
  } finally {
    submitButton.disabled = false;
  }
});
