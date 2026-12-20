/**
 * D-TRACE // 유출된 리허설 영상의 비밀 메인 컨트롤러
 * 단일 화면 노스크롤 · 버튼 인터랙션 중심 6단계 흐름
 */
(function () {
  "use strict";

  const DATA = window.TRACE_DATA;

  const ICONS = {
    file:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
    folder:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
    chat:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    shield:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    search:
      '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    check:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>',
    alert:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
  };

  function getEvidenceIcon(type) {
    if (type === "file_history") return ICONS.file;
    if (type === "folder_log") return ICONS.folder;
    if (type === "chat_log") return ICONS.chat;
    return ICONS.shield;
  }

  function createInitialState() {
    return {
      investigatorName: "",
      currentStep: "start",
      maxStepIndex: 0,

      startedAt: null,
      elapsedSeconds: 0,
      timerInterval: null,

      selectedEvidenceId: null,
      checkedEvidences: [],
      openMemos: {},
      hasVisitedQuiz: false,

      openedHints: [],

      activeQuizIndex: 0,
      answers: { q1: "", q2: "", q3: "" },
      quickEvId: "ev_1",

      activeResultTab: "grading",
      resultRevealed: false,
      resultMeta: null
    };
  }

  let state = createInitialState();

  // =========================================================
  // Utilities
  // =========================================================
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatTime(totalSec) {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function getStepIndex(stepId) {
    return DATA.steps.findIndex(function (s) {
      return s.id === stepId;
    });
  }

  function isEvidenceChecked(evId) {
    return state.checkedEvidences.indexOf(evId) !== -1;
  }

  function allEvidencesChecked() {
    return state.checkedEvidences.length >= DATA.evidences.length;
  }

  function showToast(message, variant) {
    const container = document.getElementById("toast-container");
    const el = document.createElement("div");
    el.className = "toast" + (variant ? " toast-" + variant : "");
    el.textContent = message;
    container.appendChild(el);
    setTimeout(function () {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.22s ease";
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 240);
    }, 2600);
  }

  // =========================================================
  // Timer
  // =========================================================
  function startTimerIfNeeded() {
    if (state.startedAt !== null || state.resultMeta !== null) return;
    state.startedAt = Date.now() - state.elapsedSeconds * 1000;
    updateTimerDisplay();
    state.timerInterval = setInterval(function () {
      state.elapsedSeconds = Math.floor((Date.now() - state.startedAt) / 1000);
      updateTimerDisplay();
    }, 1000);
  }

  function stopTimer() {
    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
  }

  function updateTimerDisplay() {
    const display = document.getElementById("timer-display");
    const pill = document.getElementById("timer-pill");
    if (!display || !pill) return;
    display.textContent = formatTime(state.elapsedSeconds);
    pill.classList.toggle("timer-over", state.elapsedSeconds > DATA.caseInfo.recommendedSeconds);
  }

  function updateEvidenceCounters() {
    const count = state.checkedEvidences.length;
    const total = DATA.evidences.length;
    const topCounter = document.getElementById("evidence-counter");
    if (topCounter) topCounter.textContent = count + " / " + total;

    const stepBadge = document.getElementById("evidence-step-badge");
    if (stepBadge) {
      stepBadge.textContent = count + " / " + total + " 확인";
      stepBadge.className = "tag mono " + (count === total ? "tag-emerald" : "tag-cyan");
    }
  }

  // =========================================================
  // Step Navigation & 0%~100% Progress Bar
  // =========================================================
  function goToStep(stepId) {
    const idx = getStepIndex(stepId);
    if (idx === -1) return;

    if (idx > 0 && !state.investigatorName) {
      state.investigatorName = "명예 수사관";
      startTimerIfNeeded();
    }

    if (stepId === "quiz" && !allEvidencesChecked()) {
      const rem = DATA.evidences.length - state.checkedEvidences.length;
      showToast("남은 증거 " + rem + "개를 먼저 확인하세요.", "amber");
      return;
    }

    if (stepId === "result" && !state.resultMeta) {
      showToast("추리 답안을 제출해야 결과를 볼 수 있습니다.", "amber");
      return;
    }

    state.currentStep = stepId;
    if (idx > state.maxStepIndex) state.maxStepIndex = idx;

    document.querySelectorAll(".view").forEach(function (v) {
      v.classList.remove("active");
    });
    const targetView = document.getElementById("view-" + stepId);
    if (targetView) targetView.classList.add("active");

    if (stepId === "suspects") {
      renderSuspects();
    } else if (stepId === "evidence") {
      renderEvidenceStep();
    } else if (stepId === "quiz") {
      state.hasVisitedQuiz = true;
      renderQuizStep();
    }

    updateHeaderAndProgress();
    updateEvidenceCounters();
  }

  function updateHeaderAndProgress() {
    const idx = getStepIndex(state.currentStep);
    const stepMeta = DATA.steps[idx];
    const total = DATA.steps.length;
    // Start screen (idx 0) = 0%, Result screen (idx 5) = 100%
    const pct = Math.round((idx / (total - 1)) * 100);

    const hasStarted = Boolean(state.investigatorName);
    document.getElementById("top-investigator-pill").hidden = !hasStarted;
    document.getElementById("topbar-live-metrics").hidden = !hasStarted;
    document.getElementById("btn-reset-top").hidden = !hasStarted;
    document.getElementById("btn-open-hint").hidden = !(
      state.currentStep === "evidence" || state.currentStep === "quiz"
    );

    if (hasStarted) {
      document.getElementById("top-investigator-name").textContent =
        state.investigatorName.endsWith("수사관")
          ? state.investigatorName
          : state.investigatorName + " 수사관";
    }

    document.getElementById("progress-step-badge").textContent =
      "STEP " + stepMeta.num + " / " + total;
    document.getElementById("progress-pct-text").textContent = pct + "%";
    document.getElementById("progress-bar-fill").style.width = pct + "%";
    document.getElementById("progress-bar-role").setAttribute("aria-valuenow", String(pct));

    const stepperList = document.getElementById("stepper-list");
    stepperList.innerHTML = DATA.steps
      .map(function (s, i) {
        const isCurrent = i === idx;
        const isDone = i < idx || (s.id === "result" && Boolean(state.resultMeta) && !isCurrent);
        const canJump =
          i !== idx &&
          i <= state.maxStepIndex &&
          (s.id !== "quiz" || allEvidencesChecked()) &&
          (s.id !== "result" || Boolean(state.resultMeta));

        const cls =
          "stepper-btn" +
          (isCurrent ? " is-active" : "") +
          (isDone && !isCurrent ? " is-done" : "") +
          (canJump ? " is-clickable" : "");

        return (
          "<li>" +
            '<button type="button" class="' + cls + '" data-step-jump="' + s.id + '"' +
              (canJump ? "" : " disabled") +
              (isCurrent ? ' aria-current="step"' : "") + ">" +
              '<span class="stepper-num">' + (isDone && !isCurrent ? "✓" : s.num) + "</span>" +
              "<span>" + escapeHtml(s.short) + "</span>" +
            "</button>" +
          "</li>"
        );
      })
      .join("");

    stepperList.querySelectorAll(".stepper-btn.is-clickable").forEach(function (btn) {
      btn.addEventListener("click", function () {
        goToStep(btn.getAttribute("data-step-jump"));
      });
    });
  }

  // =========================================================
  // STEP 2 & 3: CASE & SUSPECTS
  // =========================================================
  function renderCaseStep() {
    const c = DATA.caseInfo;
    document.getElementById("top-case-id").textContent = c.id;
    document.getElementById("case-detail-title").textContent = c.title;
    document.getElementById("case-detail-time").textContent = c.incidentTime;
    document.getElementById("case-detail-channel").textContent = c.leakChannel;
    document.getElementById("case-detail-focus").textContent = c.focusPoint;

    document.getElementById("case-background-list").innerHTML = c.backgroundParagraphs
      .map(function (p) {
        return '<p class="case-bg-item">' + escapeHtml(p) + "</p>";
      })
      .join("");

    document.getElementById("case-objectives-list").innerHTML = c.objectives
      .map(function (o) {
        return "<li>" + escapeHtml(o) + "</li>";
      })
      .join("");
  }

  function renderSuspects() {
    const container = document.getElementById("suspects-list-container");
    container.innerHTML = DATA.suspects
      .map(function (s) {
        const traitsHtml = s.traits
          .map(function (t) {
            return "<li>" + escapeHtml(t) + "</li>";
          })
          .join("");

        return (
          '<article class="suspect-card" style="border-top:4px solid ' + s.color + ';">' +
            '<div class="suspect-head">' +
              '<div class="suspect-avatar" style="background:' + s.color + '">' + escapeHtml(s.code) + "</div>" +
              "<div>" +
                '<h3 class="suspect-name">' + escapeHtml(s.code) + ". " + escapeHtml(s.name) + "</h3>" +
                '<span class="suspect-account">ID: ' + escapeHtml(s.account) + "</span>" +
              "</div>" +
            "</div>" +
            '<div class="suspect-role-box">' + escapeHtml(s.role) + "</div>" +
            '<ul class="suspect-traits">' + traitsHtml + "</ul>" +
            '<div class="suspect-statement-area">' +
              '<span class="suspect-statement-label">진술</span>' +
              '<div class="suspect-statement-box">' + escapeHtml(s.statement) + "</div>" +
            "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  // =========================================================
  // STEP 4: EVIDENCE MASTER-DETAIL
  // =========================================================
  function buildEvidenceBodyHtml(ev) {
    if (ev.type === "file_history") {
      return (
        '<div class="detail-hash-chip">' + escapeHtml(ev.fileHash) + "</div>" +
        '<div class="record-list">' +
          ev.records
            .map(function (r) {
              const sev = r.severity && r.severity !== "normal" ? " sev-" + r.severity : "";
              return (
                '<div class="record-row-card' + sev + '">' +
                  '<span class="record-key">' + escapeHtml(r.time) + "</span>" +
                  '<span class="record-val">' + escapeHtml(r.event) + "</span>" +
                  '<span class="record-user-badge">' + escapeHtml(r.meta) + "</span>" +
                "</div>"
              );
            })
            .join("") +
        "</div>"
      );
    }

    if (ev.type === "folder_log") {
      return (
        '<div class="record-list">' +
          ev.records
            .map(function (r) {
              const sev = r.severity && r.severity !== "normal" ? " sev-" + r.severity : "";
              return (
                '<div class="record-row-card' + sev + '">' +
                  '<span class="record-key">' + escapeHtml(r.time) + "</span>" +
                  '<span class="record-val">' + escapeHtml(r.event) + "</span>" +
                  '<span class="record-user-badge">' + escapeHtml(r.user) + "</span>" +
                "</div>"
              );
            })
            .join("") +
        "</div>"
      );
    }

    if (ev.type === "chat_log") {
      return (
        '<div class="messenger-ui">' +
          ev.messages
            .map(function (m) {
              return (
                '<div class="msg-row">' +
                  '<div class="msg-avatar" style="background:' + m.color + '">' + escapeHtml(m.senderCode) + "</div>" +
                  '<div class="msg-line">' +
                    '<span class="msg-sender">' + escapeHtml(m.senderName) + "</span>" +
                    '<span class="msg-time">' + escapeHtml(m.time) + "</span>" +
                    "<span>" + escapeHtml(m.text) + "</span>" +
                  "</div>" +
                "</div>"
              );
            })
            .join("") +
        "</div>"
      );
    }

    // permission_log: Side-by-side audit table & folder inheritance tree
    const tree = ev.folderTree;
    return (
      '<div class="perm-split">' +
        '<div class="record-list">' +
          ev.items
            .map(function (item) {
              const sev = item.severity && item.severity !== "normal" ? " sev-" + item.severity : "";
              return (
                '<div class="record-row-card two-col' + sev + '">' +
                  '<span class="record-key">' + escapeHtml(item.label) + "</span>" +
                  '<span class="record-val">' + escapeHtml(item.value) + "</span>" +
                "</div>"
              );
            })
            .join("") +
        "</div>" +
        '<div class="folder-tree-box">' +
          '<div class="folder-tree-head">' +
            '<span class="folder-tree-root">' + escapeHtml(tree.folderName) + "</span>" +
            '<span class="tag tag-danger">' + escapeHtml(tree.permissionTag) + "</span>" +
          "</div>" +
          '<div class="folder-tree-files">' +
            tree.files
              .map(function (f) {
                return (
                  '<div class="folder-tree-file' + (f.highlight ? " is-leaked" : "") + '">' +
                    '<span class="folder-tree-file-name">' + escapeHtml(f.name) + "</span>" +
                    '<span class="folder-tree-file-note">' + escapeHtml(f.note) + "</span>" +
                  "</div>"
                );
              })
              .join("") +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  function selectEvidence(evId) {
    const wasChecked = isEvidenceChecked(evId);
    state.selectedEvidenceId = evId;

    if (!wasChecked) {
      state.checkedEvidences.push(evId);
      if (state.checkedEvidences.length === DATA.evidences.length) {
        showToast("증거 4종 확인 완료! 최종 추리로 이동할 수 있습니다.", "emerald");
      }
    }

    updateEvidenceCounters();
    renderEvidenceStep();
  }

  function renderEvidenceStep() {
    const returnBtn = document.getElementById("btn-return-to-quiz");
    if (returnBtn) returnBtn.hidden = !(state.hasVisitedQuiz && allEvidencesChecked());

    // Left rail
    const rail = document.getElementById("evidence-cards-grid");
    rail.innerHTML = DATA.evidences
      .map(function (ev) {
        const checked = isEvidenceChecked(ev.id);
        const selected = state.selectedEvidenceId === ev.id;
        const cls =
          "ev-rail-btn" +
          (checked ? " is-checked" : "") +
          (selected ? " is-selected" : "");

        return (
          '<button type="button" role="listitem" class="' + cls + '" data-ev-id="' + ev.id + '">' +
            '<div class="ev-rail-top">' +
              '<span class="ev-rail-id">' + getEvidenceIcon(ev.type) + "<span>" + escapeHtml(ev.badge) + "</span></span>" +
              (checked
                ? '<span class="tag tag-emerald">' + ICONS.check + "완료</span>"
                : '<span class="tag tag-amber">미확인</span>') +
            "</div>" +
            '<span class="ev-rail-title">' + escapeHtml(ev.title) + "</span>" +
            '<span class="ev-rail-sub">' + escapeHtml(ev.categoryLabel) + "</span>" +
          "</button>"
        );
      })
      .join("");

    rail.querySelectorAll(".ev-rail-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectEvidence(btn.getAttribute("data-ev-id"));
      });
    });

    // Gate status
    const allDone = allEvidencesChecked();
    const remaining = DATA.evidences.length - state.checkedEvidences.length;
    document.getElementById("btn-evidence-next").disabled = !allDone;

    const gate = document.getElementById("evidence-gate-status");
    gate.classList.toggle("is-unlocked", allDone);
    gate.innerHTML = allDone
      ? ICONS.check + "<span>4개 증거 모두 확인 완료</span>"
      : ICONS.alert + "<span>미확인 증거 " + remaining + "개 남음</span>";

    // Right viewer
    const viewer = document.getElementById("evidence-detail-viewer");
    const ev = DATA.evidences.find(function (item) {
      return item.id === state.selectedEvidenceId;
    });

    if (!ev) {
      viewer.innerHTML =
        '<div class="evidence-detail-empty">' +
          ICONS.search +
          "<h3>증거를 선택하세요</h3>" +
          "<p>왼쪽 목록에서 증거 1~4를 누르면 상세 기록이 표시됩니다.</p>" +
        "</div>";
      return;
    }

    const idx = DATA.evidences.findIndex(function (i) { return i.id === ev.id; });
    const prevEv = idx > 0 ? DATA.evidences[idx - 1] : null;
    const nextEv = idx < DATA.evidences.length - 1 ? DATA.evidences[idx + 1] : null;
    const memoOpen = Boolean(state.openMemos[ev.id]);

    viewer.innerHTML =
      '<div class="detail-header">' +
        '<div class="detail-title-group">' +
          '<span class="tag tag-cyan">' + escapeHtml(ev.badge) + "</span>" +
          "<h3>" + escapeHtml(ev.title) + "</h3>" +
        "</div>" +
        '<span class="detail-target-chip">' + escapeHtml(ev.target) + "</span>" +
      "</div>" +
      '<div class="detail-content">' + buildEvidenceBodyHtml(ev) + "</div>" +
      '<div class="detail-bottom">' +
        (memoOpen ? '<div class="memo-reveal-box"><strong>분석 포인트:</strong> ' + escapeHtml(ev.memo) + "</div>" : "") +
        '<div class="detail-footer-nav">' +
          '<button type="button" class="btn btn-outline btn-xs" id="btn-toggle-memo">' +
            (memoOpen ? "분석 포인트 닫기" : "분석 포인트 보기") +
          "</button>" +
          '<div class="detail-nav-group">' +
            (prevEv ? '<button type="button" class="btn btn-outline btn-xs" id="btn-detail-prev-ev">이전 증거</button>' : "") +
            (nextEv ? '<button type="button" class="btn btn-primary btn-xs" id="btn-detail-next-ev">다음 증거</button>' : "") +
          "</div>" +
        "</div>" +
      "</div>";

    document.getElementById("btn-toggle-memo").addEventListener("click", function () {
      state.openMemos[ev.id] = !state.openMemos[ev.id];
      renderEvidenceStep();
    });

    const pBtn = document.getElementById("btn-detail-prev-ev");
    if (pBtn && prevEv) {
      pBtn.addEventListener("click", function () { selectEvidence(prevEv.id); });
    }
    const nBtn = document.getElementById("btn-detail-next-ev");
    if (nBtn && nextEv) {
      nBtn.addEventListener("click", function () { selectEvidence(nextEv.id); });
    }
  }

  // =========================================================
  // STEP 5: TABBED SINGLE-QUESTION QUIZ
  // =========================================================
  function renderQuizStep() {
    const questions = DATA.reportQuestions;
    const total = questions.length;
    const answeredCount = questions.filter(function (q) { return Boolean(state.answers[q.id]); }).length;

    const badge = document.getElementById("quiz-progress-badge");
    badge.textContent = answeredCount + " / " + total + " 선택";
    badge.className = "tag mono " + (answeredCount === total ? "tag-emerald" : "tag-cyan");

    // Question tabs
    const tabBar = document.getElementById("quiz-tab-bar");
    tabBar.innerHTML = questions
      .map(function (q, i) {
        const isActive = i === state.activeQuizIndex;
        const isAnswered = Boolean(state.answers[q.id]);
        const cls =
          "quiz-tab-btn" +
          (isActive ? " is-active" : "") +
          (isAnswered ? " is-answered" : "");

        return (
          '<button type="button" role="tab" class="' + cls + '" data-q-idx="' + i + '" aria-selected="' + (isActive ? "true" : "false") + '">' +
            "<span>" + escapeHtml(q.shortTitle) + "</span>" +
            (isAnswered
              ? '<span class="tag tag-emerald">' + ICONS.check + "선택</span>"
              : '<span class="tag tag-amber">미선택</span>') +
          "</button>"
        );
      })
      .join("");

    tabBar.querySelectorAll(".quiz-tab-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.activeQuizIndex = Number(btn.getAttribute("data-q-idx"));
        renderQuizStep();
      });
    });

    // Active question panel
    const q = questions[state.activeQuizIndex];
    const currentVal = state.answers[q.id] || "";
    const panel = document.getElementById("quiz-active-panel");
    panel.innerHTML =
      '<div class="question-title">' + escapeHtml(q.label) + "</div>" +
      '<div class="options-stack">' +
        q.options
          .map(function (opt) {
            const isSel = currentVal === opt.value;
            return (
              '<label class="radio-option' + (isSel ? " is-selected" : "") + '">' +
                '<input type="radio" name="q_' + q.id + '" value="' + opt.value + '"' + (isSel ? " checked" : "") + " />" +
                "<span>" + escapeHtml(opt.label) + "</span>" +
              "</label>"
            );
          })
          .join("") +
      "</div>";

    panel.querySelectorAll('input[type="radio"]').forEach(function (radio) {
      radio.addEventListener("change", function () {
        state.answers[q.id] = radio.value;
        renderQuizStep();
      });
    });

    document.getElementById("btn-quiz-prev-q").disabled = state.activeQuizIndex === 0;
    document.getElementById("btn-quiz-next-q").disabled = state.activeQuizIndex === total - 1;
    document.getElementById("btn-submit-quiz").disabled = answeredCount !== total;
  }

  function evaluateReport() {
    const unanswered = DATA.reportQuestions.some(function (q) { return !state.answers[q.id]; });
    if (unanswered) {
      showToast("3개 문항을 모두 선택해 주세요.", "amber");
      return;
    }

    let correctCount = 0;
    const gradingRows = DATA.reportQuestions.map(function (q) {
      const selectedVal = state.answers[q.id];
      const isCorrect = selectedVal === q.answer;
      if (isCorrect) correctCount += 1;
      const selectedOpt = q.options.find(function (o) { return o.value === selectedVal; });
      const answerOpt = q.options.find(function (o) { return o.value === q.answer; });
      return {
        label: q.label,
        isCorrect: isCorrect,
        selectedLabel: selectedOpt ? selectedOpt.label : "",
        correctLabel: answerOpt ? answerOpt.label : "",
        explanation: q.explanation
      };
    });

    stopTimer();
    finalizeCase(correctCount, gradingRows);
  }

  // =========================================================
  // STEP 6: 4-TAB RESULT DASHBOARD
  // =========================================================
  function calculateRank(elapsedSec, correctCount, totalQuestions, hintCount) {
    if (correctCount === totalQuestions && elapsedSec <= 300 && hintCount <= 1) {
      return { title: "S급 수석 포렌식 수사관", code: "RANK S" };
    }
    if (correctCount >= 2) {
      return { title: "A급 전문 포렌식 수사관", code: "RANK A" };
    }
    return { title: "B급 현장 포렌식 수사관", code: "RANK B" };
  }

  function formatTodayDate() {
    const d = new Date();
    return (
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0")
    );
  }

  function switchResultTab(tabName) {
    state.activeResultTab = tabName;
    document.querySelectorAll(".result-tab-btn").forEach(function (btn) {
      const active = btn.getAttribute("data-result-tab") === tabName;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".result-panel").forEach(function (panel) {
      panel.classList.toggle("is-active", panel.id === "panel-result-" + tabName);
    });
  }

  function applyResultRevealState() {
    const unlocked = Boolean(state.resultRevealed);
    document.getElementById("result-grading-locked").hidden = unlocked;
    document.getElementById("result-grading-list").hidden = !unlocked;
    document.getElementById("result-twist-content").hidden = !unlocked;
    document.getElementById("result-timeline-content").hidden = !unlocked;
    document.querySelectorAll("[data-tab-lock]").forEach(function (el) {
      el.hidden = unlocked;
    });
  }

  function finalizeCase(correctCount, gradingRows) {
    const totalQuestions = DATA.reportQuestions.length;
    const accuracyPct = Math.round((correctCount / totalQuestions) * 100);
    const evidenceCount = state.checkedEvidences.length;
    const totalEv = DATA.evidences.length;
    const rank = calculateRank(state.elapsedSeconds, correctCount, totalQuestions, state.openedHints.length);
    const serial = "DT-2026-" + String(Math.floor(1000 + Math.random() * 9000));
    const dateStr = formatTodayDate();
    const timeStr = formatTime(state.elapsedSeconds);
    const allCorrect = correctCount === totalQuestions;

    state.resultRevealed = allCorrect;
    document.getElementById("result-lock-title").textContent =
      totalQuestions + "문항 중 " + correctCount + "문항 정답 · 아직 완전 해결 전입니다";

    state.resultMeta = {
      name: state.investigatorName,
      rankTitle: rank.title,
      rankCode: rank.code,
      serial: serial,
      date: dateStr,
      time: timeStr,
      evidence: evidenceCount + " / " + totalEv,
      accuracy: accuracyPct + "% (" + correctCount + "/" + totalQuestions + ")",
      caseTitle: DATA.caseInfo.title
    };

    const heroBadge = document.getElementById("result-hero-badge");
    heroBadge.textContent = allCorrect ? "CASE SOLVED" : "RETRY AVAILABLE";
    heroBadge.className = "tag mono " + (allCorrect ? "tag-emerald" : "tag-amber");

    const heading = document.getElementById("result-main-heading");
    heading.textContent = allCorrect ? "사건 해결 성공!" : "아쉽지만 다시 확인해 보세요";
    heading.className = allCorrect ? "is-success" : "is-retry";

    document.getElementById("result-stats-grid").innerHTML =
      '<div class="mini-stat"><span>시간</span><strong class="mono">' + escapeHtml(timeStr) + "</strong></div>" +
      '<div class="mini-stat"><span>정답</span><strong class="mono">' + correctCount + " / " + totalQuestions + "</strong></div>" +
      '<div class="mini-stat"><span>등급</span><strong>' + escapeHtml(rank.code) + "</strong></div>";

    // Tab 1: Grading
    document.getElementById("result-grading-list").innerHTML = gradingRows
      .map(function (row) {
        return (
          '<article class="grading-card ' + (row.isCorrect ? "is-correct" : "is-wrong") + '">' +
            '<div class="grading-head">' +
              '<span class="grading-question">' + escapeHtml(row.label) + "</span>" +
              (row.isCorrect
                ? '<span class="tag tag-emerald">정답</span>'
                : '<span class="tag tag-danger">오답</span>') +
            "</div>" +
            '<div class="grading-answers">' +
              '<div class="grading-mine">내 선택: <strong>' + escapeHtml(row.selectedLabel) + "</strong></div>" +
              (row.isCorrect ? "" : '<div class="grading-correct-val">정답: ' + escapeHtml(row.correctLabel) + "</div>") +
            "</div>" +
            '<div class="grading-explanation">' + escapeHtml(row.explanation) + "</div>" +
          "</article>"
        );
      })
      .join("");

    // Tab 2: Twist & Caution
    const exp = DATA.resultExplanation;
    document.getElementById("result-key-quote").textContent = '"' + exp.keyQuote + '"';
    document.getElementById("result-narrative-list").innerHTML = exp.narrativeSteps
      .map(function (text, i) {
        return (
          '<div class="narrative-step">' +
            '<span class="narrative-num">' + (i + 1) + "</span>" +
            "<span>" + escapeHtml(text) + "</span>" +
          "</div>"
        );
      })
      .join("");

    document.getElementById("result-caution-section").innerHTML = exp.cautionPoints
      .map(function (pt) {
        const cls = pt.type === "warn" ? "tag-amber" : "tag-cyan";
        return (
          '<div class="caution-point">' +
            '<span class="tag ' + cls + '" style="align-self:flex-start;">' + escapeHtml(pt.tag) + "</span>" +
            "<p>" + escapeHtml(pt.text) + "</p>" +
          "</div>"
        );
      })
      .join("");

    // Tab 3: Timeline & Security Lesson
    document.getElementById("result-timeline").innerHTML = DATA.fullTimeline
      .map(function (item) {
        const tagCls =
          item.type === "danger"
            ? "tag-danger"
            : item.type === "warn"
              ? "tag-amber"
              : item.type === "clear"
                ? "tag-emerald"
                : "tag-cyan";
        return (
          '<div class="timeline-item t-' + item.type + '">' +
            '<span class="timeline-time">' + escapeHtml(item.time) + "</span>" +
            '<span class="timeline-actor">' + escapeHtml(item.actor) + "</span>" +
            '<span class="tag ' + tagCls + '" style="align-self:flex-start;">' + escapeHtml(item.tag) + "</span>" +
            '<p class="timeline-desc">' + escapeHtml(item.desc) + "</p>" +
          "</div>"
        );
      })
      .join("");

    document.getElementById("result-security-lesson").textContent = DATA.securityLesson;

    // Tab 4: Certificate
    document.getElementById("cert-booth-code").textContent = "부스 확인 ID: " + serial;
    document.getElementById("cert-serial").textContent = serial;
    document.getElementById("cert-name").textContent = state.investigatorName;
    document.getElementById("cert-rank-badge").textContent = rank.title;
    document.getElementById("cert-time").textContent = timeStr;
    document.getElementById("cert-evidence").textContent = evidenceCount + " / " + totalEv;
    document.getElementById("cert-accuracy").textContent = accuracyPct + "%";
    document.getElementById("cert-date").textContent = dateStr;

    applyResultRevealState();
    switchResultTab("grading");
    goToStep("result");
  }

  // =========================================================
  // MODALS: CONCEPTS / HINTS / QUICK EVIDENCE
  // =========================================================
  function openConceptsModal() {
    const list = document.getElementById("modal-concepts-list");
    list.innerHTML = DATA.infoConcepts
      .map(function (c) {
        const casesHtml = c.realCases
          .map(function (item) { return "<li>" + escapeHtml(item) + "</li>"; })
          .join("");

        return (
          '<article class="concept-card" style="border-top:4px solid ' + c.color + ';">' +
            '<div class="concept-card-head">' +
              "<div>" +
                '<h4 class="concept-card-title">' + escapeHtml(c.title) + "</h4>" +
                '<span class="concept-card-en">' + escapeHtml(c.enTitle) + "</span>" +
              "</div>" +
              '<span class="concept-num-badge" style="background:' + c.color + ';">' + escapeHtml(c.num) + "</span>" +
            "</div>" +
            "<div>" +
              '<span class="concept-sub-label">정의</span>' +
              '<p class="concept-def">' + escapeHtml(c.definition) + "</p>" +
            "</div>" +
            "<div>" +
              '<span class="concept-sub-label">사례</span>' +
              '<ul class="concept-cases-list">' + casesHtml + "</ul>" +
            "</div>" +
            '<div class="concept-apply-box">' +
              "<strong>이번 사건 적용</strong>" +
              "<span>" + escapeHtml(c.caseApplication) + "</span>" +
            "</div>" +
          "</article>"
        );
      })
      .join("");
    document.getElementById("modal-concepts").hidden = false;
  }

  function closeConceptsModal() {
    document.getElementById("modal-concepts").hidden = true;
  }

  function openHintModal() {
    renderHintList();
    document.getElementById("modal-hint").hidden = false;
  }

  function closeHintModal() {
    document.getElementById("modal-hint").hidden = true;
  }

  function renderHintList() {
    const list = document.getElementById("hint-list");
    list.innerHTML = DATA.hints
      .map(function (h) {
        const isOpen = state.openedHints.indexOf(h.step) !== -1;
        return (
          '<div class="hint-item">' +
            '<div class="hint-item-head">' +
              '<span class="hint-item-title">' + escapeHtml(h.title) + "</span>" +
              (isOpen
                ? '<span class="tag tag-cyan">열람됨</span>'
                : '<button type="button" class="btn btn-outline btn-xs btn-reveal-hint" data-step="' + h.step + '">힌트 보기</button>') +
            "</div>" +
            (isOpen ? '<p class="hint-item-text">' + escapeHtml(h.text) + "</p>" : "") +
          "</div>"
        );
      })
      .join("");

    list.querySelectorAll(".btn-reveal-hint").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const step = Number(btn.getAttribute("data-step"));
        if (state.openedHints.indexOf(step) === -1) state.openedHints.push(step);
        renderHintList();
      });
    });
  }

  function openQuickEvidenceModal() {
    renderQuickEvidenceModal();
    document.getElementById("modal-quick-ev").hidden = false;
  }

  function closeQuickEvidenceModal() {
    document.getElementById("modal-quick-ev").hidden = true;
  }

  function renderQuickEvidenceModal() {
    const tabs = document.getElementById("quick-ev-tabs");
    tabs.innerHTML = DATA.evidences
      .map(function (ev) {
        const active = ev.id === state.quickEvId;
        return (
          '<button type="button" class="quick-ev-tab' + (active ? " is-active" : "") + '" data-qev="' + ev.id + '">' +
            escapeHtml(ev.badge) + " · " + escapeHtml(ev.categoryLabel) +
          "</button>"
        );
      })
      .join("");

    tabs.querySelectorAll(".quick-ev-tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.quickEvId = btn.getAttribute("data-qev");
        renderQuickEvidenceModal();
      });
    });

    const ev = DATA.evidences.find(function (i) { return i.id === state.quickEvId; }) || DATA.evidences[0];
    document.getElementById("quick-ev-content").innerHTML = buildEvidenceBodyHtml(ev);
  }

  // =========================================================
  // Reset
  // =========================================================
  function resetBooth(skipConfirm) {
    if (!skipConfirm && state.investigatorName && !state.resultMeta) {
      if (!window.confirm("수사를 초기화하고 처음 화면으로 돌아갈까요?")) return;
    }
    stopTimer();
    state = createInitialState();
    const input = document.getElementById("investigator-name");
    if (input) input.value = "";
    updateTimerDisplay();
    updateEvidenceCounters();
    goToStep("start");
    if (input) input.focus();
  }

  // =========================================================
  // Init
  // =========================================================
  function init() {
    renderCaseStep();
    renderSuspects();

    // Step 1
    document.getElementById("start-form").addEventListener("submit", function (e) {
      e.preventDefault();
      const rawName = document.getElementById("investigator-name").value.trim() || "명예 수사관";
      if (!state.startedAt) state = createInitialState();
      state.investigatorName = rawName;
      startTimerIfNeeded();
      updateEvidenceCounters();
      goToStep("case");
    });

    // Step 2
    document.getElementById("btn-case-prev").addEventListener("click", function () { goToStep("start"); });
    document.getElementById("btn-case-next").addEventListener("click", function () { goToStep("suspects"); });

    // Step 3
    document.getElementById("btn-suspects-prev").addEventListener("click", function () { goToStep("case"); });
    document.getElementById("btn-suspects-next").addEventListener("click", function () { goToStep("evidence"); });

    // Step 4
    document.getElementById("btn-evidence-prev").addEventListener("click", function () { goToStep("suspects"); });
    document.getElementById("btn-evidence-next").addEventListener("click", function () { goToStep("quiz"); });
    document.getElementById("btn-return-to-quiz").addEventListener("click", function () { goToStep("quiz"); });

    // Step 5
    document.getElementById("btn-quiz-prev").addEventListener("click", function () { goToStep("evidence"); });
    document.getElementById("btn-quiz-prev-q").addEventListener("click", function () {
      if (state.activeQuizIndex > 0) {
        state.activeQuizIndex -= 1;
        renderQuizStep();
      }
    });
    document.getElementById("btn-quiz-next-q").addEventListener("click", function () {
      if (state.activeQuizIndex < DATA.reportQuestions.length - 1) {
        state.activeQuizIndex += 1;
        renderQuizStep();
      }
    });
    document.getElementById("final-report-form").addEventListener("submit", function (e) {
      e.preventDefault();
    });
    document.getElementById("btn-submit-quiz").addEventListener("click", evaluateReport);
    document.getElementById("btn-quick-evidence").addEventListener("click", openQuickEvidenceModal);

    // Step 6
    document.querySelectorAll(".result-tab-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchResultTab(btn.getAttribute("data-result-tab"));
      });
    });
    document.getElementById("btn-result-retry-quiz").addEventListener("click", function () {
      state.activeQuizIndex = 0;
      goToStep("quiz");
    });
    document.getElementById("btn-lock-retry").addEventListener("click", function () {
      state.activeQuizIndex = 0;
      goToStep("quiz");
    });
    document.querySelectorAll(".btn-lock-retry-any").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.activeQuizIndex = 0;
        goToStep("quiz");
      });
    });
    function revealGradingAndExplanations() {
      state.resultRevealed = true;
      applyResultRevealState();
    }
    document.getElementById("btn-reveal-grading").addEventListener("click", revealGradingAndExplanations);
    document.querySelectorAll(".btn-reveal-any").forEach(function (btn) {
      btn.addEventListener("click", revealGradingAndExplanations);
    });
    document.getElementById("btn-restart-booth").addEventListener("click", function () { resetBooth(true); });
    document.getElementById("btn-download-cert").addEventListener("click", function () {
      if (state.resultMeta && window.TRACE_CERT) {
        window.TRACE_CERT.downloadPNG(state.resultMeta);
        showToast("인증서 PNG를 저장했습니다.", "emerald");
      }
    });
    document.getElementById("btn-print-cert").addEventListener("click", function () { window.print(); });

    // Modals & Header
    document.getElementById("btn-open-concepts").addEventListener("click", openConceptsModal);
    document.getElementById("btn-close-concepts").addEventListener("click", closeConceptsModal);
    document.getElementById("modal-concepts").addEventListener("click", function (e) {
      if (e.target.id === "modal-concepts") closeConceptsModal();
    });

    document.getElementById("btn-open-hint").addEventListener("click", openHintModal);
    document.getElementById("btn-close-hint").addEventListener("click", closeHintModal);
    document.getElementById("modal-hint").addEventListener("click", function (e) {
      if (e.target.id === "modal-hint") closeHintModal();
    });

    document.getElementById("btn-close-quick-ev").addEventListener("click", closeQuickEvidenceModal);
    document.getElementById("modal-quick-ev").addEventListener("click", function (e) {
      if (e.target.id === "modal-quick-ev") closeQuickEvidenceModal();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeConceptsModal();
        closeHintModal();
        closeQuickEvidenceModal();
      }
    });

    document.getElementById("btn-reset-top").addEventListener("click", function () { resetBooth(false); });

    updateHeaderAndProgress();
    updateEvidenceCounters();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
