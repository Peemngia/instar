/* INSTAR User Portal Controller — Vercel Production Ready by [💀WROM DARAMK💀] */
(() => {
  "use strict";

  const SESSION_KEY = "instar_user_token_v1";
  const LANG_KEY = "instar_ui_lang_v1";
  const HWID_KEY = "instar_web_device_hwid_v1";
  
  // เมื่อ Deploy ขึ้น Vercel แล้ว เส้นทางนี้จะวิ่งผ่าน vercel.json rewrites ไปยัง API ของคุณทันทีโดยไร้ปัญหา CORS
  const CUSTOM_KEY_API_URL = "/api/verify";

  // สร้าง/จำรหัสประจำเครื่อง (HWID) ไว้ใน localStorage ให้คงที่ทุกครั้งที่เข้าเว็บจากเครื่องเดิม
  function getWebDeviceHwid() {
    let existing = "";
    try { existing = String(localStorage.getItem(HWID_KEY) || "").trim(); } catch (_) {}
    if (!existing) {
      existing = "web_" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      try { localStorage.setItem(HWID_KEY, existing); } catch (_) {}
    }
    return existing;
  }

  const I18N = {
    th: {
      pageLogin: "INSTAR — เข้าสู่ระบบ",
      pagePortal: "INSTAR — คอนโซล",
      accessKey: "คีย์ใช้งาน",
      paste: "วาง",
      unlock: "ปลดล็อก",
      unlocking: "กำลังตรวจ...",
      navHome: "หน้าแรก",
      navFeatures: "ฟีเจอร์",
      navSkins: "สกิน",
      navAccount: "บัญชี",
      logout: "ออก",
      signOut: "ออกจากระบบ",
      enterKey: "กรุณากรอกคีย์ใช้งาน",
      loginOk: "เข้าสู่ระบบสำเร็จ",
      signedOut: "ออกจากระบบแล้ว",
      updateFailed: "เชื่อมต่อระบบ Key Gen ไม่สำเร็จ",
      copied: "คัดลอกแล้ว",
      copyFailed: "คัดลอกไม่สำเร็จ",
    },
    en: {
      pageLogin: "INSTAR — Sign In",
      pagePortal: "INSTAR — Console",
      accessKey: "Access Key",
      paste: "Paste",
      unlock: "Unlock",
      unlocking: "Checking...",
      navHome: "Home",
      navFeatures: "Features",
      navSkins: "Skins",
      navAccount: "Account",
      logout: "Sign Out",
      signOut: "Signed out",
      enterKey: "Enter your access key",
      loginOk: "Signed in successfully",
      signedOut: "Signed out",
      updateFailed: "Key Gen connection failed",
      copied: "Copied",
      copyFailed: "Copy failed",
    },
  };

  const state = {
    token: null,
    lang: localStorage.getItem(LANG_KEY) === "en" ? "en" : "th",
    activeTab: "home",
    keyInfo: null,
  };

  const $ = (id) => document.getElementById(id);

  function t(key) {
    const dict = I18N[state.lang] || I18N.th;
    return dict[key] !== undefined ? dict[key] : key;
  }

  function showToast(msg, kind = "success") {
    const stack = $("toastContainer");
    if (!stack || !msg) return;
    const node = document.createElement("div");
    node.className = "toast " + (kind === "err" ? "is-error" : "is-success");
    node.textContent = msg;
    stack.appendChild(node);
    setTimeout(() => node.remove(), 2500);
  }

  async function submitLogin(keyVal) {
    const clean = String(keyVal || "").trim();
    if (!clean) {
      $("loginErrorText").textContent = t("enterKey");
      $("loginErrorBox").classList.remove("hidden");
      return;
    }
    $("loginErrorBox").classList.add("hidden");
    const btn = $("loginSubmitBtn");
    const txt = $("loginSubmitText");
    if (btn) btn.disabled = true;
    if (txt) txt.textContent = t("unlocking");

    try {
      const targetUrl = CUSTOM_KEY_API_URL;
      console.log("[+] Verifying key on Vercel:", targetUrl);

      const res = await fetch(targetUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: clean, hwid: getWebDeviceHwid() }),
      });
      
      const data = await res.json().catch(() => ({}));
      console.log("[+] API Response:", data);

      const isSuccess = res.ok && (
        data.success === true || 
        data.ok === true || 
        data.valid === true || 
        data.status === "active" || 
        data.status === "success" ||
        data.code === 200 ||
        res.status === 200
      );

      if (isSuccess) {
        state.token = data.token || "custom_token_" + clean;
        localStorage.setItem(SESSION_KEY, state.token);

        $("loginView").classList.add("hidden");
        $("dashboardView").classList.remove("hidden");
        showToast(t("loginOk"), "success");
      } else {
        throw new Error(data.message || data.error || "Key ไม่ถูกต้องหรือหมดอายุ");
      }
    } catch (err) {
      console.error("[-] Login error:", err);
      $("loginErrorText").textContent = err.message || t("updateFailed");
      $("loginErrorBox").classList.remove("hidden");
    } finally {
      if (btn) btn.disabled = false;
      if (txt) txt.textContent = t("unlock");
    }
  }

  function applyLanguage(lang) {
    state.lang = lang === "en" ? "en" : "th";
    localStorage.setItem(LANG_KEY, state.lang);
    document.documentElement.lang = state.lang;
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.dataset.i18n;
      const val = t(key);
      if (val !== key) node.textContent = val;
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyLanguage(state.lang);
    
    document.querySelectorAll("[data-lang]").forEach((btn) => {
      btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
    });

    const form = $("loginForm");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        submitLogin($("licenseKeyInput").value);
      });
    }

    const logoutBtn = $("logoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        localStorage.removeItem(SESSION_KEY);
        $("dashboardView").classList.add("hidden");
        $("loginView").classList.remove("hidden");
        showToast(t("signedOut"), "info");
      });
    }

    const saved = localStorage.getItem(SESSION_KEY);
    if (saved) {
      state.token = saved;
      $("loginView").classList.add("hidden");
      $("dashboardView").classList.remove("hidden");
    }
  });
})();