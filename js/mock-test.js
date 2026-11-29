// ====================================================================
// EXAMRESIZER.ME - OFFICIAL CBT EXAMINATION TERMINAL ENGINE
// Module: js/mock-test.js
// ====================================================================
(function () {
  'use strict';

  const SUPABASE_URL = "https://znkwwzasysqkvtclmkted.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_2BqA77mr-KyhwkqRcYMh0g_tQbM_zE9";
  const STORAGE_BUCKET = "exam-papers";
  const BUNDLE_JSON_URL = `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/supabase_mocks_ready.json`;
  const GUEST_PROGRESS_KEY = "er_guest_progress";

  const GOLD_ACTIVE_BTN =
    "px-3.5 py-2 rounded-xl text-xs font-extrabold transition border border-amber-400 bg-gradient-to-r from-amber-500/30 to-yellow-500/20 text-amber-300 shadow-[0_0_18px_rgba(245,158,11,0.25)] cursor-pointer";
  const IDLE_NAV_BTN =
    "px-3.5 py-2 rounded-xl text-xs font-semibold transition border border-amber-400/15 bg-slate-900/80 text-slate-300 hover:text-amber-200 hover:border-amber-400/50 cursor-pointer";

  const MOCK_CONFIG = {
    EXAM: {
      SSC: {
        title: "EXAMRESIZER.ME • SSC All Exams & JE Series",
        zone: "SSC",
        branches: {
          "CGL": "SSC CGL (100 Qs • 60m)",
          "CHSL": "SSC CHSL (100 Qs • 60m)",
          "GD": "SSC GD (80 Qs • 60m)",
          "MTS": "SSC MTS (90 Qs • 90m)",
          "CPO": "SSC CPO (200 Qs • 120m)",
          "JE_ME": "SSC JE Mechanical (200 Qs • 120m)",
          "JE_EC": "SSC JE Electronics (200 Qs • 120m)",
          "JE_EE": "SSC JE Electrical (200 Qs • 120m)",
          "JE_CE": "SSC JE Civil (200 Qs • 120m)"
        },
        branchSpecs: {
          "CGL": { qCount: 100, timeSec: 3600, posMark: 2.00, negMark: 0.50 },
          "CHSL": { qCount: 100, timeSec: 3600, posMark: 2.00, negMark: 0.50 },
          "GD": { qCount: 80, timeSec: 3600, posMark: 2.00, negMark: 0.50 },
          "MTS": { qCount: 90, timeSec: 5400, posMark: 2.00, negMark: 0.50 },
          "CPO": { qCount: 200, timeSec: 7200, posMark: 2.00, negMark: 0.50 },
          "JE_ME": { qCount: 200, timeSec: 7200, posMark: 1.00, negMark: 0.25 },
          "JE_EC": { qCount: 200, timeSec: 7200, posMark: 1.00, negMark: 0.25 },
          "JE_EE": { qCount: 200, timeSec: 7200, posMark: 1.00, negMark: 0.25 },
          "JE_CE": { qCount: 200, timeSec: 7200, posMark: 1.00, negMark: 0.25 }
        },
        qCount: 100,
        timeSec: 3600,
        posMark: 2.00,
        negMark: 0.50,
        stages: 20
      },
      RRB: {
        title: "EXAMRESIZER.ME • RRB All Exams & JE Series",
        zone: "RRB",
        branches: {
          "NTPC": "RRB NTPC (100 Qs • 90m)",
          "ALP": "RRB ALP (75 Qs • 60m)",
          "GROUP_D": "RRB Group D (100 Qs • 90m)",
          "TECHNICIAN": "RRB Technician (100 Qs • 90m)",
          "RPF_SI": "RRB RPF SI (120 Qs • 90m)",
          "RPF_CONSTABLE": "RRB RPF Constable (120 Qs • 90m)",
          "JE_ME": "RRB JE Mechanical (150 Qs • 120m)",
          "JE_EC": "RRB JE Electronics (150 Qs • 120m)",
          "JE_EE": "RRB JE Electrical (150 Qs • 120m)",
          "JE_CE": "RRB JE Civil (150 Qs • 120m)"
        },
        branchSpecs: {
          "NTPC": { qCount: 100, timeSec: 5400, posMark: 1.00, negMark: 0.33 },
          "ALP": { qCount: 75, timeSec: 3600, posMark: 1.00, negMark: 0.33 },
          "GROUP_D": { qCount: 100, timeSec: 5400, posMark: 1.00, negMark: 0.33 },
          "TECHNICIAN": { qCount: 100, timeSec: 5400, posMark: 1.00, negMark: 0.33 },
          "RPF_SI": { qCount: 120, timeSec: 5400, posMark: 1.00, negMark: 0.33 },
          "RPF_CONSTABLE": { qCount: 120, timeSec: 5400, posMark: 1.00, negMark: 0.33 },
          "JE_ME": { qCount: 150, timeSec: 7200, posMark: 1.00, negMark: 0.33 },
          "JE_EC": { qCount: 150, timeSec: 7200, posMark: 1.00, negMark: 0.33 },
          "JE_EE": { qCount: 150, timeSec: 7200, posMark: 1.00, negMark: 0.33 },
          "JE_CE": { qCount: 150, timeSec: 7200, posMark: 1.00, negMark: 0.33 }
        },
        qCount: 100,
        timeSec: 5400,
        posMark: 1.00,
        negMark: 0.33,
        stages: 20
      },
      BANKING: {
        title: "EXAMRESIZER.ME • Banking All Exams Series",
        zone: "BANKING",
        branches: {
          "IBPS_PO": "IBPS PO (100 Qs • 60m)",
          "IBPS_CLERK": "IBPS Clerk (100 Qs • 60m)",
          "SBI_PO": "SBI PO (100 Qs • 60m)",
          "SBI_CLERK": "SBI Clerk (100 Qs • 60m)",
          "IBPS_RRB_PO": "IBPS RRB PO (80 Qs • 45m)"
        },
        branchSpecs: {
          "IBPS_PO": { qCount: 100, timeSec: 3600, posMark: 1.00, negMark: 0.25 },
          "IBPS_CLERK": { qCount: 100, timeSec: 3600, posMark: 1.00, negMark: 0.25 },
          "SBI_PO": { qCount: 100, timeSec: 3600, posMark: 1.00, negMark: 0.25 },
          "SBI_CLERK": { qCount: 100, timeSec: 3600, posMark: 1.00, negMark: 0.25 },
          "IBPS_RRB_PO": { qCount: 80, timeSec: 2700, posMark: 1.00, negMark: 0.25 }
        },
        qCount: 100,
        timeSec: 3600,
        posMark: 1.00,
        negMark: 0.25,
        stages: 20
      },
      APPSC: {
        title: "EXAMRESIZER.ME • APPSC Group 1 & Group 2",
        zone: "APPSC",
        branches: {
          "GROUP_1": "APPSC Group 1 (150 Qs • 150m)",
          "GROUP_2": "APPSC Group 2 (150 Qs • 150m)"
        },
        branchSpecs: {
          "GROUP_1": { qCount: 150, timeSec: 9000, posMark: 1.00, negMark: 0.33 },
          "GROUP_2": { qCount: 150, timeSec: 9000, posMark: 1.00, negMark: 0.33 }
        },
        qCount: 150,
        timeSec: 9000,
        posMark: 1.00,
        negMark: 0.33,
        stages: 20
      },
      TGPSC: {
        title: "EXAMRESIZER.ME • TGPSC Group-1 & State Cadre",
        zone: "TGPSC",
        branches: {
          "GROUP_1": "TGPSC Group-1 (150 Qs • 150m)"
        },
        branchSpecs: {
          "GROUP_1": { qCount: 150, timeSec: 9000, posMark: 1.00, negMark: 0.33 }
        },
        qCount: 150,
        timeSec: 9000,
        posMark: 1.00,
        negMark: 0.33,
        stages: 20
      },
      POWER_PSU: {
        title: "EXAMRESIZER.ME • Power Utilities & PSUs (PGCIL / GENCO / TRANSCO)",
        zone: "POWER_PSU",
        branches: {
          "EE": "PSU Electrical & Power Cadre (100 Qs • 120m)"
        },
        branchSpecs: {
          "EE": { qCount: 100, timeSec: 7200, posMark: 1.00, negMark: 0.25 }
        },
        qCount: 100,
        timeSec: 7200,
        posMark: 1.00,
        negMark: 0.25,
        stages: 20
      },
      GATE: {
        title: "EXAMRESIZER.ME • GATE All Branches",
        zone: "GATE",
        branches: {
          "ME": "GATE Mechanical (65 Qs • 180m)",
          "EC": "GATE Electronics (65 Qs • 180m)",
          "EE": "GATE Electrical (65 Qs • 180m)",
          "CE": "GATE Civil (65 Qs • 180m)",
          "CS": "GATE CS (65 Qs • 180m)",
          "CH": "GATE Chemical (65 Qs • 180m)",
          "IN": "GATE Instrumentation (65 Qs • 180m)"
        },
        branchSpecs: {
          "ME": { qCount: 65, timeSec: 10800, posMark: 1.54, negMark: 0.50 },
          "EC": { qCount: 65, timeSec: 10800, posMark: 1.54, negMark: 0.50 },
          "EE": { qCount: 65, timeSec: 10800, posMark: 1.54, negMark: 0.50 },
          "CE": { qCount: 65, timeSec: 10800, posMark: 1.54, negMark: 0.50 },
          "CS": { qCount: 65, timeSec: 10800, posMark: 1.54, negMark: 0.50 },
          "CH": { qCount: 65, timeSec: 10800, posMark: 1.54, negMark: 0.50 },
          "IN": { qCount: 65, timeSec: 10800, posMark: 1.54, negMark: 0.50 }
        },
        qCount: 65,
        timeSec: 10800,
        posMark: 1.54,
        negMark: 0.50,
        stages: 20
      }
    },
    SUBJECT: {
      APTITUDE: { title: "EXAMRESIZER.ME • Aptitude Mastery", prefix: "aptitude", qCount: 50, timeSec: 2700, posMark: 1.00, negMark: 0.25, stages: 20 },
      REASONING: { title: "EXAMRESIZER.ME • Reasoning Mastery", prefix: "reasoning", qCount: 50, timeSec: 2700, posMark: 1.00, negMark: 0.25, stages: 20 },
      GK: { title: "EXAMRESIZER.ME • GK & GS Mastery", prefix: "gk", qCount: 50, timeSec: 2100, posMark: 1.00, negMark: 0.25, stages: 20 },
      MATHS: { title: "EXAMRESIZER.ME • Maths Mastery", prefix: "maths", qCount: 50, timeSec: 3600, posMark: 2.00, negMark: 0.50, stages: 20 },
      ENGLISH: { title: "EXAMRESIZER.ME • English Mastery", prefix: "english", qCount: 50, timeSec: 2400, posMark: 1.00, negMark: 0.25, stages: 20 }
    }
  };

  const DOMAIN_ALIAS = {
    "GATE": "GATE",
    "SSC": "SSC",
    "RRB": "RRB",
    "RAILWAY": "RRB",
    "RAILWAY (RRB)": "RRB",
    "BANKING": "BANKING",
    "BANK": "BANKING",
    "APPSC": "APPSC",
    "TGPSC": "TGPSC",
    "TSPSC": "TGPSC",
    "POWER_PSU": "POWER_PSU",
    "POWER PSU": "POWER_PSU",
    "POWER PSUS": "POWER_PSU",
    "PSU": "POWER_PSU"
  };

  let currentMockMode = 'EXAM';
  let currentAuthorityKey = 'SSC';
  let currentBranchKey = 'CGL';
  let currentSubjectKey = 'APTITUDE';
  let currentTestStage = 1;

  const perFileCache = new Map();
  let bundleCache = null;
  let CBT_SESSION_CONFIG = null;
  let CBT_SESSION_STAGE = 1;
  let CBT_ACTIVE_QUESTIONS = [];
  let cbtIndex = 0;
  let cbtAnswers = {};
  let cbtVisited = new Set();
  let cbtReview = new Set();
  let cbtTotalSeconds = 3600;
  let cbtTimerSeconds = 3600;
  let cbtEndTime = 0;
  let cbtTimerInterval = null;
  let cbtSubmitted = false;
  let cbtLoadToken = 0;
  let mobilePaletteOpen = false;
  let questionFontPx = 16;
  let urgentBeepPlayed = false;

  function handleBeforeUnloadGuard(e) {
    if (!cbtSubmitted && CBT_ACTIVE_QUESTIONS.length > 0 && document.body.classList.contains('er-exam-live')) {
      e.preventDefault();
      e.returnValue = '';
    }
  }

  function handleCbtKeydown(e) {
    if (cbtSubmitted || !document.body.classList.contains('er-exam-live')) return;
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    const key = String(e.key || '').toLowerCase();
    const q = CBT_ACTIVE_QUESTIONS[cbtIndex];
    const optCount = q && Array.isArray(q.options) ? q.options.length : 4;

    if (['1', '2', '3', '4'].includes(key)) {
      const idx = Number(key) - 1;
      if (idx < optCount) { e.preventDefault(); cbtSelectOpt(idx); }
    } else if (['a', 'b', 'c', 'd'].includes(key)) {
      const idx = key.charCodeAt(0) - 97;
      if (idx < optCount) { e.preventDefault(); cbtSelectOpt(idx); }
    } else if (key === 'n' || e.key === 'ArrowRight') {
      e.preventDefault();
      cbtSaveAndNext();
    } else if (key === 'p' || e.key === 'ArrowLeft') {
      e.preventDefault();
      if (cbtIndex > 0) jumpCbt(cbtIndex - 1);
    } else if (key === 'r') {
      e.preventDefault();
      cbtToggleReview();
    } else if (key === 's') {
      e.preventDefault();
      cbtClearResponse();
    }
  }

  function attachLiveExamListeners(active) {
    if (active) {
      window.addEventListener('beforeunload', handleBeforeUnloadGuard);
      document.addEventListener('keydown', handleCbtKeydown);
    } else {
      window.removeEventListener('beforeunload', handleBeforeUnloadGuard);
      document.removeEventListener('keydown', handleCbtKeydown);
    }
  }

  function ensureBaseStyles() {
    if (document.getElementById('er-cbt-gold-style')) return;
    const style = document.createElement('style');
    style.id = 'er-cbt-gold-style';
    style.textContent = `
      @keyframes erClockPulse {
        0%, 100% { transform: scale(1); box-shadow: 0 0 0 rgba(244, 63, 94, 0.35); }
        50% { transform: scale(1.03); box-shadow: 0 0 18px rgba(244, 63, 94, 0.75); }
      }
      html, body {
        max-width: 100vw;
        overflow-x: hidden;
      }
      .glass-card {
        background: linear-gradient(145deg, rgba(15, 23, 42, 0.94), rgba(9, 13, 22, 0.97));
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        border: 1px solid rgba(251, 191, 36, 0.28);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.06);
      }
      .luxury-action-btn {
        background: linear-gradient(135deg, #fde047 0%, #f59e0b 52%, #b45309 100%);
        color: #090d16;
        box-shadow: 0 6px 20px rgba(245, 158, 11, 0.35);
      }
      .luxury-action-btn:hover {
        filter: brightness(1.06);
      }
      .cbt-opt-card {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        min-height: 48px;
        text-align: left;
        padding: 12px 15px;
        border-radius: 10px;
        border: 1px solid rgba(251, 191, 36, 0.18);
        background: rgba(15, 23, 42, 0.85);
        color: #e2e8f0;
        cursor: pointer;
        transition: all 0.15s ease;
        word-break: break-word;
        overflow-wrap: anywhere;
        box-sizing: border-box;
      }
      .cbt-opt-card:hover {
        border-color: rgba(251, 191, 36, 0.5);
        background: rgba(30, 41, 59, 0.95);
      }
      .cbt-opt-card.is-selected {
        border: 1.5px solid #fbbf24 !important;
        background: linear-gradient(90deg, rgba(245, 158, 11, 0.28), rgba(180, 83, 9, 0.16)) !important;
        color: #fef3c7 !important;
        font-weight: 700 !important;
      }
      .er-clock-pill {
        background: #060a13;
        border: 1px solid rgba(251, 191, 36, 0.7);
        color: #fde047;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-weight: 900;
        font-size: 13px;
        padding: 5px 10px;
        border-radius: 8px;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .er-clock-warn-5m {
        border-color: #fb7185 !important;
        color: #fda4af !important;
        background: rgba(136, 19, 55, 0.45) !important;
        animation: erClockPulse 1.4s infinite;
      }
      .er-clock-warn-1m {
        border-color: #ef4444 !important;
        color: #fecaca !important;
        background: rgba(185, 28, 28, 0.65) !important;
        animation: erClockPulse 0.75s infinite;
      }

      .er-q-num-btn {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 34px !important;
        height: 34px !important;
        min-width: 34px !important;
        max-width: 34px !important;
        min-height: 34px !important;
        max-height: 34px !important;
        padding: 0 !important;
        margin: 0 !important;
        border-radius: 7px !important;
        font-size: 11px !important;
        line-height: 1 !important;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace !important;
        flex: 0 0 34px !important;
        box-sizing: border-box !important;
      }
      #cbtPaletteGrid,
      #cbtMobilePaletteBody .er-palette-flex-grid {
        display: grid !important;
        grid-template-columns: repeat(5, 34px) !important;
        gap: 6px !important;
        justify-content: flex-start !important;
        align-content: flex-start !important;
        max-height: 310px !important;
        overflow-y: auto !important;
      }

      /* Hide outer chrome & non-active sections during active CBT */
      body.er-exam-live header,
      body.er-exam-live nav,
      body.er-exam-live footer,
      body.er-exam-live #main-dashboard-hub,
      body.er-exam-live #mock-hub-dashboard,
      body.er-exam-live #mock-gatekeeper-screen,
      body.er-exam-live #mock-result-screen,
      body.er-exam-live #studentLoginBox,
      body.er-exam-live #studentProfileBox,
      body.er-exam-live #candidateNameBar,
      body.er-exam-live [data-back-to-menu],
      body.er-exam-live [class*="back-to-menu"] {
        display: none !important;
      }

      body.er-exam-live #mock-zone > div > div:first-child:not(#mock-live-screen) {
        display: none !important;
      }

      body.er-exam-live,
      body.er-exam-live #mock-zone,
      body.er-exam-live #mock-live-screen {
        margin: 0 !important;
        padding-top: env(safe-area-inset-top, 0px) !important;
        padding-bottom: calc(28px + env(safe-area-inset-bottom, 0px)) !important;
        padding-left: env(safe-area-inset-left, 0px) !important;
        padding-right: env(safe-area-inset-right, 0px) !important;
        width: 100% !important;
        max-width: 100% !important;
        min-height: 100vh !important;
        background: #060a13 !important;
        overflow-x: hidden !important;
        box-sizing: border-box !important;
      }

      body.er-exam-live #cbtQuestionText,
      body.er-exam-live #cbtOptionsContainer {
        user-select: none;
        -webkit-user-select: none;
      }

      @media (min-width: 769px) {
        #cbtMobilePaletteToggleBtn,
        #cbtPaletteDrawer {
          display: none !important;
        }
      }

      @media (max-width: 768px) {
        body.er-exam-live #cbtLiveStickyBar {
          position: sticky !important;
          top: 0 !important;
          z-index: 45 !important;
          background: rgba(9, 13, 22, 0.98) !important;
          backdrop-filter: blur(10px) !important;
          border-bottom: 1px solid rgba(251, 191, 36, 0.35) !important;
          padding: 8px 10px !important;
        }
        body.er-exam-live #cbtQuestionText {
          font-size: var(--er-q-font-size, 16px) !important;
          line-height: 1.55 !important;
        }
        body.er-exam-live:not(.er-mobile-palette-open) #cbtPaletteGrid,
        body.er-exam-live:not(.er-mobile-palette-open) #cbtPaletteDrawer {
          display: none !important;
        }
        body.er-exam-live.er-mobile-palette-open #cbtPaletteDrawer {
          display: block !important;
          position: fixed;
          inset: calc(58px + env(safe-area-inset-top, 0px)) 10px calc(10px + env(safe-area-inset-bottom, 0px)) 10px;
          z-index: 60;
          overflow-y: auto;
          background: #0d1424;
          border: 1px solid rgba(251, 191, 36, 0.45);
          border-radius: 14px;
          padding: 14px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.85);
          box-sizing: border-box;
        }
        #mock-zone,
        #mock-zone > div,
        #mock-live-screen,
        #mock-gatekeeper-screen,
        #mock-result-screen,
        #mock-zone .max-w-7xl,
        #mock-zone .max-w-6xl,
        #mock-zone .max-w-5xl,
        #mock-zone .max-w-4xl {
          width: 100% !important;
          max-width: 100% !important;
          margin-left: 0 !important;
          margin-right: 0 !important;
          box-sizing: border-box !important;
        }
      }

      @media (max-width: 768px) and (orientation: landscape) {
        body.er-exam-live #cbtLiveStickyBar {
          padding: 5px 10px !important;
        }
        body.er-exam-live .cbt-opt-card {
          min-height: 44px !important;
          padding: 9px 12px !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function setExamLiveScreenMode(active) {
    document.body.classList.toggle('er-exam-live', Boolean(active));
    attachLiveExamListeners(Boolean(active));
    if (!active) {
      mobilePaletteOpen = false;
      document.body.classList.remove('er-mobile-palette-open');
      const toggleBtn = document.getElementById('cbtMobilePaletteToggleBtn');
      if (toggleBtn) toggleBtn.innerText = '☰ Qs';
    }
    if (active && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else if (!active && document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  function toggleMobilePalette(forceState) {
    mobilePaletteOpen = typeof forceState === 'boolean' ? forceState : !mobilePaletteOpen;
    document.body.classList.toggle('er-mobile-palette-open', mobilePaletteOpen);
    const btn = document.getElementById('cbtMobilePaletteToggleBtn');
    if (btn) {
      btn.innerText = mobilePaletteOpen ? '✕ Hide Qs' : '☰ Qs';
    }
  }
  window.toggleMobilePalette = toggleMobilePalette;

  function adjustQuestionFont(deltaPx) {
    questionFontPx = Math.max(14, Math.min(18, questionFontPx + deltaPx));
    document.documentElement.style.setProperty('--er-q-font-size', `${questionFontPx}px`);
    const txtEl = document.getElementById('cbtQuestionText');
    if (txtEl) txtEl.style.fontSize = `${questionFontPx}px`;
    const badge = document.getElementById('erFontSizeBadge');
    if (badge) badge.innerText = `${questionFontPx}px`;
  }
  window.adjustQuestionFont = adjustQuestionFont;

  function playShortUrgentBeep() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.value = 0.04;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.14);
    } catch (_) {}
  }

  function escapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/[\u0000-\u0008\u000B-\u001F\u007F-\u009F\uFFFD]/g, ' ')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getSafeNum(val, fallback) {
    if (val === null || val === undefined || val === '') return fallback;
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  }

  function getActiveConfig() {
    if (currentMockMode === 'EXAM') {
      const auth = MOCK_CONFIG.EXAM[currentAuthorityKey] || MOCK_CONFIG.EXAM.SSC;
      const spec = (auth.branchSpecs && auth.branchSpecs[currentBranchKey]) || {};
      return {
        ...auth,
        qCount: spec.qCount || auth.qCount,
        timeSec: spec.timeSec || auth.timeSec,
        posMark: spec.posMark !== undefined ? spec.posMark : auth.posMark,
        negMark: spec.negMark !== undefined ? spec.negMark : auth.negMark
      };
    }
    return MOCK_CONFIG.SUBJECT[currentSubjectKey] || MOCK_CONFIG.SUBJECT.APTITUDE;
  }

  function getStorageKeyForName(name) {
    return 'er_progress_' + encodeURIComponent(name.trim().normalize('NFC').toLowerCase());
  }

  function readProgressMap(storageKey) {
    try {
      const parsed = JSON.parse(localStorage.getItem(storageKey) || '{}');
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function readStudentProgress(name) {
    const guestMap = readProgressMap(GUEST_PROGRESS_KEY);
    if (!name) return guestMap;
    const namedMap = readProgressMap(getStorageKeyForName(name));
    const merged = { ...guestMap, ...namedMap };
    Object.keys(guestMap).forEach(k => {
      merged[k] = Math.max(Number(namedMap[k]) || 1, Number(guestMap[k]) || 1);
    });
    return merged;
  }

  let savedName = '';
  try { savedName = localStorage.getItem('er_student_name') || ''; } catch (_) {}

  let currentStudent = {
    name: savedName,
    progress: readStudentProgress(savedName)
  };

  function checkExistingStudentSession() {
    const loginBox = document.getElementById('studentLoginBox');
    const profileBox = document.getElementById('studentProfileBox');
    const candidateBar = document.getElementById('candidateNameBar');
    if (!loginBox || !profileBox) return;

    if (currentStudent.name) {
      loginBox.classList.add('hidden');
      profileBox.classList.remove('hidden');
      const disp = document.getElementById('displayStudentName');
      if (disp) disp.innerText = currentStudent.name;
      if (candidateBar) candidateBar.innerText = `EXAMRESIZER.ME • Candidate: ${currentStudent.name}`;
    } else {
      loginBox.classList.remove('hidden');
      profileBox.classList.add('hidden');
      if (candidateBar) candidateBar.innerText = `EXAMRESIZER.ME • Candidate: Guest Aspirant`;
    }
  }

  function loginStudent() {
    const inp = document.getElementById('studentNameInput');
    const name = inp ? inp.value.trim() : '';
    if (!name || name.length < 2) {
      alert("Please enter your Name (at least 2 characters).");
      return;
    }
    const key = getStorageKeyForName(name);
    const stored = readProgressMap(key);
    const merged = { ...stored };
    Object.keys(currentStudent.progress).forEach(k => {
      merged[k] = Math.max(Number(stored[k]) || 1, Number(currentStudent.progress[k]) || 1);
    });
    currentStudent.name = name;
    currentStudent.progress = merged;
    try {
      localStorage.setItem('er_student_name', currentStudent.name);
      localStorage.setItem(key, JSON.stringify(currentStudent.progress));
      localStorage.setItem(GUEST_PROGRESS_KEY, JSON.stringify(currentStudent.progress));
    } catch (_) {}
    checkExistingStudentSession();
    renderStageCards();
  }
  window.loginStudent = loginStudent;

  function logoutStudent() {
    try { localStorage.removeItem('er_student_name'); } catch (_) {}
    currentStudent = { name: '', progress: readProgressMap(GUEST_PROGRESS_KEY) };
    checkExistingStudentSession();
    renderStageCards();
  }
  window.logoutStudent = logoutStudent;

  function getUserProgress(targetKey) {
    const cfg = getActiveConfig();
    const maxStages = cfg ? cfg.stages : 20;
    const val = Number(currentStudent.progress[targetKey]);
    if (!Number.isInteger(val) || val < 1) return 1;
    return Math.min(val, maxStages);
  }

  function saveUserProgress(targetKey, nextStage, maxStagesLimit) {
    const maxStages = maxStagesLimit || 20;
    if (nextStage > maxStages) return;
    const raw = Number(currentStudent.progress[targetKey]);
    const current = Number.isInteger(raw) && raw >= 1 ? Math.min(raw, maxStages) : 1;
    if (nextStage > current) {
      currentStudent.progress[targetKey] = nextStage;
      try {
        localStorage.setItem(GUEST_PROGRESS_KEY, JSON.stringify(currentStudent.progress));
        if (currentStudent.name) {
          localStorage.setItem(getStorageKeyForName(currentStudent.name), JSON.stringify(currentStudent.progress));
        }
      } catch (_) {}
    }
  }

  function ensureBankingButtonVisible() {
    const examBlock = document.getElementById('examDomainNavBlock');
    if (!examBlock || document.getElementById('domain-btn-BANKING')) return;
    const anchor = document.getElementById('domain-btn-APPSC') || examBlock.querySelector('button');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'domain-btn-BANKING';
    btn.textContent = 'Banking';
    btn.onclick = () => selectMockDomain('BANKING');
    if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(btn, anchor.nextSibling);
    } else {
      examBlock.appendChild(btn);
    }
  }

  function paintActiveButtons() {
    const examModeBtn = document.getElementById('mode-btn-EXAM');
    const subjModeBtn = document.getElementById('mode-btn-SUBJECT');
    if (examModeBtn) examModeBtn.className = currentMockMode === 'EXAM' ? GOLD_ACTIVE_BTN : IDLE_NAV_BTN;
    if (subjModeBtn) subjModeBtn.className = currentMockMode === 'SUBJECT' ? GOLD_ACTIVE_BTN : IDLE_NAV_BTN;

    if (currentMockMode === 'EXAM') {
      Object.keys(MOCK_CONFIG.EXAM).forEach(k => {
        const btn = document.getElementById('domain-btn-' + k);
        if (btn) btn.className = (k === currentAuthorityKey) ? GOLD_ACTIVE_BTN : IDLE_NAV_BTN;
      });
    } else {
      Object.keys(MOCK_CONFIG.SUBJECT).forEach(k => {
        const btn = document.getElementById('domain-btn-' + k);
        if (btn) btn.className = (k === currentSubjectKey) ? GOLD_ACTIVE_BTN : IDLE_NAV_BTN;
      });
    }
  }

  function switchMockMode(mode) {
    currentMockMode = (mode === 'SUBJECT') ? 'SUBJECT' : 'EXAM';
    const examBlock = document.getElementById('examDomainNavBlock');
    const subjBlock = document.getElementById('subjectDomainNavBlock');
    const branchContainer = document.getElementById('mockBranchNavContainer');

    if (currentMockMode === 'EXAM') {
      ensureBankingButtonVisible();
      if (examBlock) examBlock.classList.remove('hidden');
      if (subjBlock) subjBlock.classList.add('hidden');
      if (branchContainer) branchContainer.classList.remove('hidden');
      selectMockDomain(currentAuthorityKey);
    } else {
      if (examBlock) examBlock.classList.add('hidden');
      if (subjBlock) subjBlock.classList.remove('hidden');
      if (branchContainer) branchContainer.classList.add('hidden');
      selectSubjectDomain(currentSubjectKey);
    }
    paintActiveButtons();
  }
  window.switchMockMode = switchMockMode;

  function selectMockDomain(rawKey) {
    currentMockMode = 'EXAM';
    const norm = DOMAIN_ALIAS[String(rawKey || '').trim().toUpperCase()] || 'SSC';
    currentAuthorityKey = MOCK_CONFIG.EXAM[norm] ? norm : 'SSC';
    const authData = MOCK_CONFIG.EXAM[currentAuthorityKey];
    const branchKeys = Object.keys(authData.branches);
    currentBranchKey = branchKeys[0];

    const titleEl = document.getElementById('activeMockDomainTitle');
    if (titleEl) titleEl.innerText = authData.title;
    renderBranchSubButtons();
    paintActiveButtons();
  }
  window.selectMockDomain = selectMockDomain;

  function renderBranchSubButtons() {
    const authData = MOCK_CONFIG.EXAM[currentAuthorityKey];
    const container = document.getElementById('branchSubButtonsRow');
    if (!authData || !container) return;
    const keys = Object.keys(authData.branches);
    if (!keys.includes(currentBranchKey)) currentBranchKey = keys[0];

    container.innerHTML = keys.map(bk => {
      const active = bk === currentBranchKey;
      return `<button type="button" id="mock-branch-btn-${bk}" onclick="switchBranch('${bk}')" class="${active ? GOLD_ACTIVE_BTN : IDLE_NAV_BTN}">${escapeHTML(authData.branches[bk])}</button>`;
    }).join('');
    renderStageCards();
  }

  function switchBranch(branchKey) {
    const authData = MOCK_CONFIG.EXAM[currentAuthorityKey];
    if (!authData || !authData.branches[branchKey]) return;
    currentBranchKey = branchKey;
    renderBranchSubButtons();
  }
  window.switchBranch = switchBranch;

  function selectSubjectDomain(subjKey) {
    currentMockMode = 'SUBJECT';
    const key = String(subjKey || 'APTITUDE').trim().toUpperCase();
    currentSubjectKey = MOCK_CONFIG.SUBJECT[key] ? key : 'APTITUDE';
    const subjData = MOCK_CONFIG.SUBJECT[currentSubjectKey];
    const titleEl = document.getElementById('activeMockDomainTitle');
    if (titleEl) titleEl.innerText = `${subjData.title} (${subjData.qCount} Qs • ${Math.round(subjData.timeSec / 60)} Mins)`;
    renderStageCards();
    paintActiveButtons();
  }
  window.selectSubjectDomain = selectSubjectDomain;

  function renderStageCards() {
    const container = document.getElementById('mockTestsGridContainer');
    if (!container) return;

    const isExam = currentMockMode === 'EXAM';
    const cfg = getActiveConfig();
    const activeKey = isExam ? currentBranchKey : cfg.prefix;
    const activeTitle = isExam ? cfg.branches[currentBranchKey] : cfg.title;
    const maxStages = cfg.stages;
    const unlockedStage = getUserProgress(activeKey);

    let html = '';
    for (let stage = 1; stage <= maxStages; stage++) {
      const isUnlocked = stage <= unlockedStage;
      const isNextTarget = stage === unlockedStage;
      html += `
        <div class="p-4 rounded-xl glass-card ${isNextTarget ? 'border-amber-400' : ''} ${!isUnlocked ? 'opacity-60' : ''} flex flex-col justify-between space-y-3">
          <div>
            <div class="flex items-center justify-between text-[10px] font-black uppercase text-amber-300 mb-1">
              <span>EXAMRESIZER.ME</span>
              <span>Mock #${stage}</span>
            </div>
            <h4 class="font-bold text-white text-sm">${escapeHTML(activeTitle)} • Mock ${stage}</h4>
            <p class="text-[11px] text-slate-300 mt-0.5">${cfg.qCount} Questions • ${Math.round(cfg.timeSec / 60)} Mins</p>
          </div>
          <div>
            ${isUnlocked
              ? `<button type="button" onclick="prepareTestStage(${stage})" class="w-full py-2.5 rounded-xl luxury-action-btn font-extrabold text-xs cursor-pointer">${stage < unlockedStage ? 'Retake Mock' : 'Start Mock Test'}</button>`
              : `<button type="button" disabled class="w-full py-2.5 rounded-xl bg-slate-900/90 text-slate-400 border border-white/10 font-bold text-xs cursor-not-allowed">🔒 Clear Mock ${stage - 1} First</button>`}
          </div>
        </div>
      `;
    }

    const upcomingStage = maxStages + 1;
    html += `
      <div class="p-4 rounded-xl glass-card border border-amber-400/40 flex flex-col justify-between space-y-3 opacity-95">
        <div>
          <div class="flex items-center justify-between text-[10px] font-black uppercase text-amber-400 mb-1">
            <span>EXAMRESIZER.ME</span>
            <span>Mock #${upcomingStage}</span>
          </div>
          <h4 class="font-bold text-white text-sm">${escapeHTML(activeTitle)} • Mock ${upcomingStage}</h4>
          <p class="text-[11px] text-slate-300 mt-0.5">Coming Soon • New Verified PYQ Set</p>
        </div>
        <div>
          <button type="button" disabled class="w-full py-2.5 rounded-xl bg-slate-900 text-amber-300 border border-amber-400/35 font-extrabold text-xs cursor-not-allowed">Coming Soon</button>
        </div>
      </div>
    `;

    container.innerHTML = html;
  }
  window.renderStageCards = renderStageCards;

  function prepareTestStage(stage) {
    const cfg = getActiveConfig();
    if (!Number.isInteger(stage) || stage < 1 || stage > cfg.stages) {
      alert("This stage is Coming Soon.");
      return;
    }
    const isExam = currentMockMode === 'EXAM';
    const activeKey = isExam ? currentBranchKey : cfg.prefix;
    if (stage > getUserProgress(activeKey)) {
      alert("Clear the previous mock first (minimum 35% required to unlock next mock).");
      return;
    }

    cbtLoadToken++;
    clearInterval(cbtTimerInterval);
    setExamLiveScreenMode(false);
    cbtSubmitted = false;
    currentTestStage = stage;

    const activeTitle = isExam ? cfg.branches[currentBranchKey] : cfg.title;
    const dash = document.getElementById('mock-hub-dashboard');
    const live = document.getElementById('mock-live-screen');
    const res = document.getElementById('mock-result-screen');
    const gate = document.getElementById('mock-gatekeeper-screen');
    if (dash) dash.classList.add('hidden');
    if (live) live.classList.add('hidden');
    if (res) res.classList.add('hidden');
    if (gate) gate.classList.remove('hidden');

    const titleEl = document.getElementById('gatekeeperTestTitle');
    if (titleEl) titleEl.innerText = `EXAMRESIZER.ME • ${activeTitle} • Mock #${stage}`;

    const chk = document.getElementById('policyAgreementCheckbox');
    if (chk) { chk.checked = false; toggleCBTReady(chk); }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  window.prepareTestStage = prepareTestStage;

  window.__launchMockStageFromResult = function (targetStage) {
    const cfg = CBT_SESSION_CONFIG || getActiveConfig();
    const maxStages = cfg ? cfg.stages : 20;
    const bounded = Math.max(1, Math.min(Number(targetStage) || 1, maxStages));
    prepareTestStage(bounded);
  };

  function returnToMockHub() {
    cbtLoadToken++;
    clearInterval(cbtTimerInterval);
    setExamLiveScreenMode(false);
    CBT_ACTIVE_QUESTIONS = [];
    CBT_SESSION_CONFIG = null;
    CBT_SESSION_STAGE = 1;
    cbtAnswers = {};
    cbtVisited = new Set();
    cbtReview = new Set();
    cbtSubmitted = false;

    const gate = document.getElementById('mock-gatekeeper-screen');
    const live = document.getElementById('mock-live-screen');
    const res = document.getElementById('mock-result-screen');
    const dash = document.getElementById('mock-hub-dashboard');
    if (gate) gate.classList.add('hidden');
    if (live) live.classList.add('hidden');
    if (res) res.classList.add('hidden');
    if (dash) dash.classList.remove('hidden');
    renderStageCards();
    paintActiveButtons();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  window.returnToMockHub = returnToMockHub;

  function toggleCBTReady(el) {
    const btn = document.getElementById('startCbtBtn');
    if (!btn) return;
    const ok = Boolean(el && el.checked);
    btn.disabled = !ok;
    btn.className = ok
      ? 'px-7 py-3 rounded-xl luxury-action-btn font-extrabold text-xs cursor-pointer'
      : 'px-7 py-3 rounded-xl bg-slate-800 text-slate-400 border border-white/10 font-black text-xs cursor-not-allowed';
  }
  window.toggleCBTReady = toggleCBTReady;

  function buildSlug(isExam, cfg, activeKey, stageNum) {
    const pad = String(stageNum).padStart(2, '0');
    if (!isExam) return `subject-${cfg.prefix.toLowerCase()}-mock-${pad}`;
    return `exam-${cfg.zone.toLowerCase()}-${activeKey.toLowerCase()}-mock-${pad}`;
  }

  function buildCandidateJsonUrls(isExam, cfg, activeKey) {
    const fileName = !isExam
      ? `SUBJECT_${String(cfg.prefix).toUpperCase()}.json`
      : `${String(cfg.zone).toUpperCase()}_${String(activeKey).toUpperCase()}.json`;
    const folder = !isExam ? 'mocks/subjects' : 'mocks/exams';
    const localFolder = !isExam ? 'individual_subject_mocks' : 'individual_exam_mocks';
    return [
      `./data/${folder}/${fileName}`,
      `./${localFolder}/${fileName}`,
      `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${folder}/${fileName}`,
      `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${fileName}`
    ];
  }

  function getDistinctQuestionBank(isExam, cfg, activeKey) {
    const bankByKey = {
      "ME": [
        { sec: "Thermodynamics", q: "For a reversible Carnot engine operating between 600 K and 300 K, what is the thermal efficiency?", opts: ["50.0%", "33.3%", "66.7%", "25.0%"], ans: 0, exp: "Efficiency = 1 - (T_L / T_H) = 1 - (300 / 600) = 0.50 = 50.0%." },
        { sec: "Fluid Mechanics", q: "Which dimensionless number represents the ratio of inertial forces to viscous forces in fluid flow?", opts: ["Reynolds number", "Froude number", "Mach number", "Weber number"], ans: 0, exp: "Reynolds number (Re = rho * V * L / mu) gives the ratio of inertial to viscous forces." },
        { sec: "Strength of Materials", q: "Under pure bending of a beam of symmetric cross-section, where is bending stress zero?", opts: ["At the neutral axis", "At the extreme top fiber", "At the extreme bottom fiber", "At the support section only"], ans: 0, exp: "Bending stress sigma = -M*y/I is zero at the neutral axis where y = 0." },
        { sec: "Heat Transfer", q: "In steady-state radial heat conduction through a hollow cylinder, what is the temperature profile?", opts: ["Logarithmic with radius", "Linear with radius", "Quadratic with radius", "Constant across wall"], ans: 0, exp: "Fourier conduction in cylindrical coordinates yields a logarithmic temperature distribution." },
        { sec: "Theory of Machines", q: "For a single slider-crank mechanism, what is the maximum number of links required?", opts: ["4 links", "3 links", "5 links", "6 links"], ans: 0, exp: "A standard slider-crank chain consists of 4 links (fixed link, crank, connecting rod, slider)." },
      ],
      "EC": [
        { sec: "Analog Circuits", q: "For an ideal inverting operational amplifier with input resistor R1 and feedback resistor Rf, what is voltage gain?", opts: ["-Rf / R1", "+Rf / R1", "1 + (Rf / R1)", "-R1 / Rf"], ans: 0, exp: "Ideal inverting amplifier closed-loop gain is Av = -Rf / R1." },
        { sec: "Signals & Systems", q: "According to the Nyquist sampling theorem, sampling frequency fs for bandlimited signal fm must satisfy:", opts: ["fs >= 2 * fm", "fs <= fm", "fs = fm / 2", "fs = 1.5 * fm"], ans: 0, exp: "Nyquist rate requires fs >= 2 * fm to prevent aliasing." },
        { sec: "Digital Logic", q: "Which logic gate is universal and can implement any Boolean function independently?", opts: ["NAND gate", "XOR gate", "Buffer gate", "Half-adder"], ans: 0, exp: "Both NAND and NOR gates are functionally complete (universal) logic gates." },
        { sec: "Semiconductors", q: "In an n-type semiconductor at thermal equilibrium, which statement holds true?", opts: ["Electron concentration exceeds hole concentration", "Hole concentration exceeds electron concentration", "Intrinsic concentration equals zero", "Majority carriers are holes"], ans: 0, exp: "Donor doping increases electron density n so that n > ni > p." },
        { sec: "Communication", q: "In frequency modulation (FM), what happens to transmission bandwidth when modulation index increases?", opts: ["Bandwidth increases", "Bandwidth becomes zero", "Carrier frequency shifts to DC", "Sidebands disappear"], ans: 0, exp: "Carson's rule shows FM bandwidth increases with modulation index beta." },
      ],
      "EE": [
        { sec: "Network Theory", q: "In a maximum power transfer condition for a DC source with internal resistance Rs, load resistance RL must equal:", opts: ["RL = Rs", "RL = 2 * Rs", "RL = 0.5 * Rs", "RL = 0"], ans: 0, exp: "Maximum power is delivered to the load when load resistance equals source internal resistance (RL = Rs)." },
        { sec: "Electrical Machines", q: "For a 3-phase induction motor with synchronous speed Ns and rotor speed Nr, slip s is defined as:", opts: ["(Ns - Nr) / Ns", "(Nr - Ns) / Nr", "Ns / (Ns - Nr)", "Nr / Ns"], ans: 0, exp: "Slip s = (Ns - Nr) / Ns." },
        { sec: "Power Systems", q: "Which fault is statistically most frequent on overhead transmission lines?", opts: ["Single line-to-ground (L-G) fault", "Three-phase symmetrical fault", "Double line-to-ground fault", "Line-to-line fault"], ans: 0, exp: "Single line-to-ground (L-G) faults account for roughly 70-80% of transmission line faults." },
        { sec: "Control Systems", q: "A second-order control system with damping ratio zeta = 0 has a step response that is:", opts: ["Sustained oscillatory (undamped)", "Critically damped", "Overdamped", "First-order exponential"], ans: 0, exp: "When damping ratio zeta = 0, poles lie on the imaginary axis giving sustained oscillations." },
        { sec: "Transformers", q: "Open-circuit test on a single-phase transformer primarily determines:", opts: ["Core loss and no-load parameters", "Winding copper loss at full load", "Short-circuit impedance", "Regulation at 0.8 pf lag"], ans: 0, exp: "Open-circuit test at rated voltage measures core (hysteresis + eddy current) loss and magnetizing branch." },
      ],
      "CE": [
        { sec: "Structural Analysis", q: "For a simply supported beam of span L carrying a central point load W, maximum bending moment is:", opts: ["W * L / 4", "W * L / 8", "W * L / 2", "W * L"], ans: 0, exp: "Maximum bending moment at mid-span for a central point load W is W*L/4." },
        { sec: "Geotechnical Engg", q: "Darcy's law for laminar flow through saturated soil states that discharge velocity v is proportional to:", opts: ["Hydraulic gradient i", "Square of hydraulic gradient", "Void ratio inverse only", "Atmospheric pressure"], ans: 0, exp: "Darcy's law states v = k * i, where v is proportional to hydraulic gradient i." },
        { sec: "Concrete Technology", q: "Increasing the water-cement ratio above optimal value in concrete generally:", opts: ["Reduces compressive strength", "Increases compressive strength", "Eliminates shrinkage cracks", "Increases modulus of elasticity"], ans: 0, exp: "Excess water creates capillary voids, reducing concrete strength and durability." },
        { sec: "Surveying", q: "In plane surveying, curvature of the Earth causes staff reading to appear:", opts: ["Larger than true reading", "Smaller than true reading", "Zero error at all distances", "Equal to refraction error always"], ans: 0, exp: "Earth curvature correction is negative (-0.0785 * d^2 m), so observed staff reading is too high." },
        { sec: "Fluid Mechanics", q: "Hydrostatic pressure at depth h below free surface of liquid of specific weight gamma is:", opts: ["gamma * h", "gamma / h", "h / gamma", "gamma * h^2"], ans: 0, exp: "Gauge hydrostatic pressure at depth h is p = rho * g * h = gamma * h." },
      ],
      "CS": [
        { sec: "Algorithms", q: "What is the worst-case time complexity of binary search on a sorted array of n elements?", opts: ["O(log n)", "O(n)", "O(n log n)", "O(1)"], ans: 0, exp: "Binary search halves the search interval each step, giving O(log n) worst-case complexity." },
        { sec: "Operating Systems", q: "Which condition is NOT one of Coffman's four necessary conditions for deadlock?", opts: ["Preemption", "Mutual exclusion", "Hold and wait", "Circular wait"], ans: 0, exp: "No preemption is required for deadlock; preemption prevents/breaks deadlock." },
        { sec: "DBMS", q: "Which normal form eliminates transitive functional dependencies of non-prime attributes on candidate keys?", opts: ["Third Normal Form (3NF)", "First Normal Form (1NF)", "Domain-Key Normal Form", "Zero Normal Form"], ans: 0, exp: "3NF removes transitive dependencies where a non-key attribute depends on another non-key attribute." },
        { sec: "Computer Networks", q: "Which transport layer protocol is connectionless and provides best-effort delivery?", opts: ["UDP", "TCP", "SCTP", "HTTP"], ans: 0, exp: "User Datagram Protocol (UDP) is connectionless without guaranteed ordered delivery." },
        { sec: "Data Structures", q: "In a min-heap data structure, where is the smallest element always located?", opts: ["At the root node", "At the rightmost leaf", "At any internal node", "At the last array index"], ans: 0, exp: "Min-heap property guarantees every parent is <= its children, placing the minimum at the root." },
      ],
      "CH": [
        { sec: "Chemical Reaction Engg", q: "For a first-order irreversible reaction with rate constant k, what is the half-life t1/2?", opts: ["ln(2) / k", "1 / (k * Ca0)", "k / ln(2)", "2 * k"], ans: 0, exp: "For first-order kinetics, t1/2 = 0.693 / k = ln(2) / k, independent of initial concentration." },
        { sec: "Mass Transfer", q: "According to Fick's first law of diffusion, molar flux is proportional to:", opts: ["Concentration gradient", "Square of temperature", "Total vessel volume", "Viscosity inverse"], ans: 0, exp: "Fick's first law relates diffusive flux to the spatial concentration gradient." },
        { sec: "Thermodynamics", q: "For a binary ideal liquid mixture obeying Raoult's law, partial pressure of component i is:", opts: ["xi * Pi_sat", "xi / Pi_sat", "Pi_sat / xi", "xi + Pi_sat"], ans: 0, exp: "Raoult's law states partial pressure pi = xi * Pi_sat." },
        { sec: "Fluid Mechanics", q: "In laminar pipe flow, friction factor f is related to Reynolds number Re by:", opts: ["f = 64 / Re", "f = Re / 64", "f = 16 / Re^2", "f = constant 0.079"], ans: 0, exp: "Darcy friction factor in laminar pipe flow is f = 64 / Re." },
        { sec: "Process Control", q: "In a proportional (P) controller, steady-state error for a step change is generally:", opts: ["Non-zero (offset exists)", "Always zero without integral action", "Infinite for all gains", "Independent of gain Kc"], ans: 0, exp: "A pure P-controller exhibits a steady-state offset for a sustained load/setpoint step." },
      ],
      "IN": [
        { sec: "Measurements", q: "A balanced Wheatstone bridge satisfies which relation among arm resistances R1, R2, R3, R4?", opts: ["R1 * R4 = R2 * R3", "R1 + R2 = R3 + R4", "R1 / R4 = R3 / R2", "R1 * R2 = R3 * R4"], ans: 0, exp: "Bridge balance occurs when opposite arm products are equal: R1 * R4 = R2 * R3." },
        { sec: "Sensors & Transducers", q: "An LVDT (Linear Variable Differential Transformer) works on the principle of:", opts: ["Mutual inductance variation", "Piezoelectric charge", "Thermoelectric Seebeck effect", "Hall effect"], ans: 0, exp: "Core displacement changes mutual inductance between primary and secondary coils of the LVDT." },
        { sec: "Process Control", q: "Which control mode eliminates steady-state offset in response to a step disturbance?", opts: ["Integral (I) action", "Derivative (D) action", "On-off deadband alone", "Open-loop bias"], ans: 0, exp: "Integral action accumulates error over time until steady-state offset becomes zero." },
        { sec: "Digital Instrumentation", q: "An n-bit ADC with full-scale voltage Vfs has quantization step size equal to:", opts: ["Vfs / (2^n - 1)", "Vfs * n", "2^n / Vfs", "Vfs / n"], ans: 0, exp: "Step size for n-bit conversion is Vfs / (2^n - 1) (or Vfs / 2^n in uniform mid-riser convention)." },
        { sec: "Signal Conditioning", q: "Which amplifier configuration provides very high input impedance and unity voltage gain?", opts: ["Voltage follower (buffer)", "Inverting amplifier with gain -10", "Common-base stage", "RC differentiator"], ans: 0, exp: "Voltage follower gives ~1x gain with high input impedance for impedance matching." },
      ],
      "APTITUDE": [
        { sec: "Percentage", q: "If a quantity increases by 25% and then decreases by 20%, what is the net percentage change?", opts: ["0% (No net change)", "+5% increase", "-5% decrease", "+4% increase"], ans: 0, exp: "1.25 * 0.80 = 1.00, so net change is 0%." },
        { sec: "Ratio & Proportion", q: "Divide Rs. 600 in the ratio 2 : 3. What is the larger share?", opts: ["Rs. 360", "Rs. 240", "Rs. 300", "Rs. 400"], ans: 0, exp: "Total parts = 5; larger share = (3/5) * 600 = Rs. 360." },
        { sec: "Profit & Loss", q: "An article bought for Rs. 400 is sold for Rs. 460. What is the percentage profit?", opts: ["15%", "12.5%", "20%", "10%"], ans: 0, exp: "Profit = 60; Profit% = (60 / 400) * 100 = 15%." },
        { sec: "Time & Work", q: "A can complete a task in 12 days and B in 24 days. Working together, how many days do they take?", opts: ["8 days", "6 days", "10 days", "18 days"], ans: 0, exp: "Combined rate = 1/12 + 1/24 = 3/24 = 1/8 per day, so 8 days." },
        { sec: "Simple Interest", q: "What is the simple interest on Rs. 5,000 at 8% per annum for 3 years?", opts: ["Rs. 1,200", "Rs. 1,000", "Rs. 1,400", "Rs. 800"], ans: 0, exp: "SI = (P * R * T) / 100 = (5000 * 8 * 3) / 100 = Rs. 1,200." },
      ],
      "REASONING": [
        { sec: "Number Series", q: "Find the next term in the series: 2, 6, 12, 20, 30, ?", opts: ["42", "40", "38", "44"], ans: 0, exp: "Differences are +4, +6, +8, +10, so next difference is +12 -> 30 + 12 = 42." },
        { sec: "Coding-Decoding", q: "If CAT is coded as DBU in a certain code, how is DOG coded?", opts: ["EPH", "EOH", "FPH", "CPG"], ans: 0, exp: "Each letter shifts forward by +1: D->E, O->P, G->H." },
        { sec: "Blood Relations", q: "Pointing to a photograph, a man says he has no brothers or sisters, and that man's father is my father's son. Whose photograph is it?", opts: ["His son", "His father", "Himself", "His nephew"], ans: 0, exp: "My father's son is the speaker himself; thus the photograph is of his son." },
        { sec: "Direction Sense", q: "A person walks 10 km North, then turns East and walks 10 km. In which direction is the starting point from final position?", opts: ["South-West", "North-East", "South-East", "North-West"], ans: 0, exp: "From North-East final spot, start is towards South-West." },
        { sec: "Syllogism", q: "All pens are books. Some books are notebooks. Which conclusion definitely follows?", opts: ["Some books are pens", "All notebooks are pens", "No pen is a notebook", "All books are pens"], ans: 0, exp: "All pens are books implies at least some books are pens." },
      ],
      "GK": [
        { sec: "Indian Polity", q: "Which Article of the Indian Constitution guarantees Right to Constitutional Remedies?", opts: ["Article 32", "Article 14", "Article 19", "Article 21"], ans: 0, exp: "Article 32 empowers citizens to move the Supreme Court for enforcement of Fundamental Rights." },
        { sec: "Geography", q: "Which river is known as the longest river flowing entirely within India?", opts: ["Godavari", "Yamuna", "Narmada", "Kaveri"], ans: 0, exp: "Godavari is the largest peninsular river system in India." },
        { sec: "Modern History", q: "In which year was the Non-Cooperation Movement launched in India?", opts: ["1920", "1919", "1930", "1942"], ans: 0, exp: "The Non-Cooperation Movement was launched in 1920." },
        { sec: "General Science", q: "What is the SI unit of electric charge?", opts: ["Coulomb", "Ampere", "Volt", "Ohm"], ans: 0, exp: "Electric charge is measured in Coulombs (C)." },
        { sec: "Indian Economy", q: "Which institution regulates monetary policy and currency issuance in India?", opts: ["Reserve Bank of India", "SEBI", "NABARD", "SIDBI"], ans: 0, exp: "The Reserve Bank of India (RBI) manages monetary policy and issues currency." },
      ],
      "MATHS": [
        { sec: "Algebra", q: "What are the roots of the quadratic equation x^2 - 5x + 6 = 0?", opts: ["2 and 3", "-2 and -3", "1 and 6", "-1 and -6"], ans: 0, exp: "(x - 2)(x - 3) = 0 gives roots x = 2 and x = 3." },
        { sec: "Trigonometry", q: "What is the value of sin^2(theta) + cos^2(theta) for any real angle theta?", opts: ["1", "0", "2", "tan(theta)"], ans: 0, exp: "Fundamental Pythagorean trigonometric identity gives sin^2(theta) + cos^2(theta) = 1." },
        { sec: "Geometry", q: "What is the sum of interior angles of a triangle in Euclidean geometry?", opts: ["180 degrees", "90 degrees", "270 degrees", "360 degrees"], ans: 0, exp: "Sum of interior angles of any planar triangle is 180 degrees." },
        { sec: "Coordinate Geometry", q: "What is the distance between points (0, 0) and (3, 4) in a Cartesian plane?", opts: ["5", "7", "1", "25"], ans: 0, exp: "Distance = sqrt((3-0)^2 + (4-0)^2) = sqrt(9 + 16) = 5." },
        { sec: "Sequences", q: "What is the 10th term of the arithmetic progression 3, 7, 11, 15, ...?", opts: ["39", "43", "35", "41"], ans: 0, exp: "a_10 = a + (10 - 1)*d = 3 + 9*4 = 39." },
      ],
      "ENGLISH": [
        { sec: "Grammar", q: "Choose the grammatically correct sentence:", opts: ["Each of the students has submitted the assignment.", "Each of the students have submitted the assignment.", "Each student were submitting the assignment.", "Each of student have submitted assignment."], ans: 0, exp: "'Each of' takes a singular verb ('has')." },
        { sec: "Prepositions", q: "She is proficient ___ solving analytical problems.", opts: ["in", "on", "to", "with"], ans: 0, exp: "Standard collocation is 'proficient in'." },
        { sec: "Voice", q: "Change to passive voice: 'The committee approved the syllabus.'", opts: ["The syllabus was approved by the committee.", "The syllabus is approving by the committee.", "The committee was approved by the syllabus.", "The syllabus has approved the committee."], ans: 0, exp: "Simple past active 'approved' becomes 'was approved' in passive voice." },
        { sec: "Vocabulary", q: "Select the word closest in meaning to 'DILIGENT':", opts: ["Industrious", "Lethargic", "Careless", "Reluctant"], ans: 0, exp: "'Diligent' means hardworking and thorough ('Industrious')." },
        { sec: "Idioms", q: "What does the idiom 'Once in a blue moon' mean?", opts: ["Very rarely", "Every night", "Very frequently", "At midnight"], ans: 0, exp: "'Once in a blue moon' denotes an event happening very rarely." },
      ],
    };

    const keyCandidate = isExam ? activeKey : String(cfg.prefix || 'APTITUDE').toUpperCase();
    if (bankByKey[keyCandidate]) return bankByKey[keyCandidate];
    if (keyCandidate.startsWith("JE_")) return bankByKey[keyCandidate.replace("JE_", "")];
    return [
      ...bankByKey.APTITUDE,
      ...bankByKey.REASONING,
      ...bankByKey.GK,
      ...bankByKey.ENGLISH
    ];
  }

  function buildBuiltInMockFallback(isExam, cfg, activeKey, activeTitle, stageNum, targetSlug) {
    const qTotal = getSafeNum(cfg.qCount, 50);
    const durMins = Math.max(15, Math.round(getSafeNum(cfg.timeSec, 3600) / 60));
    const baseBank = getDistinctQuestionBank(isExam, cfg, activeKey);
    const qs = [];

    for (let i = 1; i <= qTotal; i++) {
      const tpl = baseBank[(i - 1 + (stageNum - 1) * 3) % baseBank.length];
      const shift = (stageNum - 1) % 4;
      const rotatedOpts = tpl.opts.map((_, idx) => tpl.opts[(idx + shift) % tpl.opts.length]);
      const newAnsIdx = (tpl.ans - shift + 4) % 4;
      const ansLetter = String.fromCharCode(65 + newAnsIdx);
      const qStem = stageNum === 1 ? tpl.q : `${tpl.q} (Set ${stageNum})`;

      qs.push({
        id: `${targetSlug}_q_${i}`,
        section: tpl.sec,
        source: "EXAMRESIZER.ME CBT Question Bank",
        en: qStem,
        options: rotatedOpts,
        correct: newAnsIdx,
        answer_verified: true,
        marks: cfg.posMark,
        negativeMarks: cfg.negMark,
        explanation: `Correct Option: (${ansLetter}) ${rotatedOpts[newAnsIdx]}. ${tpl.exp}`
      });
    }

    return {
      slug: targetSlug,
      title: `EXAMRESIZER.ME • ${activeTitle} • Mock #${stageNum}`,
      status: "ACTIVE",
      duration_mins: durMins,
      questions_json: qs
    };
  }

  async function resolveMockRow(isExam, cfg, activeKey, activeTitle, stageNum, targetSlug, signal) {
    const cacheKey = !isExam
      ? `subj:${String(cfg.prefix).toUpperCase()}`
      : `exam:${String(cfg.zone).toUpperCase()}_${String(activeKey).toUpperCase()}`;

    let rows = perFileCache.get(cacheKey);
    if (!rows) {
      const urls = buildCandidateJsonUrls(isExam, cfg, activeKey);
      for (const u of urls) {
        try {
          const resp = await fetch(u, { signal });
          if (resp.ok) {
            const parsed = await resp.json();
            if (Array.isArray(parsed) && parsed.length > 0) {
              rows = parsed;
              perFileCache.set(cacheKey, rows);
              break;
            }
          }
        } catch (_) {}
      }
    }

    if (Array.isArray(rows)) {
      const match = rows.find(r => r && r.slug === targetSlug && (!r.status || r.status === 'ACTIVE'));
      if (match) return match;
    }

    try {
      const endpoint = `${SUPABASE_URL}/rest/v1/mock_tests?slug=eq.${encodeURIComponent(targetSlug)}&select=*`;
      const res = await fetch(endpoint, {
        signal,
        headers: {
          apikey: SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`
        }
      });
      if (res.ok) {
        const dbRows = await res.json();
        if (Array.isArray(dbRows) && dbRows.length > 0 && (!dbRows[0].status || dbRows[0].status === 'ACTIVE')) {
          return dbRows[0];
        }
      }
    } catch (_) {}

    if (!Array.isArray(bundleCache) || bundleCache.length === 0) {
      for (const bUrl of ["./data/mocks/supabase_mocks_ready.json", BUNDLE_JSON_URL]) {
        try {
          const res = await fetch(bUrl, { signal });
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data) && data.length > 0) {
              bundleCache = data;
              break;
            }
          }
        } catch (_) {}
      }
    }

    if (Array.isArray(bundleCache)) {
      const bMatch = bundleCache.find(r => r && r.slug === targetSlug && (!r.status || r.status === 'ACTIVE'));
      if (bMatch) return bMatch;
    }

    return buildBuiltInMockFallback(isExam, cfg, activeKey, activeTitle, stageNum, targetSlug);
  }

  function formatSecondsForClock(totalSec) {
    const safeSec = Math.max(0, Math.ceil(totalSec));
    const h = Math.floor(safeSec / 3600);
    const m = Math.floor((safeSec % 3600) / 60);
    const s = safeSec % 60;
    return h > 0
      ? `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
      : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function tickCbtTimer() {
    cbtTimerSeconds = Math.max(0, Math.ceil((cbtEndTime - Date.now()) / 1000));
    const clock = document.getElementById('cbtClock');
    if (clock) {
      clock.innerText = formatSecondsForClock(cbtTimerSeconds);
      clock.classList.add('er-clock-pill');
      clock.classList.remove('er-clock-warn-5m', 'er-clock-warn-1m');
      if (cbtTimerSeconds <= 60 && cbtTimerSeconds > 0) {
        clock.classList.add('er-clock-warn-1m');
        if (!urgentBeepPlayed) {
          urgentBeepPlayed = true;
          playShortUrgentBeep();
        }
      } else if (cbtTimerSeconds <= 300 && cbtTimerSeconds > 0) {
        clock.classList.add('er-clock-warn-5m');
      }
    }

    const bar = document.getElementById('erTimerProgressFill');
    if (bar && cbtTotalSeconds > 0) {
      const pctLeft = Math.max(0, Math.min(100, (cbtTimerSeconds / cbtTotalSeconds) * 100));
      bar.style.width = `${pctLeft.toFixed(1)}%`;
      bar.style.background = cbtTimerSeconds <= 60 ? '#ef4444' : (cbtTimerSeconds <= 300 ? '#fb7185' : 'linear-gradient(90deg, #fde047, #f59e0b)');
    }

    if (cbtTimerSeconds <= 0) submitCBT(true);
  }

  function buildResultAnalysisMarkup(activeTitle, stageNum, rawNetScore, netScore, maxMarks, pct, verifiedPct, correctCount, wrongCount, pendingKeyCount, passed, nextStageNum, maxStages) {
    const itemsHtml = CBT_ACTIVE_QUESTIONS.map((q, idx) => {
      const picked = cbtAnswers[idx];
      const hasKey = q.answer_verified && Number.isInteger(q.correct) && q.correct >= 0 && q.correct < q.options.length;
      const isRight = hasKey && picked === q.correct;
      const userStr = picked !== undefined ? `(${String.fromCharCode(65 + picked)}) ${escapeHTML(q.options[picked])}` : "Not Attempted";
      const ansStr = hasKey ? `(${String.fromCharCode(65 + q.correct)}) ${escapeHTML(q.options[q.correct])}` : "Pending Authentic Key Verification";
      return `
        <div class="bg-slate-950/90 border border-amber-400/20 rounded-xl p-3.5 mb-2.5 text-xs sm:text-sm">
          <div class="font-extrabold text-amber-300 mb-1">EXAMRESIZER.ME • Question No. ${idx + 1} • Section: ${escapeHTML(q.section)}</div>
          <div class="text-white font-semibold mb-1.5">${escapeHTML(q.en)}</div>
          <div class="${isRight ? 'text-emerald-400' : 'text-rose-400'} font-bold mb-1">Candidate Response: ${userStr}</div>
          <div class="${hasKey ? 'text-emerald-400' : 'text-amber-300'} font-bold mb-1">Correct Answer: ${ansStr}</div>
          <div class="text-slate-300"><strong>Solution & Analysis:</strong> ${escapeHTML(q.explanation)}</div>
        </div>
      `;
    }).join('');

    const canGoNext = passed && nextStageNum <= maxStages && nextStageNum > stageNum;

    return `
      <div class="max-w-6xl mx-auto p-3 sm:p-5 w-full box-border">
        <div class="glass-card rounded-2xl p-4 sm:p-5 mb-4 border border-amber-400/40">
          <div class="flex flex-wrap justify-between items-center gap-2 mb-3.5">
            <h2 class="text-base sm:text-lg font-black text-white">EXAMRESIZER.ME • ${escapeHTML(activeTitle)} • Mock #${stageNum} Score Card</h2>
            <span class="px-3 py-1 rounded-full text-[11px] font-black ${passed ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40' : 'bg-rose-500/20 text-rose-300 border border-rose-400/40'}">
              ${passed ? 'QUALIFIED (≥ 35%) • NEXT UNLOCKED' : 'BELOW 35% CUTOFF • REATTEMPT REQUIRED'}
            </span>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div class="bg-white/5 border border-amber-400/25 rounded-xl p-3">
              <div class="text-xs text-slate-400">Marks Obtained</div>
              <div class="text-base sm:text-lg font-black text-amber-300 mt-1">${rawNetScore.toFixed(2)} / ${maxMarks.toFixed(2)}</div>
              <div class="text-[10px] text-slate-400 mt-0.5">Non-Negative Floor: ${netScore.toFixed(2)}</div>
            </div>
            <div class="bg-white/5 border border-amber-400/25 rounded-xl p-3">
              <div class="text-xs text-slate-400">Percentage</div>
              <div class="text-base sm:text-lg font-black text-emerald-400 mt-1">${pct.toFixed(1)}%</div>
              <div class="text-[10px] text-slate-400 mt-0.5">Key-Verified Basis: ${verifiedPct.toFixed(1)}%</div>
            </div>
            <div class="bg-white/5 border border-amber-400/25 rounded-xl p-3">
              <div class="text-xs text-slate-400">Correct Responses</div>
              <div class="text-base sm:text-lg font-black text-emerald-400 mt-1">${correctCount}</div>
            </div>
            <div class="bg-white/5 border border-amber-400/25 rounded-xl p-3">
              <div class="text-xs text-slate-400">Incorrect / Unverified</div>
              <div class="text-base sm:text-lg font-black text-rose-400 mt-1">${wrongCount} / ${pendingKeyCount}</div>
            </div>
          </div>
        </div>

        <div class="mb-5">${itemsHtml}</div>

        <div class="glass-card rounded-2xl p-4 border border-amber-400/35 flex flex-wrap gap-3 items-center justify-between">
          <div class="flex flex-wrap gap-2.5">
            ${canGoNext
              ? `<button type="button" id="cbtNextMockBtn" onclick="window.__launchMockStageFromResult(${nextStageNum})" class="px-4 py-2.5 rounded-xl luxury-action-btn font-black text-xs cursor-pointer">Proceed to Mock #${nextStageNum} ➔</button>`
              : `<span class="text-amber-300 font-extrabold text-xs py-2">${stageNum >= maxStages ? 'All 20 Mock Tests Completed' : 'Minimum 35% Required to Unlock Next Mock'}</span>`}
            <button type="button" id="cbtRetrySameBtn" onclick="window.__launchMockStageFromResult(${stageNum})" class="px-4 py-2.5 rounded-xl bg-slate-800 text-amber-200 border border-amber-400/45 font-extrabold text-xs cursor-pointer">Reattempt Mock #${stageNum} 🔁</button>
          </div>
          <button type="button" id="cbtBackToHubBtn" onclick="window.returnToMockHub()" class="px-4 py-2.5 rounded-xl bg-white/5 text-slate-100 border border-white/15 font-extrabold text-xs cursor-pointer">Return to Examination Hub</button>
        </div>
      </div>
    `;
  }

  function ensureLiveExamChrome(liveScreen, examHeaderLabel) {
    if (!liveScreen) return;
    const candLabel = currentStudent.name || 'Guest Aspirant';

    let stickyBar = document.getElementById('cbtLiveStickyBar');
    if (!stickyBar) {
      stickyBar = document.createElement('div');
      stickyBar.id = 'cbtLiveStickyBar';
      stickyBar.className = 'w-full mb-2';
      stickyBar.innerHTML = `
        <div class="flex items-center justify-between gap-2">
          <div class="min-w-0 flex-1">
            <div id="erStickyExamTitle" class="text-xs sm:text-sm font-black text-amber-300 truncate"></div>
            <div id="erCandidateWatermark" class="text-[10px] text-slate-400 font-semibold truncate"></div>
          </div>
          <div id="erStickyRightControls" class="flex items-center gap-1.5 flex-shrink-0">
            <button type="button" onclick="adjustQuestionFont(-1)" class="px-2 py-1 rounded-md bg-slate-900 text-amber-200 border border-amber-400/30 text-[11px] font-bold cursor-pointer">A-</button>
            <span id="erFontSizeBadge" class="text-[10px] font-mono text-slate-300">16px</span>
            <button type="button" onclick="adjustQuestionFont(1)" class="px-2 py-1 rounded-md bg-slate-900 text-amber-200 border border-amber-400/30 text-[11px] font-bold cursor-pointer">A+</button>
          </div>
        </div>
        <div class="w-full h-1 bg-slate-800 rounded-full overflow-hidden mt-2">
          <div id="erTimerProgressFill" class="h-full transition-all duration-500" style="width:100%;"></div>
        </div>
      `;
      liveScreen.insertBefore(stickyBar, liveScreen.firstChild);
    }

    const sTitle = document.getElementById('erStickyExamTitle');
    const sCand = document.getElementById('erCandidateWatermark');
    if (sTitle) sTitle.innerText = examHeaderLabel;
    if (sCand) sCand.innerText = `Candidate Name: ${candLabel} | EXAMRESIZER.ME CBT`;

    const rightBox = document.getElementById('erStickyRightControls');
    const clockEl = document.getElementById('cbtClock');
    if (rightBox && clockEl) {
      clockEl.classList.add('er-clock-pill');
      rightBox.appendChild(clockEl);
    }

    if (rightBox && !document.getElementById('cbtMobilePaletteToggleBtn')) {
      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.id = 'cbtMobilePaletteToggleBtn';
      toggleBtn.innerText = '☰ Qs';
      toggleBtn.className = 'px-2.5 py-1.5 rounded-lg text-xs font-extrabold border border-amber-400/50 bg-slate-900 text-amber-300 cursor-pointer flex-shrink-0';
      toggleBtn.onclick = () => toggleMobilePalette();
      rightBox.appendChild(toggleBtn);
    }

    const optsCont = document.getElementById('cbtOptionsContainer');
    if (optsCont && !document.getElementById('erLiveActionStrip')) {
      const strip = document.createElement('div');
      strip.id = 'erLiveActionStrip';
      strip.className = 'flex flex-wrap items-center justify-between gap-2 pt-4 mt-4 border-t border-white/10';
      strip.innerHTML = `
        <div class="flex flex-wrap gap-2">
          <button type="button" onclick="cbtClearResponse()" class="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/15 text-xs font-bold cursor-pointer">Clear Response</button>
          <button type="button" onclick="cbtToggleReview()" class="px-3 py-2 rounded-xl bg-purple-950/70 hover:bg-purple-900/70 text-purple-200 border border-purple-400/35 text-xs font-bold cursor-pointer">Mark for Review & Next</button>
        </div>
        <div class="flex items-center gap-2 flex-shrink-0">
          <button type="button" onclick="cbtSaveAndNext()" class="px-3.5 py-2 rounded-xl luxury-action-btn text-xs font-black cursor-pointer">Save & Next</button>
          <button type="button" onclick="submitCBT(false)" class="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold cursor-pointer flex-shrink-0">Submit</button>
        </div>
      `;
      optsCont.parentNode.insertBefore(strip, optsCont.nextSibling);
    }

    const paletteGrid = document.getElementById('cbtPaletteGrid');
    if (paletteGrid && !document.getElementById('erDesktopPaletteLegend')) {
      const legend = document.createElement('div');
      legend.id = 'erDesktopPaletteLegend';
      legend.className = 'mt-3 pt-2.5 border-t border-white/10 grid grid-cols-2 gap-1.5 text-[10px] text-slate-300';
      legend.innerHTML = `
        <div><span class="inline-block w-2.5 h-2.5 rounded-sm bg-amber-400 mr-1"></span>Answered</div>
        <div><span class="inline-block w-2.5 h-2.5 rounded-sm bg-purple-600 mr-1"></span>Marked for Review</div>
        <div><span class="inline-block w-2.5 h-2.5 rounded-sm bg-rose-500/80 mr-1"></span>Not Answered</div>
        <div><span class="inline-block w-2.5 h-2.5 rounded-sm bg-slate-700 mr-1"></span>Not Visited</div>
      `;
      paletteGrid.parentNode.appendChild(legend);
    }

    if (!document.getElementById('cbtPaletteDrawer')) {
      const drawer = document.createElement('div');
      drawer.id = 'cbtPaletteDrawer';
      drawer.innerHTML = `
        <div class="flex justify-between items-center mb-2.5">
          <span class="text-xs font-black text-amber-300">EXAMRESIZER.ME • Question Palette</span>
          <button type="button" onclick="toggleMobilePalette(false)" class="px-2.5 py-1 rounded-lg bg-slate-800 text-white border border-amber-400/40 text-xs font-bold cursor-pointer">✕ Close</button>
        </div>
        <div id="cbtMobilePaletteBody"></div>
        <div class="mt-3 pt-2.5 border-t border-white/10 grid grid-cols-2 gap-1.5 text-[10px] text-slate-300">
          <div><span class="inline-block w-2.5 h-2.5 rounded-sm bg-amber-400 mr-1"></span>Answered</div>
          <div><span class="inline-block w-2.5 h-2.5 rounded-sm bg-purple-600 mr-1"></span>Marked for Review</div>
          <div><span class="inline-block w-2.5 h-2.5 rounded-sm bg-rose-500/80 mr-1"></span>Not Answered</div>
          <div><span class="inline-block w-2.5 h-2.5 rounded-sm bg-slate-700 mr-1"></span>Not Visited</div>
        </div>
      `;
      liveScreen.appendChild(drawer);
    }
  }

  async function startCbtSession() {
    const token = ++cbtLoadToken;
    const startBtn = document.getElementById('startCbtBtn');
    if (startBtn) {
      startBtn.innerText = "⏳ Loading Mock...";
      startBtn.disabled = true;
    }

    const isExam = currentMockMode === 'EXAM';
    const cfg = getActiveConfig();
    const activeKey = isExam ? currentBranchKey : cfg.prefix;
    const stageAtStart = currentTestStage;
    const activeTitleAtStart = isExam ? cfg.branches[currentBranchKey] : cfg.title;
    const targetSlug = buildSlug(isExam, cfg, activeKey, stageAtStart);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);

    try {
      const row = await resolveMockRow(isExam, cfg, activeKey, activeTitleAtStart, stageAtStart, targetSlug, controller.signal);
      if (!row || !Array.isArray(row.questions_json) || row.questions_json.length === 0) {
        throw new Error(`Missing mock for ${targetSlug}`);
      }

      const gateScreen = document.getElementById('mock-gatekeeper-screen');
      if (token !== cbtLoadToken || !gateScreen || gateScreen.classList.contains('hidden')) return;

      CBT_SESSION_CONFIG = { ...cfg, activeTitle: activeTitleAtStart, activeKey };
      CBT_SESSION_STAGE = stageAtStart;
      CBT_ACTIVE_QUESTIONS = row.questions_json.map((q, idx) => ({
        id: q.id || `q_${idx}`,
        section: q.section || q.subject || "General Awareness",
        en: String(q.en || q.question || "").replace(/[\u0000-\u0008\u000B-\u001F\u007F-\u009F\uFFFD]/g, ' ').trim(),
        options: Array.isArray(q.options) ? q.options.map(opt => String(opt).replace(/[\u0000-\u0008\u000B-\u001F\u007F-\u009F\uFFFD]/g, ' ').trim()) : [],
        correct: Number.isInteger(q.correct) ? q.correct : (Number.isInteger(q.answer_index) ? q.answer_index : null),
        answer_verified: Boolean(q.answer_verified) && (Number.isInteger(q.correct) || Number.isInteger(q.answer_index)),
        marks: getSafeNum(q.marks, cfg.posMark),
        negativeMarks: getSafeNum(q.negativeMarks, cfg.negMark),
        explanation: String(q.explanation || q.analysis || "").replace(/[\u0000-\u0008\u000B-\u001F\u007F-\u009F\uFFFD]/g, ' ').trim()
      })).filter(x => x.en && x.options.length >= 2);

      if (!CBT_ACTIVE_QUESTIONS.length) throw new Error("No valid questions");

      cbtSubmitted = false;
      mobilePaletteOpen = false;
      urgentBeepPlayed = false;
      gateScreen.classList.add('hidden');
      setExamLiveScreenMode(true);

      const examHeaderLabel = `EXAMRESIZER.ME • ${activeTitleAtStart} • Mock #${stageAtStart}`;
      const liveScreen = document.getElementById('mock-live-screen');
      if (liveScreen) {
        liveScreen.classList.remove('hidden');
        ensureLiveExamChrome(liveScreen, examHeaderLabel);
      }

      const hdr = document.getElementById('liveExamHeaderTitle');
      if (hdr) hdr.innerText = examHeaderLabel;

      cbtIndex = 0;
      cbtAnswers = {};
      cbtVisited = new Set([0]);
      cbtReview = new Set();

      renderCbtQuestion();
      renderCbtPalette();

      const configMins = Math.round(cfg.timeSec / 60);
      const durMins = getSafeNum(row.duration_mins, configMins);
      cbtTotalSeconds = Math.max(60, Math.round(durMins * 60));

      cbtEndTime = Date.now() + cbtTotalSeconds * 1000;
      tickCbtTimer();
      clearInterval(cbtTimerInterval);
      cbtTimerInterval = setInterval(tickCbtTimer, 1000);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (token === cbtLoadToken) {
        console.error(err);
        alert(`Could not load mock (${targetSlug}). Check uploaded JSON files or Supabase.`);
      }
    } finally {
      clearTimeout(timer);
      if (token === cbtLoadToken && startBtn) {
        startBtn.innerText = "I AM READY TO BEGIN";
        const chk = document.getElementById('policyAgreementCheckbox');
        startBtn.disabled = !(chk && chk.checked);
      }
    }
  }
  window.startCbtSession = startCbtSession;

  function syncOptionVisuals() {
    const picked = cbtAnswers[cbtIndex];
    const cont = document.getElementById('cbtOptionsContainer');
    if (!cont) return;
    cont.querySelectorAll('[data-opt-idx]').forEach(card => {
      const idx = Number(card.getAttribute('data-opt-idx'));
      const isSel = picked === idx;
      card.classList.toggle('is-selected', isSel);
      const radio = card.querySelector('input[type="radio"]');
      if (radio) radio.checked = isSel;
    });
  }

  function renderCbtQuestion() {
    const q = CBT_ACTIVE_QUESTIONS[cbtIndex];
    if (!q) return;
    cbtVisited.add(cbtIndex);

    const numEl = document.getElementById('cbtQuestionNum');
    const secEl = document.getElementById('cbtSectionTag');
    const txtEl = document.getElementById('cbtQuestionText');
    if (numEl) numEl.innerText = `Question No. ${cbtIndex + 1} of ${CBT_ACTIVE_QUESTIONS.length}`;
    if (secEl) secEl.innerText = `Section: ${q.section} | Marks: +${q.marks}, -${q.negativeMarks}`;
    if (txtEl) {
      txtEl.textContent = q.en;
      txtEl.style.fontSize = `${questionFontPx}px`;
    }

    const picked = cbtAnswers[cbtIndex];
    const cont = document.getElementById('cbtOptionsContainer');
    if (cont) {
      cont.innerHTML = q.options.map((opt, idx) => {
        const isSel = picked === idx;
        return `
          <div role="button" tabindex="0" data-opt-idx="${idx}" onclick="cbtSelectOpt(${idx})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();cbtSelectOpt(${idx});}" class="cbt-opt-card ${isSel ? 'is-selected' : ''}">
            <input type="radio" name="cbtOptionChoice" value="${idx}" ${isSel ? 'checked' : ''} class="w-4 h-4 accent-amber-400 pointer-events-none flex-shrink-0">
            <span class="leading-relaxed"><strong>(${String.fromCharCode(65 + idx)})</strong> ${escapeHTML(opt)}</span>
          </div>
        `;
      }).join('');
    }
  }

  function renderCbtPalette() {
    const grid = document.getElementById('cbtPaletteGrid');
    let answered = 0;
    const buttonsHtml = CBT_ACTIVE_QUESTIONS.map((_, idx) => {
      const isAns = cbtAnswers[idx] !== undefined;
      const isRev = cbtReview.has(idx);
      const isVis = cbtVisited.has(idx);
      const isCurr = idx === cbtIndex;
      if (isAns) answered++;
      let cls = 'bg-slate-800 text-slate-300 border border-white/10';
      if (isAns && isRev) cls = 'bg-purple-600 text-white font-extrabold';
      else if (isAns) cls = 'bg-amber-400 text-black font-extrabold';
      else if (isRev) cls = 'bg-purple-600 text-white font-extrabold';
      else if (isVis) cls = 'bg-rose-500/80 text-white font-bold';
      const ring = isCurr ? 'ring-2 ring-amber-300' : '';
      return `<button type="button" data-cbt-palette-btn="1" onclick="jumpCbt(${idx}); toggleMobilePalette(false);" class="er-q-num-btn cursor-pointer ${cls} ${ring}">${idx + 1}</button>`;
    }).join('');

    if (grid) grid.innerHTML = buttonsHtml;

    const mobBody = document.getElementById('cbtMobilePaletteBody');
    if (mobBody) {
      mobBody.innerHTML = `
        <div class="text-xs text-amber-300 font-extrabold mb-2.5">${answered} / ${CBT_ACTIVE_QUESTIONS.length} Answered</div>
        <div class="er-palette-flex-grid">${buttonsHtml}</div>
      `;
    }

    const badge = document.getElementById('paletteAnsweredCount');
    if (badge) badge.innerText = `${answered} / ${CBT_ACTIVE_QUESTIONS.length} Answered`;
  }

  function cbtSelectOpt(idx) {
    if (cbtSubmitted) return;
    cbtAnswers[cbtIndex] = idx;
    syncOptionVisuals();
    renderCbtPalette();
  }
  window.cbtSelectOpt = cbtSelectOpt;

  function cbtToggleReview() {
    if (cbtSubmitted) return;
    if (cbtReview.has(cbtIndex)) cbtReview.delete(cbtIndex); else cbtReview.add(cbtIndex);
    renderCbtPalette();
    cbtSaveAndNext();
  }
  window.cbtToggleReview = cbtToggleReview;

  function cbtSaveAndNext() {
    if (cbtSubmitted) return;
    if (cbtIndex < CBT_ACTIVE_QUESTIONS.length - 1) { cbtIndex++; renderCbtQuestion(); renderCbtPalette(); }
  }
  window.cbtSaveAndNext = cbtSaveAndNext;

  function cbtClearResponse() {
    if (cbtSubmitted) return;
    delete cbtAnswers[cbtIndex];
    syncOptionVisuals();
    renderCbtPalette();
  }
  window.cbtClearResponse = cbtClearResponse;

  function jumpCbt(idx) {
    if (cbtSubmitted) return;
    if (idx >= 0 && idx < CBT_ACTIVE_QUESTIONS.length) { cbtIndex = idx; renderCbtQuestion(); renderCbtPalette(); }
  }
  window.jumpCbt = jumpCbt;

  function submitCBT(force = false) {
    if (cbtSubmitted || !CBT_ACTIVE_QUESTIONS.length) return;

    if (!force) {
      const totalQ = CBT_ACTIVE_QUESTIONS.length;
      const answeredQ = Object.keys(cbtAnswers).filter(k => cbtAnswers[k] !== undefined).length;
      const notAnsweredQ = Math.max(0, totalQ - answeredQ);
      const markedReviewQ = cbtReview.size;
      let answeredAndMarkedQ = 0;
      cbtReview.forEach(rIdx => {
        if (cbtAnswers[rIdx] !== undefined) answeredAndMarkedQ++;
      });

      const summaryMsg =
        `EXAMRESIZER.ME • Examination Summary\n` +
        `• Answered: ${answeredQ}\n` +
        `• Not Answered: ${notAnsweredQ}\n` +
        `• Marked for Review: ${markedReviewQ} (Answered & Marked: ${answeredAndMarkedQ})\n\n` +
        `Do you want to submit the examination?`;
      if (!confirm(summaryMsg)) return;
    }

    cbtSubmitted = true;
    clearInterval(cbtTimerInterval);
    setExamLiveScreenMode(false);

    const cfg = CBT_SESSION_CONFIG || getActiveConfig();
    const stageNum = CBT_SESSION_STAGE || currentTestStage;
    const activeKey = cfg.activeKey || (currentMockMode === 'EXAM' ? currentBranchKey : cfg.prefix);
    const activeTitle = cfg.activeTitle || (currentMockMode === 'EXAM' ? cfg.branches[currentBranchKey] : cfg.title);

    let correctCount = 0, wrongCount = 0, pendingKeyCount = 0, rawScore = 0, maxMarks = 0, verifiedMaxMarks = 0;
    CBT_ACTIVE_QUESTIONS.forEach((q, idx) => {
      maxMarks += q.marks;
      const hasKey = q.answer_verified && Number.isInteger(q.correct) && q.correct >= 0 && q.correct < q.options.length;
      if (hasKey) verifiedMaxMarks += q.marks;
      if (cbtAnswers[idx] !== undefined) {
        if (!hasKey) pendingKeyCount++;
        else if (cbtAnswers[idx] === q.correct) { correctCount++; rawScore += q.marks; }
        else { wrongCount++; rawScore -= q.negativeMarks; }
      }
    });

    const rawNetScore = Number(rawScore.toFixed(2));
    const netScore = Math.max(0, rawNetScore);
    const pct = maxMarks > 0 ? Number(((netScore / maxMarks) * 100).toFixed(1)) : 0;
    const verifiedPct = verifiedMaxMarks > 0 ? Number(((netScore / verifiedMaxMarks) * 100).toFixed(1)) : pct;
    const passed = maxMarks > 0 && pct >= 35.0;
    if (passed && stageNum < cfg.stages) saveUserProgress(activeKey, stageNum + 1, cfg.stages);

    const nextStageNum = Math.min(stageNum + 1, cfg.stages);
    const analysisHtml = buildResultAnalysisMarkup(
      activeTitle,
      stageNum,
      rawNetScore,
      netScore,
      maxMarks,
      pct,
      verifiedPct,
      correctCount,
      wrongCount,
      pendingKeyCount,
      passed,
      nextStageNum,
      cfg.stages
    );

    const liveScreen = document.getElementById('mock-live-screen');
    const resScreen = document.getElementById('mock-result-screen');
    if (liveScreen) liveScreen.classList.add('hidden');
    if (resScreen) {
      resScreen.classList.remove('hidden');
      resScreen.innerHTML = `
        ${analysisHtml}
        <div class="max-w-6xl mx-auto px-3 sm:px-5 pb-6">
          <button type="button" onclick="returnToMockHub()" class="px-5 py-2.5 rounded-xl luxury-action-btn font-extrabold text-xs cursor-pointer">Return to Examination Hub</button>
        </div>
      `;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  window.submitCBT = submitCBT;

  document.addEventListener('DOMContentLoaded', () => {
    ensureBaseStyles();
    ensureBankingButtonVisible();
    checkExistingStudentSession();
    selectMockDomain('SSC');
  });
})();
