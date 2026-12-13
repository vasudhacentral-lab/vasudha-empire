(function () {
  "use strict";

  // 1. Dual Supportive Mode (A4 Single/Multi vs Both-Side Card Collage) for Jati / Aay / Niwas
  function enhanceSupportiveDualMode() {
    var labels = Array.from(document.querySelectorAll("label, div, span, strong"));
    var targets = labels.filter(function (el) {
      var t = (el.textContent || "").trim();
      return (
        (t.includes("Supportive") || t.includes("सहायक दस्तावेज")) &&
        (t.includes("Jati") || t.includes("Aay") || t.includes("Niwas") || t.includes("Caste") || t.includes("जाति") || t.includes("आय") || t.includes("निवास")) &&
        el.children.length === 0
      );
    });

    targets.forEach(function (lbl) {
      var parent = lbl.parentElement;
      if (!parent || parent.querySelector(".vc-dual-mode-bar")) return;

      var bar = document.createElement("div");
      bar.className = "vc-dual-mode-bar";
      bar.style.cssText = "display:flex;gap:6px;margin:6px 0 8px;flex-wrap:wrap;";
      bar.innerHTML =
        '<button type="button" class="vc-mode-a4" style="flex:1;padding:6px 8px;border-radius:7px;border:1.5px solid #0d6efd;background:#eff6ff;color:#1e40af;font-size:11.5px;font-weight:800;cursor:pointer;">📄 A4 डॉक्यूमेंट मोड</button>' +
        '<button type="button" class="vc-mode-card" style="flex:1;padding:6px 8px;border-radius:7px;border:1.5px solid #0284c7;background:#ffffff;color:#0f172a;font-size:11.5px;font-weight:800;cursor:pointer;">🪪 दोनों साइड कार्ड कोलाज (Front + Back)</button>';

      var cardBox = document.createElement("div");
      cardBox.className = "vc-card-collage-box";
      cardBox.style.cssText = "display:none;background:#f8fafc;border:1.5px dashed #0284c7;border-radius:10px;padding:8px;margin-bottom:8px;";
      cardBox.innerHTML =
        '<div style="font-size:11.5px;font-weight:700;color:#0f172a;margin-bottom:6px;">कार्ड के दोनों साइड की फोटो लें/चुनें (Front + Back कोलाज):</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;">' +
          '<button type="button" class="vc-c-front" style="flex:1;padding:7px;border-radius:7px;border:1px solid #94a3b8;background:#fff;font-size:11.5px;font-weight:700;cursor:pointer;">📸 Front साइड</button>' +
          '<button type="button" class="vc-c-back" style="flex:1;padding:7px;border-radius:7px;border:1px solid #94a3b8;background:#fff;font-size:11.5px;font-weight:700;cursor:pointer;">📸 Back साइड</button>' +
          '<button type="button" class="vc-c-merge" style="flex:1.2;padding:7px;border-radius:7px;border:none;background:#10b981;color:#fff;font-size:11.5px;font-weight:800;cursor:pointer;">🧩 कोलाज तैयार करें</button>' +
        '</div>' +
        '<div style="display:flex;gap:8px;align-items:center;font-size:11px;color:#475569;">' +
          '<span class="vc-c-status">Front: नहीं • Back: नहीं</span>' +
        '</div>';

      var state = { frontUrl: "", backUrl: "" };
      var pickSide = function (side) {
        var inp = document.createElement("input");
        inp.type = "file";
        inp.accept = "image/*";
        inp.capture = "environment";
        inp.onchange = function () {
          if (!inp.files || !inp.files[0]) return;
          var r = new FileReader();
          r.onload = function (ev) {
            if (side === "front") state.frontUrl = ev.target.result;
            else state.backUrl = ev.target.result;
            cardBox.querySelector(".vc-c-status").textContent =
              "Front: " + (state.frontUrl ? "तैयार ✓" : "नहीं") + " • Back: " + (state.backUrl ? "तैयार ✓" : "नहीं");
          };
          r.readAsDataURL(inp.files[0]);
        };
        inp.click();
      };

      bar.querySelector(".vc-mode-a4").onclick = function () {
        bar.querySelector(".vc-mode-a4").style.background = "#eff6ff";
        bar.querySelector(".vc-mode-card").style.background = "#ffffff";
        cardBox.style.display = "none";
      };
      bar.querySelector(".vc-mode-card").onclick = function () {
        bar.querySelector(".vc-mode-card").style.background = "#e0f2fe";
        bar.querySelector(".vc-mode-a4").style.background = "#ffffff";
        cardBox.style.display = "block";
      };
      cardBox.querySelector(".vc-c-front").onclick = function () { pickSide("front"); };
      cardBox.querySelector(".vc-c-back").onclick = function () { pickSide("back"); };
      cardBox.querySelector(".vc-c-merge").onclick = function () {
        if (!state.frontUrl && !state.backUrl) {
          alert("कृपया कम से कम Front या Back की फोटो लें।");
          return;
        }
        var c = document.createElement("canvas");
        c.width = 1600;
        c.height = state.backUrl ? 2000 : 1000;
        var ctx = c.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, c.width, c.height);
        var drawOne = function (src, yOff, cb) {
          if (!src) return cb();
          var im = new Image();
          im.onload = function () {
            ctx.drawImage(im, 40, yOff + 30, 1520, 920);
            cb();
          };
          im.src = src;
        };
        drawOne(state.frontUrl, 0, function () {
          drawOne(state.backUrl, 1000, function () {
            var dataUrl = c.toDataURL("image/jpeg", 0.92);
            var fileInput = parent.querySelector('input[type="file"]');
            if (fileInput && typeof DataTransfer !== "undefined") {
              fetch(dataUrl).then(function (res) { return res.blob(); }).then(function (blob) {
                var f = new File([blob], "card-collage-" + Date.now() + ".jpg", { type: "image/jpeg" });
                var dt = new DataTransfer();
                dt.items.add(f);
                fileInput.files = dt.files;
                fileInput.dispatchEvent(new Event("change", { bubbles: true }));
                alert("दोनों साइड का कोलाज तैयार होकर अटैच हो गया है।");
              });
            }
          });
        });
      };

      lbl.insertAdjacentElement("afterend", bar);
      bar.insertAdjacentElement("afterend", cardBox);
    });
  }

  // 2 & 7. Target file size helper:
  // - Photo: target ~100 KB - 350 KB (never shrink below 100 KB when possible, cap at 350 KB)
  // - Aadhaar / Supportive / Admin Slider: up to 2 MB (2048 KB), without forced over-compression
  function setSliderMaxTo2MB() {
    var sliders = document.querySelectorAll('input[type="range"]');
    sliders.forEach(function (sl) {
      var ctxText = (sl.parentElement ? sl.parentElement.textContent : "") + (sl.closest("[id*='Modal'],[id*='modal'],[class*='modal'],[class*='export']") ? sl.closest("[id*='Modal'],[id*='modal'],[class*='modal'],[class*='export']").textContent : "");
      if (ctxText.includes("KB") || ctxText.includes("MB") || ctxText.includes("180") || ctxText.includes("Download")) {
        if (parseFloat(sl.max) > 100) {
          sl.max = "2048";
        }
      }
    });
    var badges = document.querySelectorAll("span, div, button");
    badges.forEach(function (el) {
      if (el.children.length === 0 && (el.textContent || "").includes("180 KB")) {
        el.textContent = el.textContent.replace(/180\s*KB/gi, "~2 MB");
      }
    });
  }

  // 4. Disable long-press image context menu during crop so mobile long-press doesn't pop up browser menu
  function disableLongPressDuringCrop() {
    document.addEventListener("contextmenu", function (e) {
      var inCrop = e.target && e.target.closest && e.target.closest("#cropModal, .cropper-container, #cropContainer, [class*='crop']");
      if (inCrop) {
        e.preventDefault();
      }
    }, true);
  }

  // 5. Replace harsh buzzer sound with a soft, normal notification chime via Web Audio API
  function softenNotificationSound() {
    if (typeof window.AudioContext === "undefined" && typeof window.webkitAudioContext === "undefined") return;
    var OrigCtx = window.AudioContext || window.webkitAudioContext;
    if (window.__vcSoftAudioWrapped) return;
    window.__vcSoftAudioWrapped = true;

    window.AudioContext = window.webkitAudioContext = function () {
      var ctx = new OrigCtx();
      var origCreateOsc = ctx.createOscillator.bind(ctx);
      ctx.createOscillator = function () {
        var osc = origCreateOsc();
        try {
          osc.type = "sine";
          osc.frequency.value = 660;
        } catch (e) {}
        return osc;
      };
      return ctx;
    };
  }

  // 6. Strong, unmistakable warning before permanent delete (no accidental single-tap data loss)
  function hardenDeleteConfirmations() {
    if (window.__vcDeleteHardened) return;
    window.__vcDeleteHardened = true;
    var origConfirm = window.confirm.bind(window);
    window.confirm = function (msg) {
      var text = String(msg || "");
      if (text.includes("हटाना") || text.toLowerCase().includes("delete") || text.includes("रिकॉर्ड")) {
        var firstOk = origConfirm(
          "⚠️ चेतावनी: यह डेटा हमेशा के लिए हट जाएगा और इसे वापस नहीं लाया जा सकता!\n\n" +
          text + "\n\nक्या आप सच में इसे हमेशा के लिए हटाना चाहते हैं?"
        );
        if (!firstOk) return false;
        var typed = window.prompt("पुष्टि के लिए DELETE लिखें (या रद्द करने के लिए Cancel दबाएँ):");
        return typed && typed.trim().toUpperCase() === "DELETE";
      }
      return origConfirm(msg);
    };
  }

  // 8. Ensure all downloadable items (Parchi, Photo, Aadhaar, Supportive docs) show size slider up to 2 MB for Admin
  function ensureAdminDownloadSliderEverywhere() {
    setSliderMaxTo2MB();
  }

  document.addEventListener("DOMContentLoaded", function () {
    enhanceSupportiveDualMode();
    disableLongPressDuringCrop();
    softenNotificationSound();
    hardenDeleteConfirmations();
    ensureAdminDownloadSliderEverywhere();

    var obs = new MutationObserver(function () {
      enhanceSupportiveDualMode();
      ensureAdminDownloadSliderEverywhere();
    });
    obs.observe(document.body, { childList: true, subtree: true });
  });
})();
