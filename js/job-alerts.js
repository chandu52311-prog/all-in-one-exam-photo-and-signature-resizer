/**
 * ExamResizer - Live Government Recruitment & Examination Notifications
 * Frontend reads only verified records from Supabase.
 * No fabricated notification, vacancy, deadline or application URL is rendered.
 */

const SUPABASE_API_URL = "https://znkwwzasysqkvtclmktd.supabase.co/rest/v1";
const SUPABASE_ANON_KEY = "sb_publishable_2BqA77mr-KyhwkqRcYMh0g_tQbM_zE9";
const IST = "Asia/Kolkata";
const OFFICIAL_DOMAINS = [
  "gov.in", "nic.in", "ibps.in", "sbi.co.in", "nta.ac.in", "iitr.ac.in"
];

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

const OFFICIAL_PORTALS = {
  UPSC: "https://upsc.gov.in/",
  SSC: "https://ssc.gov.in/",
  RAILWAYS: "https://www.rrbapply.gov.in/",
  STATE_PSC: "https://www.indiacode.nic.in/",
  APPSC: "https://psc.ap.gov.in/",
  TGPSC: "https://www.tgpsc.gov.in/",
  STATE_GOVT: "https://www.india.gov.in/topics/labour-employment",
  BANKING: "https://www.ibps.in/",
  SBI: "https://sbi.co.in/web/careers",
  DEFENCE: "https://www.indianarmy.nic.in/",
  PSU: "https://employmentnews.gov.in/",
  IBPS: "https://www.ibps.in/"
};

const CATEGORIES = [
  { key: "ALL", label: "All Active" },
  { key: "UPSC", label: "UPSC" },
  { key: "SSC", label: "SSC" },
  { key: "RAILWAYS", label: "Railways (RRB)" },
  { key: "APPSC", label: "APPSC" },
  { key: "TGPSC", label: "TGPSC" },
  { key: "STATE_PSC", label: "Other State PSCs" },
  { key: "STATE_GOVT", label: "State Government" },
  { key: "BANKING", label: "Banking" },
  { key: "DEFENCE", label: "Defence" },
  { key: "PSU", label: "PSU & Power" },
  { key: "OTHER", label: "Other Government" },
];

function parseIST(value, endOfDay = false) {
  if (!value || typeof value !== "string") return null;
  const cleaned = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) {
    const timePart = endOfDay ? "23:59:59.999" : "00:00:00.000";
    const date = new Date(`${cleaned}T${timePart}+05:30`);
    return Number.isFinite(date.getTime()) ? date : null;
  }
  const date = new Date(cleaned);
  return Number.isFinite(date.getTime()) ? date : null;
}

function formatIST(value, endOfDay = false) {
  const date = parseIST(value, endOfDay);
  if (!date) return "";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: IST,
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    }).format(date) + " IST";
  } catch {
    return "";
  }
}

function closingValue(item) {
  const values = [item?.closing_at, item?.closing_date, item?.last_date]
    .filter(value => typeof value === "string" && value.trim())
    .map(value => ({ value, date: parseIST(value, true) }))
    .filter(entry => entry.date)
    .sort((a, b) => a.date.getTime() - b.date.getTime());
  return values[0]?.value || "";
}

function openingValue(item) {
  return item?.application_start_date || item?.registration_start_date || item?.opening_date || "";
}

function hasRealValue(value) {
  if (typeof value !== "string" || !value.trim()) return false;
  const cleaned = value.trim();
  return !/^(sample|demo|test|placeholder|unknown|n\/?a|not available|not specified|recruitment notification)$/i.test(cleaned)
    && !/\b(sample|demo|placeholder|fake|guessed|test\s+(data|record|notification))\b/i.test(cleaned);
}

function isOpenRecord(item, now = new Date()) {
  if (!item || item.disabled === true) return false;
  if (item.verification_status !== "verified" || item.is_government_employer !== true) return false;
  if (!["Verified Notice", "Applications Open"].includes(item.status)) return false;
  if (!hasRealValue(item.exam_name || item.title) || !hasRealValue(item.organization || item.authority)) return false;
  if (!safeOfficialUrl(item.source_url, true)) return false;

  const released = parseIST(item.released_at, false);
  const verified = parseIST(item.verified_at, false);
  if (!released || released.getTime() > now.getTime()) return false;
  if (!verified || verified.getTime() > now.getTime()) return false;

  const rawClosing = closingValue(item);
  if (!rawClosing) return false;
  const closing = parseIST(rawClosing, true);
  if (!closing || closing.getTime() <= now.getTime()) return false;

  const rawOpening = openingValue(item);
  if (rawOpening) {
    const opening = parseIST(rawOpening, false);
    if (!opening) return false;
    if (item.status === "Applications Open" && opening.getTime() > now.getTime()) return false;
  } else if (item.status === "Applications Open") {
    return false;
  }

  if (item.application_url && (
  item.application_url_verified !== true || !safeOfficialUrl(item.application_url, true)
  )) return false;
  return true;
}

function safeOfficialUrl(value, requireSpecificPage = false) {
  if (!value || typeof value !== "string") return "";
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password) return "";
    if (requireSpecificPage && (!url.pathname || url.pathname === "/")) return "";
    const host = url.hostname.toLowerCase();
    if (!OFFICIAL_DOMAINS.some(domain => host === domain || host.endsWith(`.${domain}`))) return "";
    return url.href;
  } catch {
    return "";
  }
}

function officialNotificationUrl(item) {
  return [item?.notification_pdf_url, item?.official_notification_url]
    .map(value => safeOfficialUrl(value, true))
    .find(Boolean) || "";
}

function categoryForItem(item) {
  const explicit = String(item?.category || "").trim().toUpperCase();
  const text = `${item?.authority || ""} ${item?.title || ""} ${item?.organization || ""} ${item?.exam_name || ""}`.toUpperCase();

  // State PSC records must be split strictly by authority/title.
  if (/ANDHRA PRADESH PUBLIC SERVICE COMMISSION|\bAPPSC\b/.test(text)) return "APPSC";
  if (/TELANGANA PUBLIC SERVICE COMMISSION|\bTGPSC\b|\bTSPSC\b/.test(text)) return "TGPSC";

  if (/UNION PUBLIC SERVICE COMMISSION|\bUPSC\b/.test(text) || explicit.startsWith("UPSC")) return "UPSC";
  if (/STAFF SELECTION COMMISSION|\bSSC\b/.test(text) || explicit.startsWith("SSC")) return "SSC";
  if (/RAILWAY RECRUITMENT BOARD|\bRRB\b|\bRPF\b|\bRAILWAYS?\b/.test(text) || explicit === "RAILWAYS" || explicit === "RRB") return "RAILWAYS";
  if (/\bIBPS\b|\bSBI\b|\bRBI\b|RESERVE BANK|BANKING/.test(text) || ["BANKING","IBPS","SBI","RBI"].includes(explicit)) return "BANKING";
  if (/INDIAN ARMY|INDIAN NAVY|INDIAN AIR FORCE|\bDEFENCE\b|\bARMY\b|\bNAVY\b|\bAIR_FORCE\b/.test(text) || ["DEFENCE","ARMY","NAVY","AIR_FORCE"].includes(explicit)) return "DEFENCE";
  if (/NTPC|BHEL|POWERGRID|\bPGCIL\b|NHPC|ONGC|IOCL|GAIL|PSU|POWER UTILIT/.test(text) || explicit === "PSU" || explicit === "PSU & POWER" || explicit.startsWith("PSU")) return "PSU";

  if (explicit === "APPSC") return "APPSC";
  if (explicit === "TGPSC") return "TGPSC";
  if (explicit === "STATE_PSC") return "STATE_PSC";
  if (explicit === "STATE_GOVT") return "STATE_GOVT";
  return "OTHER";
}

function officialPortalLinks() {
  const keys = ["UPSC", "SSC", "RAILWAYS", "APPSC", "TGPSC", "STATE_GOVT", "BANKING", "DEFENCE", "PSU"];
  return keys.map(key => {
    const url = safeOfficialUrl(OFFICIAL_PORTALS[key]);
    return url
      ? `<a class="text-amber-300 underline underline-offset-2" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(key.replace("_", " "))}</a>`
      : "";
  }).filter(Boolean).join(" <span class=\"text-slate-600\">•</span> ");
}

const JobAlertsRegistry = {
  activeCategory: "ALL",
  activeOrganization: "ALL",
  records: [],
  archiveRecords: [],
  isLoading: false,
  loadError: false,
  lastSuccessfulFetch: null,
  lastFetchAttemptAt: 0,
  abortController: null,

  init() {
    if (this.initialized) return;
    this.initialized = true;
    this.renderSkeleton();
    this.fetchRecords();
    this.refreshTimer = setInterval(() => this.fetchRecords(true), 5 * 60 * 1000);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && Date.now() - this.lastFetchAttemptAt > 60 * 1000) {
        this.fetchRecords(true);
      }
    });
    setInterval(() => this.renderListing(), 60 * 1000);
  },

  renderSkeleton() {
    const root = document.getElementById("jobs-zone");
    if (!root) return;
    const staticGuide = document.getElementById("jobAlertsGuide");
    const guideHtml = staticGuide ? staticGuide.outerHTML : "";

    root.innerHTML = `
      <div class="flex items-center justify-between gap-3 pb-2 border-b border-white/10">
        <button type="button" onclick="if(typeof goHomeDashboard==='function'){goHomeDashboard();}else{switchZone('resizer-zone');}" class="exam-btn px-4 py-2 text-xs text-amber-400 border-amber-500/40 flex items-center gap-1.5">
          <span>← Back to Main Menu</span>
        </button>
        <div class="flex items-center gap-3">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Workspace • Govt Job Alerts</span>
          <button type="button" data-refresh-job-alerts class="exam-btn px-3 py-2 text-xs text-amber-300">Refresh</button>
        </div>
      </div>

      <div class="glass-card rounded-2xl p-4 sm:p-5 border border-rose-500/30 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-white/10">
          <div>
            <h2 class="font-black text-lg sm:text-xl text-white">Live Government Jobs</h2>
            <p class="text-xs text-slate-400">Verified official-source listings • IST deadline expiry • no sample or guessed job cards</p>
          </div>
          <button type="button" onclick="window.scrollTo({top: 0, behavior: 'smooth'})" class="text-xs text-amber-400 hover:underline">↑ Top of Alerts</button>
        </div>

        <div id="organizationCategoryTabs" class="grid grid-cols-2 md:grid-cols-4 gap-2">
          ${CATEGORIES.map(category => `
            <button type="button" data-category="${category.key}" id="job-category-${category.key}"
              class="exam-btn p-2.5 text-xs ${category.key === "ALL" ? "active" : ""}">
              <span>${esc(category.label)}</span>
              <span id="job-count-${category.key}" class="ml-1 inline-flex min-w-5 h-5 items-center justify-center rounded-full bg-black/20 px-1 text-[10px]">0</span>
            </button>
          `).join("")}
        </div>

        <label for="jobOrganizationFilter" class="flex flex-wrap items-center gap-2 text-xs text-slate-300">
          Organization
          <select id="jobOrganizationFilter" class="max-w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-xs text-white">
            <option value="ALL">All organizations</option>
          </select>
        </label>
        <div id="jobLastVerified" class="text-[11px] text-slate-400"></div>
        <div id="alerts-listing-container" class="space-y-3.5">
          <div class="p-4 text-center text-xs text-slate-400 border border-white/10 rounded-xl">Checking official verified records…</div>
        </div>
        ${guideHtml}
      </div>
    `;

    root.onclick = (event) => {
      const category = event.target.closest("[data-category]");
      if (category) {
        this.setCategory(category.dataset.category);
        return;
      }
      if (event.target.closest("[data-refresh-job-alerts]")) this.fetchRecords();
    };
    root.onchange = event => {
      if (event.target.id === "jobOrganizationFilter") {
        this.activeOrganization = event.target.value;
        this.renderListing();
      }
    };

    if (window.lucide) window.lucide.createIcons();
  },

  setCategory(category) {
    if (!CATEGORIES.some(item => item.key === category)) return;
    this.activeCategory = category;
    document.querySelectorAll("[id^='job-category-']").forEach(button => button.classList.remove("active"));
    document.getElementById(`job-category-${category}`)?.classList.add("active");
    this.renderListing();
  },

  async fetchRecords(silent = false) {
    if (this.abortController) this.abortController.abort();
    const controller = new AbortController();
    this.abortController = controller;
    this.lastFetchAttemptAt = Date.now();
    this.isLoading = true;
    if (!silent) this.renderListing();

    const columns = [
      "id","authority","organization","title","notification_number","exam_name",
      "posts","qualification","age_limit","fee","vacancies","application_start_date",
      "closing_at","closing_date","last_date","exam_date","official_notification_url",
      "notification_pdf_url","application_url","application_url_verified","official_portal",
      "category","state","verified_at","verification_status","is_government_employer",
      "disabled","status","released_at","source_url"
    ].join(",");

    try {
      const url = new URL(`${SUPABASE_API_URL}/live_job_alerts`);
      url.searchParams.set("select", columns);
      url.searchParams.set("order", "released_at.desc.nullslast,verified_at.desc");
      url.searchParams.set("limit", "500");

      const response = await fetch(url, {
        cache: "no-store",
        signal: controller.signal,
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          "Cache-Control": "no-cache",
          Pragma: "no-cache"
        }
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const rows = await response.json();
      if (!Array.isArray(rows)) throw new Error("Invalid notification payload");

      const now = new Date();
      const active = [];
      const archived = [];
      const seen = new Set();
      for (const row of rows) {
        if (
          !row || row.disabled === true
          || row.verification_status !== "verified"
          || row.is_government_employer !== true
          || !["Verified Notice", "Applications Open"].includes(row.status)
        ) continue;
        const key = String(row.id || `${safeOfficialUrl(row.source_url)}|${row.released_at}|${row.title}`);
        if (seen.has(key)) continue;
        seen.add(key);
        const rawClosing = closingValue(row);
        const closing = parseIST(rawClosing, true);
        if (!closing) {
          continue;
        }
        if (closing.getTime() <= now.getTime()) {
          archived.push({ ...row, _category: categoryForItem(row), _archivedReason: "Application Closed" });
        } else if (isOpenRecord(row, now)) {
          active.push({ ...row, _category: categoryForItem(row) });
        }
      }
      this.records = active;
      this.archiveRecords = archived;
      this.loadError = false;
      this.lastSuccessfulFetch = now;
      this.scheduleExpiryCheck();
    } catch (error) {
      if (error.name !== "AbortError" && controller === this.abortController) {
        this.records = [];
        this.archiveRecords = [];
        this.loadError = true;
        clearTimeout(this.expiryTimer);
      }
    } finally {
      if (controller === this.abortController) {
        this.isLoading = false;
        this.renderListing();
      }
    }
  },

  getFilteredRecords() {
    const now = new Date();
    let source = this.records.filter(record => isOpenRecord(record, now));

    if (this.activeCategory !== "ALL") {
      source = source.filter(record => categoryForItem(record) === this.activeCategory);
    }
    if (this.activeOrganization !== "ALL") {
      source = source.filter(record => (record.organization || record.authority) === this.activeOrganization);
    }

    source.sort((a, b) => (parseIST(b.released_at, false)?.getTime() || 0) - (parseIST(a.released_at, false)?.getTime() || 0));
    return source;
  },

  updateOrganizationOptions() {
    const select = document.getElementById("jobOrganizationFilter");
    if (!select) return;
    const organizations = [...new Set(this.records
      .filter(record => isOpenRecord(record))
      .map(record => record.organization || record.authority)
      .filter(value => typeof value === "string" && value.trim()))]
      .sort((a, b) => a.localeCompare(b));
    if (!organizations.includes(this.activeOrganization)) this.activeOrganization = "ALL";
    select.replaceChildren(new Option("All organizations", "ALL"));
    organizations.forEach(organization => select.add(new Option(organization, organization)));
    select.value = this.activeOrganization;
  },

  updateCategoryCounts() {
    const now = new Date();
    const openRecords = this.records.filter(record => isOpenRecord(record, now));
    const counts = { ALL: openRecords.length };

    openRecords.forEach(record => {
      const organization = categoryForItem(record);
      counts[organization] = (counts[organization] || 0) + 1;
    });

    CATEGORIES.forEach(category => {
      const badge = document.getElementById(`job-count-${category.key}`);
      if (badge) badge.textContent = String(counts[category.key] || 0);
    });
  },

  countdown(record) {
    const closing = parseIST(closingValue(record), true);
    if (!closing) return "Awaiting Official Verification";
    const milliseconds = closing.getTime() - Date.now();
    if (milliseconds <= 0) return "Application Closed";
    const days = Math.floor(milliseconds / 86400000);
    const hours = Math.floor((milliseconds % 86400000) / 3600000);
    const minutes = Math.floor((milliseconds % 3600000) / 60000);
    return `${days}d ${hours}h ${minutes}m remaining`;
  },

  scheduleExpiryCheck() {
    clearTimeout(this.expiryTimer);
    const now = Date.now();
    const nextExpiry = this.records
      .map(record => parseIST(closingValue(record), true)?.getTime())
      .filter(time => Number.isFinite(time) && time > now)
      .sort((a, b) => a - b)[0];
    if (nextExpiry) {
      this.expiryTimer = setTimeout(() => {
        this.renderListing();
        this.scheduleExpiryCheck();
      }, Math.min(nextExpiry - now + 1, 2147483647));
    }
  },

  renderListing() {
    const container = document.getElementById("alerts-listing-container");
    if (!container) return;
    const now = new Date();
    this.updateCategoryCounts();
    this.updateOrganizationOptions();
    const filtered = this.getFilteredRecords();

    const verification = document.getElementById("jobLastVerified");
    if (verification) {
      verification.textContent = this.loadError
        ? `The live registry could not be refreshed. No cached job cards are being shown.${this.lastSuccessfulFetch ? ` Last successful fetch: ${formatIST(this.lastSuccessfulFetch.toISOString())}.` : ""}`
        : this.lastSuccessfulFetch
          ? `Registry last refreshed: ${formatIST(this.lastSuccessfulFetch.toISOString())}`
          : "Only verified records from official recruitment sources are listed.";
    }

    if (this.isLoading && filtered.length === 0) {
      container.innerHTML = `<div class="p-8 text-center text-xs text-slate-400 border border-white/10 rounded-xl">Checking official verified records…</div>`;
      return;
    }

    if (filtered.length === 0) {
      if (this.loadError) {
        container.innerHTML = `
          <div class="py-5 px-3 text-center text-xs text-amber-200 border border-amber-500/30 rounded-xl space-y-3">
            <p>Live job data is unavailable. No cached or unverified notifications are shown. Confirm openings directly with the official recruitment portals.</p>
            <div class="flex flex-wrap justify-center gap-x-2 gap-y-1">${officialPortalLinks()}</div>
          </div>
        `;
        return;
      }
      container.innerHTML = `
        <div class="py-5 px-3 text-center text-xs text-slate-400 border border-white/10 rounded-xl space-y-3">
          <p>No active verified notifications are currently listed. This does not mean recruitment has stopped; confirm directly with official portals.</p>
          <div class="flex flex-wrap justify-center gap-x-2 gap-y-1">${officialPortalLinks()}</div>
        </div>
      `;
      return;
    }

    container.innerHTML = `<div class="grid md:grid-cols-2 gap-3">${filtered.map(record => this.card(record, now)).join("")}</div>`;
    if (window.lucide) window.lucide.createIcons();
  },

  card(record, now) {
    const category = record._category || categoryForItem(record);
    const notificationUrl = officialNotificationUrl(record);
    const sourceUrl = safeOfficialUrl(record.source_url, true);
    const applicationUrl = record.application_url_verified === true
      ? safeOfficialUrl(record.application_url, true)
      : "";
    const opening = formatIST(openingValue(record), false);
    const closing = formatIST(closingValue(record), true);
    const examDate = formatIST(record.exam_date, false);
    const released = formatIST(record.released_at, false);
    const verified = formatIST(record.verified_at, false);
    const openingDate = parseIST(openingValue(record), false);
    const applicationStatus = !openingDate
      ? "Application window not stated"
      : openingDate.getTime() > now.getTime()
        ? "Applications not yet open"
        : "Applications Open";
    const details = [
      released && ["Published", released],
      opening && ["Applications open", opening],
      closing && ["Application deadline (IST)", closing],
      examDate && ["Exam date", examDate],
      hasRealValue(record.notification_number) && ["Notification number", record.notification_number],
      hasRealValue(record.vacancies) && ["Vacancies", record.vacancies],
      hasRealValue(record.qualification) && ["Qualification", record.qualification],
      hasRealValue(record.age_limit) && ["Age limit", record.age_limit],
      hasRealValue(record.fee) && ["Application fee", record.fee]
    ].filter(Boolean);

    return `
      <article class="glass-card p-4 rounded-xl border border-white/10 space-y-3">
        <div class="flex items-center flex-wrap gap-2">
          <span class="px-2.5 py-1 rounded border border-rose-500/30 bg-rose-500/10 text-[10px] font-black text-rose-300 uppercase">${esc(category)}</span>
          <span class="px-2.5 py-1 rounded ${applicationStatus === "Applications Open" ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300" : "border border-amber-500/30 bg-amber-500/10 text-amber-200"} text-[10px] font-black">${esc(applicationStatus)}</span>
        </div>
        <div>
          <h3 class="font-bold text-white text-sm md:text-base">${esc(record.exam_name || record.title)}</h3>
          <p class="text-[11px] text-amber-300 font-semibold mt-1">Organization: ${esc(record.organization || record.authority)}</p>
          ${!openingDate ? `<p class="text-[11px] text-slate-400 mt-1">Application start date is not stated in the source; confirm the official notice before applying.</p>` : ""}
        </div>
        <dl class="grid grid-cols-1 gap-1.5 text-[11px] text-slate-300">
          ${details.map(([label, value]) => `<div><dt class="text-slate-500">${esc(label)}</dt><dd class="${label === "Application deadline (IST)" ? "text-amber-300 font-bold" : ""}">${esc(value)}</dd></div>`).join("")}
          <div><dt class="text-slate-500">Time remaining</dt><dd class="text-amber-200 font-semibold">${esc(this.countdown(record))}</dd></div>
          ${verified ? `<div><dt class="text-slate-500">Last verified</dt><dd>${esc(verified)}</dd></div>` : ""}
        </dl>
        <div class="flex flex-wrap gap-2 pt-1">
          ${notificationUrl ? `<a href="${esc(notificationUrl)}" target="_blank" rel="noopener noreferrer" class="px-4 py-2.5 rounded-xl bg-white/5 border border-white/20 text-slate-200 font-extrabold text-xs">VIEW OFFICIAL NOTIFICATION ↗</a>` : ""}
          <a href="${esc(sourceUrl)}" target="_blank" rel="noopener noreferrer" class="px-4 py-2.5 rounded-xl bg-white/5 border border-white/20 text-slate-200 font-extrabold text-xs">${notificationUrl ? "VIEW OFFICIAL SOURCE" : "VIEW OFFICIAL LISTING"} ↗</a>
          ${applicationUrl ? `<a href="${esc(applicationUrl)}" target="_blank" rel="noopener noreferrer" class="px-4 py-2.5 rounded-xl luxury-action-btn text-black font-extrabold text-xs">APPLY ON OFFICIAL WEBSITE ↗</a>` : ""}
        </div>
      </article>
    `;
  }
};

window.JobAlertsRegistry = JobAlertsRegistry;

document.addEventListener("DOMContentLoaded", () => JobAlertsRegistry.init());
