/* Margin assignment desk (static, no dependencies).
 * State persisted in localStorage:
 *   margin.lang                    -> "en" | "zh"
 *   margin.selection               -> courseId + "-" + assignmentId, e.g. "des2100-a1"
 *   margin.progress.<courseId>.<assignmentId> -> JSON object of checked checklist item ids
 *   margin.reader.<courseId>.<assignmentId>   -> sourceId currently open in the reader pane
 * Teammates: selectionId format is "<courseId>-<assignmentId>" (see data.js header).
 * Panes: #library-pane (courses + source list), #reader-pane (document with
 * numbered lines), #assistant-pane (checklist, rubric, clarifications).
 * Splitters and API chat are reserved for a later feature commit.
 */
(function () {
  "use strict";

  var LANG_KEY = "margin.lang";
  var SELECT_KEY = "margin.selection";
  var PROGRESS_PREFIX = "margin.progress.";
  var READER_PREFIX = "margin.reader.";

  var state = {
    lang: "en",
    courseId: null,
    assignmentId: null,
    readerSourceId: null
  };

  function safeGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function safeSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* private mode */ }
  }

  function progressKey(courseId, assignmentId) {
    return PROGRESS_PREFIX + courseId + "." + assignmentId;
  }

  function getProgress(courseId, assignmentId) {
    var raw = safeGet(progressKey(courseId, assignmentId));
    if (!raw) return {};
    try {
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function setChecked(courseId, assignmentId, itemId, checked) {
    var progress = getProgress(courseId, assignmentId);
    if (checked) {
      progress[itemId] = true;
    } else {
      delete progress[itemId];
    }
    safeSet(progressKey(courseId, assignmentId), JSON.stringify(progress));
  }

  function readerKey(courseId, assignmentId) {
    return READER_PREFIX + courseId + "." + assignmentId;
  }

  function getReaderSource(courseId, assignmentId) {
    var sourceId = safeGet(readerKey(courseId, assignmentId));
    var sources = window.MARGIN_DATA.sources.filter(function (source) {
      return source.courseId === courseId && source.assignmentId === assignmentId;
    });
    var saved = sources.find(function (source) { return source.sourceId === sourceId; });
    var first = saved || sources[0];
    return first ? first.sourceId : null;
  }

  function setReaderSource(courseId, assignmentId, sourceId) {
    safeSet(readerKey(courseId, assignmentId), sourceId);
  }

  // ---------- helpers ----------

  function findAssignment(selectionId) {
    var parts = String(selectionId).split("-");
    var assignmentId = parts.pop();
    var courseId = parts.join("-");
    var data = window.MARGIN_DATA;
    for (var i = 0; i < data.courses.length; i++) {
      var course = data.courses[i];
      if (course.courseId !== courseId) continue;
      for (var j = 0; j < course.assignments.length; j++) {
        if (course.assignments[j].assignmentId === assignmentId) {
          return { course: course, assignment: course.assignments[j] };
        }
      }
    }
    return null;
  }

  function findSource(sourceId) {
    var sources = window.MARGIN_DATA.sources;
    for (var i = 0; i < sources.length; i++) {
      if (sources[i].sourceId === sourceId) return sources[i];
    }
    return null;
  }

  function t(obj) {
    return obj[state.lang] || obj.en;
  }

  function formatMyt(isoString, language) {
    return new Intl.DateTimeFormat(language === "zh" ? "zh-CN" : "en-GB", {
      timeZone: "Asia/Kuala_Lumpur",
      year: "numeric", month: "long", day: "numeric",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).format(new Date(isoString));
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  // ---------- rendering ----------

  function renderSelector() {
    var wrap = document.getElementById("selector");
    wrap.innerHTML = "";
    var data = window.MARGIN_DATA;
    data.courses.forEach(function (course) {
      course.assignments.forEach(function (assignment) {
        var chip = el("button", "chip", course.code + " · " + assignment.code);
        chip.setAttribute("aria-pressed", String(course.courseId === state.courseId &&
          assignment.assignmentId === state.assignmentId));
        chip.addEventListener("click", function () {
          select(course.courseId, assignment.assignmentId);
        });
        wrap.appendChild(chip);
      });
    });
  }

  function currentSelection() {
    return findAssignment(state.courseId + "-" + state.assignmentId);
  }

  function select(courseId, assignmentId) {
    state.courseId = courseId;
    state.assignmentId = assignmentId;
    safeSet(SELECT_KEY, courseId + "-" + assignmentId);
    // Restore the reader document last open for this assignment, if any.
    state.readerSourceId = getReaderSource(courseId, assignmentId);
    render();
  }

  function assignmentSources() {
    return window.MARGIN_DATA.sources.filter(function (s) {
      return s.courseId === state.courseId && s.assignmentId === state.assignmentId;
    });
  }

  function evidenceButton(evidence) {
    var btn = el("button", "evidence-btn", state.lang === "zh" ? "原文" : "Source");
    btn.setAttribute("aria-label", state.lang === "zh" ? "打开原文" : "Open source");
    btn.addEventListener("click", function () {
      openEvidence(evidence.sourceId, evidence.line);
    });
    return btn;
  }

  // Jump to a cited line: select the document in the reader, highlight the
  // cited line and scroll it into view inside #reader-pane.
  function openEvidence(sourceId, line) {
    if (!findSource(sourceId)) return;
    state.readerSourceId = sourceId;
    setReaderSource(state.courseId, state.assignmentId, sourceId);
    renderLibrary();
    renderReader(line);
  }

  function highlightLine(line) {
    var reader = document.getElementById("reader");
    var previous = reader.querySelector(".source-line.highlighted");
    if (previous) previous.classList.remove("highlighted");
    var target = reader.querySelector('.source-line[data-line="' + line + '"]');
    if (!target) return;
    target.classList.add("highlighted");
    target.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function render() {
    renderSelector();
    var sel = currentSelection();
    if (!sel) return;
    var course = sel.course;
    var assignment = sel.assignment;
    var lang = state.lang;
    var workspace = document.querySelector(".app");
    workspace.dataset.courseId = course.courseId;
    workspace.dataset.assignmentId = assignment.assignmentId;

    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";

    var dividers = document.querySelectorAll(".pane-divider");
    dividers[0].setAttribute("aria-label", lang === "zh" ? "调整资料库宽度" : "Resize library");
    dividers[1].setAttribute("aria-label", lang === "zh" ? "调整阅读区宽度" : "Resize reader");

    // Header + headings
    document.getElementById("brand").textContent = "Margin";
    document.getElementById("tagline").textContent =
      lang === "zh" ? "交作业前，一次看清要交什么、什么时候交、依据在哪。" :
        "What to submit, when it is due, and where the lecturer said it.";

    var langBtn = document.getElementById("lang-toggle");
    langBtn.setAttribute("aria-label", lang === "zh" ? "Switch to English" : "切换到中文");
    langBtn.textContent = lang === "zh" ? "English" : "中文";

    var codes = document.querySelector(".assignment-head .codes");
    codes.textContent = course.code + " · " + assignment.code;
    var h1 = document.querySelector(".assignment-head h1");
    h1.textContent = t(assignment.title);
    document.title = course.code + " " + assignment.code + " · " + t(assignment.title) + " · Margin";

    // Deadline — always shown in Malaysia time (UTC+8)
    var dl = document.querySelector(".deadline");
    dl.innerHTML = "";
    dl.appendChild(el("span", "label", lang === "zh" ? "截止时间" : "Due"));
    dl.appendChild(el("span", "value", formatMyt(assignment.deadline.iso, lang)));
    dl.appendChild(el("span", "tz", t(window.MARGIN_DATA.timezoneLabel)));

    // Checklist with persisted progress
    var progress = getProgress(course.courseId, assignment.assignmentId);
    var doneCount = assignment.checklist.filter(function (item) { return progress[item.id]; }).length;
    document.getElementById("checklist-title").textContent =
      lang === "zh" ? "提交清单" : "Submission checklist";
    document.getElementById("checklist-hint").textContent =
      lang === "zh" ? "每项可点“原文”查看依据；勾选进度按课程和作业分别保存。" :
        "Each item links to its source; progress is saved per course and assignment.";
    document.getElementById("progress-text").textContent =
      lang === "zh" ? ("已完成 " + doneCount + " / " + assignment.checklist.length + " 项") :
        (doneCount + " of " + assignment.checklist.length + " done");

    var bar = document.querySelector(".progress-bar > div");
    bar.style.width = (assignment.checklist.length
      ? (doneCount / assignment.checklist.length) * 100 : 0) + "%";

    var list = document.getElementById("checklist");
    list.innerHTML = "";
    assignment.checklist.forEach(function (item) {
      var li = el("li");
      if (progress[item.id]) li.classList.add("done");
      var checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.id = "check-" + item.id;
      checkbox.checked = Boolean(progress[item.id]);
      checkbox.addEventListener("change", function () {
        setChecked(course.courseId, assignment.assignmentId, item.id, checkbox.checked);
        render();
      });
      var label = el("label");
      label.setAttribute("for", checkbox.id);
      label.textContent = t(item.text);
      li.appendChild(checkbox);
      li.appendChild(label);
      li.appendChild(evidenceButton(item.evidence));
      list.appendChild(li);
    });

    // Deliverable
    document.getElementById("deliverable-title").textContent =
      lang === "zh" ? "要交什么" : "What to submit";
    var deliverable = document.getElementById("deliverable");
    deliverable.innerHTML = "";
    deliverable.appendChild(el("p", null, t(assignment.deliverable)));
    deliverable.appendChild(evidenceButton(assignment.checklist[0].evidence));

    // Rubric
    document.getElementById("rubric-title").textContent =
      lang === "zh" ? "评分要求" : "Marking rubric";
    var rubricWrap = document.getElementById("rubric");
    rubricWrap.innerHTML = "";
    if (!assignment.rubric.length) {
      rubricWrap.appendChild(el("p", "hint",
        lang === "zh" ? "本作业暂无评分表材料。" : "No rubric material for this assignment yet."));
    } else {
      var table = el("table", "rubric");
      var thead = el("thead");
      var headRow = el("tr");
      headRow.appendChild(el("th", null, lang === "zh" ? "评分项" : "Criterion"));
      headRow.appendChild(el("th", null, lang === "zh" ? "占比" : "Weight"));
      headRow.appendChild(el("th"));
      thead.appendChild(headRow);
      table.appendChild(thead);
      var tbody = el("tbody");
      assignment.rubric.forEach(function (row) {
        var tr = el("tr");
        tr.appendChild(el("td", null, t(row.name)));
        var weightTd = el("td", "weight", row.weight + "%");
        tr.appendChild(weightTd);
        var citeTd = el("td");
        citeTd.appendChild(evidenceButton(row.evidence));
        tr.appendChild(citeTd);
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      rubricWrap.appendChild(table);
    }

    // Lecturer clarifications
    document.getElementById("clarify-title").textContent =
      lang === "zh" ? "教师澄清" : "Lecturer clarifications";
    var clarify = document.getElementById("clarifications");
    clarify.innerHTML = "";
    if (!assignment.clarifications.length) {
      clarify.appendChild(el("p", "hint",
        lang === "zh" ? "本作业暂无澄清记录。" : "No clarifications recorded for this assignment."));
    } else {
      assignment.clarifications.forEach(function (c) {
        var box = el("div", "clarification " + c.speaker);
        var who = c.speaker === "lecturer"
          ? (lang === "zh" ? "教师" : "Lecturer")
          : (lang === "zh" ? "同学猜测 · 非权威" : "Student guess · not authoritative");
        box.appendChild(el("div", "who", who));
        box.appendChild(el("p", null, t(c.text)));
        var cite = el("div", "cite");
        cite.appendChild(evidenceButton(c.evidence));
        box.appendChild(cite);
        clarify.appendChild(box);
      });
    }

    // Not stated
    document.getElementById("missing-title").textContent =
      lang === "zh" ? "材料未说明" : "Not stated in materials";
    var missing = document.getElementById("missing");
    missing.innerHTML = "";
    missing.appendChild(el("p", null, t(assignment.notStated)));

    renderLibrary();
    renderReader();
  }

  function kindLabel(kind) {
    var labels = {
      spec: state.lang === "zh" ? "作业说明" : "Brief",
      rubric: state.lang === "zh" ? "评分表" : "Rubric",
      discussion: state.lang === "zh" ? "讨论" : "Discussion"
    };
    return labels[kind] || kind;
  }

  // Library pane: course/assignment chips plus the source documents of the
  // selected assignment. Clicking a document opens it in the reader pane.
  function renderLibrary() {
    var sel = currentSelection();
    if (!sel) return;

    document.getElementById("sources-title").textContent =
      state.lang === "zh" ? "原始资料" : "Source documents";
    var sourcesWrap = document.getElementById("sources");
    sourcesWrap.innerHTML = "";
    var sources = assignmentSources();
    sources.forEach(function (source) {
      var item = el("button", "source-item" +
        (source.sourceId === state.readerSourceId ? " active" : ""));
      item.setAttribute("data-source-id", source.sourceId);
      item.setAttribute("aria-pressed", String(source.sourceId === state.readerSourceId));
      item.appendChild(el("span", "source-item-title", t(source.title)));
      item.appendChild(el("span", "kind", kindLabel(source.kind)));
      item.addEventListener("click", function () {
        state.readerSourceId = source.sourceId;
        setReaderSource(state.courseId, state.assignmentId, source.sourceId);
        renderLibrary();
        renderReader();
      });
      sourcesWrap.appendChild(item);
    });
  }

  // Reader pane: the selected document with 1-based numbered lines.
  function renderReader(citedLine) {
    var reader = document.getElementById("reader");
    reader.innerHTML = "";
    var source = state.readerSourceId ? findSource(state.readerSourceId) : null;
    if (!source) {
      reader.appendChild(el("p", "hint reader-empty", state.lang === "zh"
        ? "此作业暂无资料。" : "This assignment has no sources yet."));
      return;
    }
    var head = el("div", "reader-head");
    head.appendChild(el("span", "reader-title", t(source.title)));
    head.appendChild(el("span", "kind", kindLabel(source.kind)));
    reader.appendChild(head);
    var body = el("div", "source-body");
    source.lines.forEach(function (line, index) {
      var row = el("div", "source-line");
      row.setAttribute("data-line", index + 1);
      row.appendChild(el("span", "ln", String(index + 1)));
      row.appendChild(el("span", null, line));
      body.appendChild(row);
    });
    reader.appendChild(body);
    if (citedLine) highlightLine(citedLine);
  }

  // ---------- init ----------

  function init() {
    var savedLang = safeGet(LANG_KEY);
    state.lang = savedLang === "zh" ? "zh" : "en";

    var savedSelection = safeGet(SELECT_KEY);
    var sel = savedSelection && findAssignment(savedSelection)
      ? savedSelection
      : window.MARGIN_DATA.courses[0].courseId + "-" +
        window.MARGIN_DATA.courses[0].assignments[0].assignmentId;
    var parts = sel.split("-");
    state.assignmentId = parts.pop();
    state.courseId = parts.join("-");
    state.readerSourceId = getReaderSource(state.courseId, state.assignmentId);

    document.getElementById("lang-toggle").addEventListener("click", function () {
      state.lang = state.lang === "en" ? "zh" : "en";
      safeSet(LANG_KEY, state.lang);
      render();
    });

    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      findAssignment, findSource, formatMyt, getProgress, setChecked,
      getReaderSource, setReaderSource
    };
  }
})();
