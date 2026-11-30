/* Lead intake client.
   Local preview: POST /api/leads/intake (server.py).
   Live GitHub Pages: Formsubmit email to kfairley9999@gmail.com (same free endpoint already used on Kevin's COI page).
   Never put service-role keys or Pulse MCP tokens in this file. */
(function (root) {
  async function submitLocal(payload, photo) {
    var res;
    if (photo) {
      var fd = new FormData();
      Object.keys(payload).forEach(function (k) {
        fd.append(k, payload[k] == null ? "" : String(payload[k]));
      });
      fd.append("photo", photo);
      res = await fetch("/api/leads/intake", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: fd,
      });
    } else {
      res = await fetch("/api/leads/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
    }
    const data = await res.json().catch(function () { return {}; });
    if (!res.ok) {
      var err = new Error(data.error || "The request could not be saved.");
      err.details = data;
      throw err;
    }
    return data;
  }

  async function submitFormsubmit(payload, photo) {
    var TO = "kfairley9999@gmail.com";
    var test = /\bTEST\b/i.test([payload.name, payload.notes].join(" "));
    var fd = new FormData();
    fd.append("_subject", (test ? "TEST " : "") + "New LA Yard " + (payload.vertical || "lead") + " request: " + (payload.name || ""));
    fd.append("_template", "table");
    fd.append("_captcha", "false");
    fd.append("_replyto", payload.email || "");
    fd.append("Name", payload.name || "");
    fd.append("Phone", payload.phone || "");
    fd.append("Email", payload.email || "");
    fd.append("Address", payload.address || "");
    fd.append("City", payload.city || "");
    fd.append("ZIP", payload.zip || "");
    fd.append("Vertical", payload.vertical || "");
    fd.append("Project type", payload.project_type || "");
    fd.append("Job size", payload.approx_size || "");
    fd.append("Timeline", payload.timeframe || "");
    fd.append("Budget range", payload.budget_range || "");
    fd.append("Notes", payload.notes || "");
    fd.append("TCPA consent", payload.tcpa_consent ? "yes" : "no");
    fd.append("Form version", payload.form_version || "");
    fd.append("Page", payload.page || "");
    fd.append("Submitted at", payload.submitted_at || "");
    if (photo) {
      fd.append("photo", photo, photo.name || "yard-photo.jpg");
    }
    var res = await fetch("https://formsubmit.co/ajax/" + TO, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: fd,
    });
    var data = await res.json().catch(function () { return {}; });
    var ok = res.ok && data && (data.success === true || data.success === "true");
    if (!ok) {
      throw new Error((data && data.message) || "The request could not be sent. You can email kfairley9999@gmail.com directly.");
    }
    return { ok: true, id: "email", backend: "formsubmit" };
  }

  root.submitLead = function (payload, photo) {
    var mode = root.LA_LEADS_BACKEND;
    if (!mode) {
      mode = /github\.io$/i.test(location.hostname) ? "formsubmit" : "local";
    }
    if (mode === "formsubmit") return submitFormsubmit(payload, photo);
    return submitLocal(payload, photo);
  };
})(window);
