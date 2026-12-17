"use client";

import { useEffect } from "react";

/**
 * Interactivity for the new-format games blogs: bodies wrapped in
 * `.games-article` (styles: blog-content/GamesArticle.css). Runs beside
 * BlogDetailGamesModal, which still drives the older games blogs' demos.
 *
 * Everything here enhances markup that is already in the CMS body, so the
 * article reads fine before (or without) this script. Each tool starts only
 * if its markup is in the body, so a games blog can use any subset of them.
 * Blog-specific data (the games, the gaps, the sample agenda, the gallery
 * images) is read from the body's own markup, never kept in this file.
 *
 * Every listener, observer, timer and frame is torn down on unmount.
 */

const ESCAPE = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ESCAPE[c]);

const text = (el) => el?.textContent.replace(/\s+/g, " ").trim() ?? "";
const hashId = (a) => a?.getAttribute("href")?.match(/^#(.+)$/)?.[1] ?? "";

/**
 * Everything the tools need is read from the article's own markup; the CMS
 * body carries no data block.
 * - games: the finder cards (data-min/max/time/remote/stage, name, stage)
 *   and each activity's first debrief question
 * - gaps: the gap table rows (data-gap, gap name, game links in order)
 * - agenda: the sample session's blocks (end minute, game link, label)
 * - images: the gallery cards in order, with the matching figure's caption
 */
function readData(root) {
  const acts = [...root.querySelectorAll("#game-finder .games-finder-card")].map((card) => {
    const id = hashId(card);
    const min = +card.dataset.min;
    const max = +card.dataset.max;
    return {
      id,
      name: text(card.querySelector("b")),
      stageName: text(card.querySelector(".games-card-stage")),
      size: `${min}–${max}`,
      min,
      max,
      time: +card.dataset.time,
      remote: card.dataset.remote,
      debrief: text(root.querySelector(`#${CSS.escape(id)} .games-debrief-questions li`)),
    };
  });

  const gaps = {};
  root.querySelectorAll("#game-gap-table tr[data-gap]").forEach((tr) => {
    const cells = tr.querySelectorAll("td");
    gaps[tr.dataset.gap] = {
      name: text(cells[0]),
      games: [...tr.querySelectorAll('a[href^="#"]')].map(hashId),
    };
  });

  let start = 0;
  const agenda = [...root.querySelectorAll(".games-agenda-block")].map((block) => {
    const end = +block.dataset.endMinute || start;
    const row = { d: end - start, what: text(block.querySelector("b")), act: hashId(block.querySelector("a")) };
    start = end;
    return row;
  });

  const images = [...root.querySelectorAll(".games-gallery-card .games-figure-open")].map((opener) => {
    const img = opener.querySelector("img");
    const figure = root.querySelector(
      `figure.games-figure .games-figure-open[data-figure-index="${opener.dataset.figureIndex}"]`,
    )?.closest("figure");
    const file = img?.getAttribute("src")?.split("/").pop().replace(/\.\w+$/, "") ?? "";
    return {
      key: figure?.id.replace(/^img-/, "") || file,
      src: img?.currentSrc || img?.getAttribute("src"),
      alt: img?.alt ?? "",
      title: img?.title || text(opener.closest(".games-gallery-card")?.querySelector("b")),
      // an image that is only in the gallery has no figure caption: its alt describes it
      cap: text(figure?.querySelector(".games-figure-caption")) || img?.alt || "",
    };
  });

  return { acts, gaps, agenda, images };
}

/**
 * The course the picker suggests: the course CTA box in the top game's own
 * stage section, else the article's first CTA box outside the stages.
 */
function courseFor(root, gameId) {
  const stage = root.querySelector(`#${CSS.escape(gameId)}`)?.closest(".games-stage");
  const cta =
    stage?.querySelector(".games-cta") ||
    [...root.querySelectorAll(".games-cta")].find((box) => !box.closest(".games-stage"));
  const link = cta?.querySelector("p a[href]") || cta?.querySelector("a[href]");
  return link ? { href: link.getAttribute("href"), label: text(link) } : null;
}

/** Animate a number in `el` from its current value to `to`. */
function countTo(el, to, { ms, suffix = "", reduced, frames }) {
  const from = parseFloat(el.textContent) || 0;
  if (reduced) {
    el.textContent = to + suffix;
    return;
  }
  let t0 = null;
  const step = (ts) => {
    t0 ??= ts;
    const p = Math.min(1, (ts - t0) / ms);
    el.textContent = Math.round(from + (to - from) * p) + suffix;
    if (p < 1) frames.add(requestAnimationFrame(step));
  };
  frames.add(requestAnimationFrame(step));
}

/*
 * Printing one piece of the article. The page itself is printed (no iframe:
 * Safari, phones and Chrome often print a hidden iframe blank, or not at all),
 * with a print-only stylesheet that hides everything except the target and the
 * chain of elements around it. Added for the print, removed on afterprint.
 */
const PRINT_STYLE_ID = "games-article-print-style";
const PRINT_CSS = `.games-print-only{display:none}
@media print{
html.games-printing .games-print-only.games-print-target{display:block!important}
html.games-printing body *:not(.games-print-path):not(.games-print-target):not(.games-print-target *){display:none!important}
html.games-printing .games-print-path{display:block!important;margin:0!important;padding:0!important;border:0!important;width:auto!important;max-width:none!important;min-height:0!important;height:auto!important;position:static!important;transform:none!important;box-shadow:none!important;background:none!important;overflow:visible!important}
html.games-printing .games-print-target,html.games-printing .games-print-target *{opacity:1!important;transform:none!important;animation:none!important}
html.games-printing .games-print-target{margin:0!important;border-top:0!important}
html.games-printing .games-print-target .games-print-button{display:none!important}
html.games-printing .games-print-target .games-activity-video{display:none!important}
}`;

function printAlone(target, onDone) {
  const html = document.documentElement;
  if (!document.getElementById(PRINT_STYLE_ID)) {
    const style = document.createElement("style");
    style.id = PRINT_STYLE_ID;
    style.textContent = PRINT_CSS;
    document.head.appendChild(style);
  }
  const path = [];
  for (let node = target.parentElement; node && node !== document.body; node = node.parentElement) {
    node.classList.add("games-print-path");
    path.push(node);
  }
  target.classList.add("games-print-target");
  html.classList.add("games-printing");
  let done = false;
  const restore = () => {
    if (done) return;
    done = true;
    html.classList.remove("games-printing");
    target.classList.remove("games-print-target");
    path.forEach((node) => node.classList.remove("games-print-path"));
    window.removeEventListener("afterprint", restore);
    onDone?.();
  };
  window.addEventListener("afterprint", restore);
  window.print();
}

function setup(root) {
  const data = readData(root);
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const ctl = new AbortController();
  const on = (target, type, fn, opts = {}) => target?.addEventListener(type, fn, { ...opts, signal: ctl.signal });
  const byId = (id) => root.querySelector(`#${id}`);
  const observers = [];
  const timers = new Set();
  const frames = new Set();
  const later = (fn, ms) => {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  };

  root.classList.add("is-ready");

  /* ---------- Game finder: filter the game cards ---------- */
  const finder = byId("game-finder");
  if (finder) {
    const cards = [...finder.querySelectorAll(".games-finder-card")];
    const state = { stage: "all", size: "any", time: "any", remote: "any" };
    const fits = (c) => {
      if (state.stage !== "all" && c.dataset.stage !== state.stage) return false;
      if (state.size !== "any") {
        const n = +state.size;
        if (n < +c.dataset.min || n > +c.dataset.max) return false;
      }
      if (state.time !== "any" && +c.dataset.time > +state.time) return false;
      if (state.remote === "yes" && c.dataset.remote !== "yes") return false;
      if (state.remote === "partly" && c.dataset.remote === "no") return false;
      return true;
    };
    const run = () => {
      let k = 0;
      let shown = 0;
      cards.forEach((c) => {
        if (fits(c)) {
          shown++;
          if (c.classList.contains("is-hidden") || c.classList.contains("is-leaving")) {
            c.classList.remove("is-hidden", "is-leaving");
            if (!reduced) {
              c.style.setProperty("--k", k++);
              c.classList.remove("is-entering");
              void c.offsetWidth;
              c.classList.add("is-entering");
            }
          }
        } else if (!c.classList.contains("is-hidden")) {
          if (reduced) c.classList.add("is-hidden");
          else {
            c.classList.add("is-leaving");
            later(() => c.classList.contains("is-leaving") && c.classList.add("is-hidden"), 320);
          }
        }
      });
      const count = byId("game-finder-count");
      if (count) count.textContent = shown === 1 ? "1 game fits" : `${shown} games fit`;
      const empty = byId("game-finder-empty");
      if (empty) empty.hidden = shown > 0;
    };
    on(finder, "click", (e) => {
      const chip = e.target.closest("[data-stage-filter]");
      if (!chip) return;
      finder.querySelectorAll("[data-stage-filter]").forEach((x) => {
        x.classList.toggle("is-active", x === chip);
        x.setAttribute("aria-pressed", x === chip);
      });
      state.stage = chip.dataset.stageFilter;
      run();
    });
    [["game-finder-size", "size"], ["game-finder-time", "time"], ["game-finder-delivery", "remote"]].forEach(([id, key]) =>
      on(byId(id), "change", (e) => {
        state[key] = e.target.value;
        run();
      }),
    );
    run();
  }

  /* ---------- Game picker: gap + size + time + delivery -> best-fit games ---------- */
  const picker = byId("game-picker");
  if (picker && data.acts && data.gaps) {
    const score = (a, gap, size, len, delivery) => {
      let pts = 100;
      const why = [];
      const rank = data.gaps[gap].games.indexOf(a.id);
      if (rank < 0) {
        pts -= 45;
        why.push("not one of the games for this gap");
      } else pts -= rank * 6;
      if (size < a.min) {
        pts -= 20;
        why.push(`needs at least ${a.min} people`);
      }
      if (size > a.max) {
        pts -= 15;
        why.push(`built for up to ${a.max} (split into parallel teams)`);
      }
      if (a.time > len) {
        pts -= Math.min(35, Math.round(((a.time - len) / len) * 40) + 10);
        why.push(`takes ${a.time} min, longer than your ${len}`);
      }
      if (delivery === "remote" && a.remote === "no") {
        pts -= 60;
        why.push("in person only");
      }
      if (delivery === "remote" && a.remote === "partly") {
        pts -= 12;
        why.push("needs breakout rooms online");
      }
      return { a, pts: Math.max(0, pts), why };
    };
    // Next steps link to sections that are in this article: the section
    // holding the session planner, the "how to run" section, and the course
    // CTA nearest the top game.
    const sectionLink = (h2, label) =>
      h2 ? `<a href="#${esc(h2.id)}" title="Jump to the section: ${esc(text(h2))}">${esc(label)}</a>` : "";
    const planSection = (() => {
      let el = byId("session-planner");
      while (el && el.parentElement !== root) el = el.parentElement;
      for (let p = el?.previousElementSibling; p; p = p.previousElementSibling) if (p.matches("h2[id]")) return p;
      return null;
    })();
    const howTo = byId("how-to-run");
    const nextSteps = (game, gameLinkFn) => {
      const course = courseFor(root, game.id);
      return [
        `Run ${gameLinkFn(game)} first and protect the debrief time.`,
        planSection && `Fit it into a session with the ${sectionLink(planSection, "session planner")}.`,
        howTo && `Read ${sectionLink(howTo, text(howTo).replace(/^./, (c) => c.toLowerCase()))} before the day.`,
        course &&
          `Want your trainers to run games like this every time? See the <a href="${esc(course.href)}" title="Go to Edstellar’s ${esc(course.label)} page">${esc(course.label)}</a>.`,
      ]
        .filter(Boolean)
        .map((line) => `<li>${line}</li>`)
        .join("");
    };
    const gameLink = (a) => `<a href="#${esc(a.id)}" title="Jump to the game: ${esc(a.name)}">${esc(a.name)}</a>`;
    const deliveryText = (r) => (r === "yes" ? "works online" : r === "partly" ? "online with breakouts" : "in person");
    const run = () => {
      const gap = byId("game-picker-gap")?.value;
      if (!gap || !data.gaps[gap]) return;
      const size = +byId("game-picker-size").value || 12;
      const len = +byId("game-picker-length").value;
      const delivery = byId("game-picker-delivery").value;
      const res = data.acts.map((a) => score(a, gap, size, len, delivery)).sort((x, y) => y.pts - x.pts);
      byId("game-picker-result").hidden = false;
      byId("game-picker-heading").textContent = `Best fit for ${data.gaps[gap].name.toLowerCase()}`;
      const top = byId("game-picker-top");
      top.innerHTML = "";
      res.slice(0, 2).forEach((r, i) => {
        const a = r.a;
        const card = document.createElement("div");
        card.className = "games-picker-card";
        card.style.setProperty("--k", i);
        card.setAttribute("role", "group");
        card.setAttribute("aria-label", `${a.name}: fit ${r.pts} out of 100`);
        card.innerHTML =
          `<span class="games-card-stage">${i ? "Also good" : "Best fit"} · ${esc(a.stageName)}</span><b>${gameLink(a)}</b>` +
          `<div class="games-picker-fit" role="img" aria-label="Fit ${r.pts} out of 100" title="Fit ${r.pts} out of 100"><i></i></div>` +
          `<p>👥 ${esc(a.size)} · ⏱ ${a.time} min · ${deliveryText(a.remote)}</p>` +
          `<p>${r.why.length ? `Watch out: ${esc(r.why.join("; "))}.` : "Fits your gap, group and time."}</p>` +
          `<p><b>Debrief with:</b> “${esc(a.debrief)}”</p>`;
        top.appendChild(card);
        frames.add(requestAnimationFrame(() => frames.add(requestAnimationFrame(() => {
          card.querySelector(".games-picker-fit i").style.width = `${r.pts}%`;
        }))));
      });
      byId("game-picker-others").innerHTML = res
        .slice(2, 6)
        .map((r) => `<li>${gameLink(r.a)} (${r.pts}/100)${r.why.length ? `: ${esc(r.why.join("; "))}` : ""}</li>`)
        .join("");
      byId("game-picker-next").innerHTML = nextSteps(res[0].a, gameLink);
      root.querySelectorAll("#game-gap-table tr[data-gap]").forEach((tr) => tr.classList.toggle("is-selected", tr.dataset.gap === gap));
    };
    ["game-picker-gap", "game-picker-size", "game-picker-length", "game-picker-delivery"].forEach((id) => {
      on(byId(id), "change", run);
      on(byId(id), "input", run);
    });
  }

  /* ---------- Gap table: hovering a game lights up its finder card ---------- */
  const gapTable = byId("game-gap-table");
  if (gapTable) {
    const card = (e) => {
      const a = e.target.closest('a[href^="#"]');
      return a && root.querySelector(`#game-finder .games-finder-card[href="${CSS.escape(a.getAttribute("href"))}"]`);
    };
    on(gapTable, "mouseover", (e) => card(e)?.classList.add("is-highlighted"));
    on(gapTable, "mouseout", (e) => card(e)?.classList.remove("is-highlighted"));
  }

  /* ---------- Stage ribbon: which session moment you are in; click to jump ---------- */
  const ribbon = byId("game-stage-ribbon");
  const stages = [...root.querySelectorAll(".games-stage")];
  if (ribbon && stages.length) {
    const segs = [...ribbon.querySelectorAll("span")];
    segs.forEach((s, i) => {
      s.tabIndex = 0;
      s.setAttribute("role", "button");
      s.title = `Jump to the ${s.textContent} games`;
      const go = () => stages[i]?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      on(s, "click", go);
      on(s, "keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          go();
        }
      });
    });
    const update = () => {
      let cur = -1;
      stages.forEach((s, i) => {
        if (s.getBoundingClientRect().top < 160) cur = i;
      });
      const lastBottom = stages[stages.length - 1].getBoundingClientRect().bottom;
      ribbon.classList.toggle("is-active", cur >= 0 && lastBottom > 120);
      segs.forEach((s, i) => {
        s.classList.toggle("is-active", i === cur);
        s.classList.toggle("is-done", i < cur);
      });
    };
    on(window, "scroll", update, { passive: true });
    update();
  }

  /* ---------- Sample session: blocks build as you scroll, the clock counts up ---------- */
  const clock = byId("session-plan-clock");
  if (clock) {
    const blocks = [...root.querySelectorAll(".games-agenda-block")];
    const total = Math.max(0, ...blocks.map((b) => +b.dataset.endMinute || 0));
    if (reduced || !("IntersectionObserver" in window)) {
      blocks.forEach((b) => b.classList.add("is-visible"));
      clock.textContent = total;
    } else {
      let shown = 0;
      const io = new IntersectionObserver(
        (entries) =>
          entries.forEach((x) => {
            if (!x.isIntersecting) return;
            x.target.classList.add("is-visible");
            const end = +x.target.dataset.endMinute;
            if (end > shown) {
              shown = end;
              countTo(clock, end, { ms: 600, reduced, frames });
            }
            io.unobserve(x.target);
          }),
        { threshold: 0.8 },
      );
      blocks.forEach((b) => io.observe(b));
      observers.push(io);
    }
  }

  /* ---------- Session planner: swap games, running total, copy or print ---------- */
  const planner = byId("session-planner");
  if (planner && data.acts) {
    const rows = byId("session-planner-rows");
    const totalBox = byId("session-planner-total");
    const minutes = byId("session-planner-minutes");
    const message = byId("session-planner-message");
    const length = byId("session-planner-length");
    const options = data.acts
      .map((a) => `<option value="${esc(a.id)}" data-minutes="${a.time}">${esc(a.name)} (${a.time} min)</option>`)
      .join("");
    const calc = () => {
      let t = 0;
      rows.querySelectorAll("input").forEach((i) => {
        t += +i.value || 0;
      });
      const L = +length.value;
      countTo(minutes, t, { ms: 400, suffix: " min", reduced, frames });
      totalBox.classList.toggle("is-over", t > L);
      totalBox.setAttribute("aria-label", `Agenda total: ${t} of ${L} minutes`);
      message.textContent =
        t > L
          ? `${t - L} min over your ${L}-minute session: shorten or remove a slot.`
          : L - t === 0
            ? `Exactly ${L} minutes.`
            : `${L - t} min spare in your ${L}-minute session.`;
    };
    const addRow = (id, min, label) => {
      const row = document.createElement("div");
      row.className = "games-planner-row";
      row.innerHTML =
        `<select title="Choose the game for this slot" aria-label="Game for this slot">${label ? `<option value="" data-minutes="${min}">${esc(label)}</option>` : ""}${options}</select>` +
        `<input type="number" min="1" max="240" value="${min}" title="Minutes for this slot" aria-label="Minutes for this slot">` +
        `<button type="button" title="Remove this slot from the agenda" aria-label="Remove this slot">×</button>`;
      const select = row.querySelector("select");
      if (id) select.value = id;
      const opts = { signal: ctl.signal };
      select.addEventListener("change", () => {
        row.querySelector("input").value = select.options[select.selectedIndex].dataset.minutes;
        calc();
      }, opts);
      row.querySelector("input").addEventListener("input", calc, opts);
      row.querySelector("button").addEventListener("click", () => {
        row.remove();
        calc();
      }, opts);
      rows.appendChild(row);
    };
    const seed = () => (data.agenda || []).forEach((x) => addRow(x.act || "", x.d, x.act ? "" : x.what));
    const asText = () => {
      let t = 0;
      const out = [`Training session plan with games (from ${text(document.querySelector("h1")) || document.title})`];
      rows.querySelectorAll(".games-planner-row").forEach((r) => {
        const s = r.querySelector("select");
        const m = +r.querySelector("input").value || 0;
        out.push(`${t}–${t + m} min  ${s.options[s.selectedIndex].text.replace(/ \(\d+ min\)$/, "")}`);
        t += m;
      });
      out.push(`Total: ${t} min`);
      return out.join("\n");
    };
    on(byId("session-planner-add"), "click", () => {
      // a new slot starts as the sample's closing game, as in the design
      const last = [...data.agenda].reverse().find((x) => x.act);
      const act = data.acts.find((a) => a.id === last?.act) || data.acts[data.acts.length - 1];
      addRow(act?.id, last?.d || act?.time || 10);
      calc();
    });
    on(byId("session-planner-reset"), "click", () => {
      rows.innerHTML = "";
      seed();
      calc();
    });
    on(byId("session-planner-copy"), "click", (e) => {
      const button = e.currentTarget;
      const text = asText();
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(
        () => {
          button.textContent = "Copied";
          later(() => {
            button.textContent = "Copy plan";
          }, 1600);
        },
        () => window.prompt("Copy your session plan:", text),
      );
    });
    on(byId("session-planner-print"), "click", () => {
      // a print-only sheet inside the article, so it picks up the article's styles
      const sheet = document.createElement("pre");
      sheet.className = "games-planner-print games-print-only";
      sheet.textContent = asText();
      root.append(sheet);
      printAlone(sheet, () => sheet.remove());
    });
    on(length, "change", calc);
    rows.innerHTML = "";
    seed();
    calc();
  }

  /* ---------- Print one game ---------- */
  on(root, "click", (e) => {
    const button = e.target.closest("[data-print-activity]");
    if (!button) return;
    const activity = root.querySelector(`#${CSS.escape(button.dataset.printActivity)}`);
    if (activity) printAlone(activity);
  });

  /* ---------- "How to run it" videos ----------
     The markup says preload="none", so no video bytes load with the page.
     As one scrolls near the screen it starts loading, so its first frame
     shows; playing one pauses any other.
     - `load()` after raising `preload`: Chrome acts on the new value alone,
       but Firefox and Safari keep a preload="none" video idle until told to
       load again.
     - `#t=0.1` on its source: Safari draws no frame from metadata alone; a
       start time just past 0 makes it decode and show that frame. Added
       here, not in the CMS markup; play then starts 0.1 s in, which is not
       noticeable. */
  const videos = [...root.querySelectorAll(".games-video video")];
  if (videos.length) {
    const showFirstFrame = (video) => {
      if (video.preload !== "none") return;
      const source = video.querySelector("source");
      if (source && !source.getAttribute("src").includes("#")) {
        source.setAttribute("src", `${source.getAttribute("src")}#t=0.1`);
      }
      video.preload = "metadata";
      video.load();
    };
    if ("IntersectionObserver" in window) {
      // Only a video that stays near the screen for a moment loads. A jump
      // to a game (a #link, a table-of-contents click) smooth-scrolls past
      // every video above it; loading each of those would queue the one
      // landed on behind them (a browser fetches ~6 files at a time), so
      // its frame would show late or not at all.
      const waiting = new Map();
      const io = new IntersectionObserver(
        (entries) =>
          entries.forEach((x) => {
            const video = x.target;
            if (x.isIntersecting) {
              if (waiting.has(video)) return;
              waiting.set(
                video,
                later(() => {
                  waiting.delete(video);
                  io.unobserve(video);
                  showFirstFrame(video);
                }, 300),
              );
            } else if (waiting.has(video)) {
              clearTimeout(waiting.get(video));
              waiting.delete(video);
            }
          }),
        { rootMargin: "300px 0px" },
      );
      // Not before the visitor's first scroll: a page-speed test never
      // scrolls, so it sees no video bytes, and a visitor gets the frame as
      // soon as they start reading. A page opened already scrolled (a #link,
      // a restored position) starts at once.
      const watch = () => videos.forEach((video) => io.observe(video));
      if (window.scrollY > 0) watch();
      else on(window, "scroll", watch, { once: true, passive: true });
      observers.push(io);
    }
    videos.forEach((video) =>
      on(video, "play", () => videos.forEach((other) => other !== video && other.pause())),
    );
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = [...root.querySelectorAll(".games-reveal")];
  if (reduced || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((x) => {
          if (x.isIntersecting) {
            x.target.classList.add("is-visible");
            io.unobserve(x.target);
          }
        }),
      { threshold: 0.4 },
    );
    reveals.forEach((el) => io.observe(el));
    observers.push(io);
  }

  /* ---------- FAQ: smooth open and close ---------- */
  if (!reduced && Element.prototype.animate) {
    root.querySelectorAll(".games-faq details").forEach((d) => {
      const summary = d.querySelector("summary");
      const answer = d.querySelector("p");
      if (!summary || !answer) return;
      let busy = false;
      on(summary, "click", (e) => {
        e.preventDefault();
        if (busy) return;
        busy = true;
        answer.style.overflow = "hidden";
        if (d.open) {
          const a = answer.animate(
            [{ height: `${answer.offsetHeight}px`, opacity: 1, marginBottom: "18px" }, { height: "0px", opacity: 0, marginBottom: "0px" }],
            { duration: 220, easing: "ease-in" },
          );
          a.onfinish = () => {
            d.open = false;
            answer.style.overflow = "";
            busy = false;
          };
        } else {
          d.open = true;
          const a = answer.animate(
            [{ height: "0px", opacity: 0, marginBottom: "0px" }, { height: `${answer.offsetHeight}px`, opacity: 1, marginBottom: "18px" }],
            { duration: 280, easing: "ease-out" },
          );
          a.onfinish = () => {
            answer.style.overflow = "";
            busy = false;
          };
        }
      });
    });
  }

  /* ---------- Image gallery: one viewer for the figures and the gallery grid ---------- */
  const lightbox = byId("games-lightbox");
  const images = data.images || [];
  if (lightbox && images.length) {
    const img = byId("games-lightbox-image");
    const page = location.origin + location.pathname;
    let cur = 0;
    let back = null;
    // "Copy link" on a figure in the article (the viewer itself has no
    // download, copy-link or Pinterest buttons: removed Dec 16).
    const copyLink = (key, button) => {
      const text = `${page}#img-${key}`;
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(
        () => {
          const label = button.textContent;
          button.textContent = "Link copied";
          later(() => {
            button.textContent = label;
          }, 1800);
        },
        () => window.prompt("Copy this link:", text),
      );
    };
    const show = (i) => {
      cur = (i + images.length) % images.length;
      const m = images[cur];
      img.src = m.src;
      img.alt = m.alt;
      img.title = m.title;
      byId("games-lightbox-title").textContent = m.title;
      byId("games-lightbox-count").textContent = `${cur + 1} / ${images.length}`;
      byId("games-lightbox-caption").textContent = m.cap;
      lightbox.setAttribute("aria-label", `Image viewer: ${m.title}`);
      history.replaceState(history.state, "", `#img-${m.key}`);
    };
    const open = (i, from) => {
      back = from || document.activeElement;
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      show(i);
      byId("games-lightbox-close").focus();
    };
    const close = () => {
      lightbox.hidden = true;
      document.body.style.overflow = "";
      history.replaceState(history.state, "", location.pathname + location.search);
      back?.focus?.();
    };
    on(root, "click", (e) => {
      const opener = e.target.closest(".games-figure-open");
      if (opener) return open(+opener.dataset.figureIndex, opener);
      const link = e.target.closest("[data-figure-link]");
      if (link) copyLink(link.dataset.figureLink, link);
    });
    on(byId("games-lightbox-close"), "click", close);
    on(byId("games-lightbox-prev"), "click", () => show(cur - 1));
    on(byId("games-lightbox-next"), "click", () => show(cur + 1));
    on(lightbox, "click", (e) => {
      if (e.target === lightbox || e.target === byId("games-lightbox-stage")) close();
    });
    on(document, "keydown", (e) => {
      if (lightbox.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(cur - 1);
      else if (e.key === "ArrowRight") show(cur + 1);
      else if (e.key === "Tab") {
        const focusable = [...lightbox.querySelectorAll("a,button")];
        const at = focusable.indexOf(document.activeElement);
        if (e.shiftKey && at <= 0) {
          e.preventDefault();
          focusable[focusable.length - 1].focus();
        } else if (!e.shiftKey && at === focusable.length - 1) {
          e.preventDefault();
          focusable[0].focus();
        }
      }
    });
    // a shared link (#img-…) opens the viewer on that image
    const shared = location.hash.match(/^#img-(.+)$/);
    const start = shared ? images.findIndex((x) => x.key === shared[1]) : -1;
    if (start >= 0) open(start, null);
    ctl.signal.addEventListener("abort", () => {
      if (!lightbox.hidden) document.body.style.overflow = "";
    });
  }

  return () => {
    ctl.abort();
    observers.forEach((io) => io.disconnect());
    timers.forEach(clearTimeout);
    frames.forEach(cancelAnimationFrame);
  };
}

export default function BlogDetailGamesArticle() {
  useEffect(() => {
    const cleanups = [...document.querySelectorAll(".games-article")].map(setup);
    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);
  return null;
}
