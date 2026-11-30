(function () {
  var form = document.getElementById("lead-form");
  if (!form) return;
  var err = document.getElementById("form-err");
  var ok = document.getElementById("form-ok");
  var btn = form.querySelector('button[type="submit"]');
  var loadedAt = Date.now();
  var MAX_PHOTO = 5 * 1024 * 1024;
  var PHOTO_TYPES = /^(image\/(jpeg|png|webp|gif|heic|heif))$/i;

  function showErr(msg) {
    err.style.display = "block";
    err.textContent = msg;
    ok.style.display = "none";
  }
  function showOk(msg) {
    ok.style.display = "block";
    ok.textContent = msg;
    err.style.display = "none";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    err.style.display = "none";
    if (form.website && form.website.value) return; // honeypot
    if (Date.now() - loadedAt < 2500) {
      showErr("Please take a moment to review the form, then submit again.");
      return;
    }
    var name = (form.name.value || "").trim();
    var phone = (form.phone.value || "").trim();
    var email = (form.email.value || "").trim();
    var address = (form.address.value || "").trim();
    var city = (form.city.value || "").trim();
    var zip = (form.zip.value || "").trim();
    var approx_size = (form.approx_size.value || "").trim();
    var timeframe = (form.timeframe && form.timeframe.value) || "";
    var budget_range = (form.budget_range && form.budget_range.value) || "";
    if (!name || !phone || !email || !address || !city || !zip || !approx_size || !timeframe || !budget_range) {
      showErr("Please enter your name, phone, email, full address, job size, timeline, and budget range.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showErr("Please check the email address.");
      return;
    }
    if (!/^[0-9+().\-\s]{7,40}$/.test(phone)) {
      showErr("Please check the phone number.");
      return;
    }
    var photo = form.photo && form.photo.files && form.photo.files[0];
    if (photo) {
      if (photo.size > MAX_PHOTO) {
        showErr("Please choose a photo under 5 MB.");
        return;
      }
      if (photo.type && !PHOTO_TYPES.test(photo.type) && !/\.(jpe?g|png|webp|gif|heic|heif)$/i.test(photo.name || "")) {
        showErr("Please upload a photo file (JPEG, PNG, WebP, or HEIC).");
        return;
      }
    }
    var payload = {
      name: name,
      phone: phone,
      email: email,
      city: city,
      zip: zip,
      address: address,
      vertical: form.vertical.value,
      project_type: (form.project_type && form.project_type.value) || "",
      approx_size: approx_size,
      timeframe: timeframe,
      budget_range: budget_range,
      notes: (form.notes.value || "").trim(),
      tcpa_consent: !!(form.tcpa_consent && form.tcpa_consent.checked),
      form_version: form.getAttribute("data-form-version") || "la-yard-referrals-2026-11-30-v2",
      page: location.pathname,
      submitted_at: new Date().toISOString(),
    };
    btn.disabled = true;
    window.submitLead(payload, photo).then(function (data) {
      btn.disabled = false;
      form.reset();
      if (data.backend === "formsubmit") {
          showOk("Thanks — we received your request and will match you with one licensed contractor for a free quote. If you checked the consent box, that consent travels with your request to that contractor.");
        } else {
          showOk("Saved locally as " + (data.id || "a draft lead") + ". This is a local draft site. It does not send your information to contractors yet.");
        }
    }).catch(function (ex) {
      btn.disabled = false;
      showErr(ex.message || "The request could not be sent. Please try again, or email kfairley9999@gmail.com.");
    });
  });
})();
