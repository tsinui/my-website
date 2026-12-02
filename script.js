document.addEventListener("DOMContentLoaded", () => {
  // 記下報頭高度，研究地圖頁用它算地圖要多高
  const mast = document.querySelector(".ed-mast");
  const setMast = () => mast && document.documentElement.style.setProperty("--mast-h", `${mast.offsetHeight}px`);
  setMast();
  window.addEventListener("resize", setMast);
  initReveal();
  initHero();
  initEmbedAutoResize();
  loadAboutCards();
  colorizeChips();
  initDeck();
  initNavDrawer();
  loadHomeBuilds();
  loadEdLatest();
  renderAtlasTeaser();
  loadPortfolio();
  loadArticles();
});

// ── 監聽 taiwan-crop 嵌入圖卡的實際高度回報，確保完整呈現、完全不出現捲軸 ──
function initEmbedAutoResize() {
  window.addEventListener("message", (e) => {
    const d = e.data;
    if (!d || d.type !== "taiwan-crop-resize" || !Number.isFinite(d.height)) return;
    document.querySelectorAll("iframe.tc-embed-frame").forEach((frame) => {
      if (e.source && frame.contentWindow && e.source !== frame.contentWindow) return;
      const h = Math.max(560, Math.ceil(d.height) + 8);
      frame.style.height = `${h}px`;
      frame.setAttribute("height", String(h));
    });
  });
}

function initNavDrawer() {
  const toggle = document.querySelector(".nav-toggle");
  const drawer = document.getElementById("nav-drawer");
  const backdrop = document.getElementById("nav-backdrop");
  if (!toggle || !drawer || !backdrop) return;

  // Move out of page-shell so overflow:hidden doesn't clip them
  document.body.appendChild(backdrop);
  document.body.appendChild(drawer);

  function openDrawer() {
    drawer.classList.add("is-open");
    backdrop.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "關閉選單");
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    drawer.classList.remove("is-open");
    backdrop.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "開啟選單");
    document.body.style.overflow = "";
  }

  toggle.addEventListener("click", () => {
    toggle.getAttribute("aria-expanded") === "true" ? closeDrawer() : openDrawer();
  });

  backdrop.addEventListener("click", closeDrawer);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDrawer();
  });
}

// ── Hero：捲動聯動 + 標題字母微光 ──
function initHero() {
  const hero = document.getElementById("hero");
  if (!hero) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // 把標題拆成單一字母，讓滑鼠附近的字母微微亮起來
  const brand = hero.querySelector(".hero-brand");
  let letters = [];
  if (brand && !brand.dataset.split) {
    const text = brand.textContent;
    brand.textContent = "";
    text.split(/(\s+)/).forEach((word) => {
      if (/^\s+$/.test(word)) {
        brand.append(document.createTextNode(" "));
        return;
      }
      const w = document.createElement("span");
      w.className = "hero-word";
      w.setAttribute("aria-hidden", "true");
      [...word].forEach((ch) => {
        const c = document.createElement("span");
        c.className = "hero-ch";
        c.textContent = ch;
        w.append(c);
      });
      brand.append(w);
    });
    brand.dataset.split = "1";
    letters = [...brand.querySelectorAll(".hero-ch")];
  }

  // 捲動：--hero-p 從 0（頂端）到 1（封面完全捲出畫面），用來讓標題往上飄、淡出
  const img = hero.querySelector(".site-hero-img");
  const nav = hero.querySelector(".hero-nav");
  const masthead = hero.querySelector(".hero-masthead");
  let ticking = false;
  // 照片裡藍天的底（山稜線）大約在照片高度的 36%
  const RIDGE = 0.36;
  const measure = () => {
    const ratio = img && img.naturalWidth ? img.naturalHeight / img.naturalWidth : 9 / 16;
    const vw = hero.clientWidth || window.innerWidth;
    const vh = hero.clientHeight || window.innerHeight;
    const imgH = Math.max(vh, vw * ratio);
    const imgTop = (vh - imgH) / 2;
    const ridgeY = imgTop + imgH * RIDGE;
    const navVisible = nav && getComputedStyle(nav).display !== "none";
    const skyTop = Math.max(imgTop, navVisible ? nav.offsetTop + nav.offsetHeight : 0);
    const mhH = masthead ? masthead.offsetHeight : 180;
    const minMid = skyTop + mhH / 2 + 20;
    const maxMid = vh - 170 - mhH / 2;
    const ideal = Math.max(minMid, (skyTop + ridgeY) / 2 + 8);
    hero.style.setProperty("--sky-mid", `${Math.round(Math.min(ideal, Math.max(minMid, maxMid)))}px`);
  };
  const update = () => {
    const h = hero.offsetHeight || window.innerHeight;
    const p = Math.min(Math.max(window.scrollY / h, 0), 1);
    hero.style.setProperty("--hero-p", p.toFixed(4));
    hero.classList.toggle("is-scrolled", p > 0.02);
    ticking = false;
  };
  measure();
  if (img && !img.complete) img.addEventListener("load", measure, { once: true });
  window.addEventListener("resize", measure);
  if (!reduceMotion) {
    window.addEventListener("scroll", () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  if (reduceMotion || !finePointer) return;

  // 滑鼠：游標附近的字母微微浮起、透出柔光
  let raf = 0;
  let last = null;
  const onMove = () => {
    raf = 0;
    if (!last) return;
    letters.forEach((el) => {
      const b = el.getBoundingClientRect();
      const dx = last.clientX - (b.left + b.width / 2);
      const dy = last.clientY - (b.top + b.height / 2);
      const d = Math.hypot(dx, dy * 1.4);
      const k = Math.max(0, 1 - d / 170);
      el.style.setProperty("--k", (k * k).toFixed(3));
    });
  };
  hero.addEventListener("pointermove", (e) => {
    last = e;
    if (!raf) raf = requestAnimationFrame(onMove);
  });
  hero.addEventListener("pointerleave", () => {
    last = null;
    letters.forEach((el) => el.style.setProperty("--k", 0));
  });
}

// ── 首頁四幕：Hero → Things I Built → Stories & Reflections → About Me
//    滾一下就一節一節滑到下一幕（桌機版像簡報般切換；若某幕比視窗高，先捲到該幕底端再切換）
function initHomePages() {
  if (!document.body.classList.contains("home-page")) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layers = ["hero", "builds", "writing", "about"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  if (layers.length < 2) return;

  const topOf = (el) => {
    let y = 0;
    for (let n = el; n; n = n.offsetParent) y += n.offsetTop;
    return y;
  };
  const stops = () => layers.map((el, idx) => (idx === 0 ? 0 : topOf(el)));

  let locked = false;
  const go = (y) => {
    locked = true;
    window.scrollTo({ top: y, behavior: "smooth" });
    setTimeout(() => (locked = false), 720);
  };
  const TOL = 28;
  const decide = (down) => {
    if (window.innerWidth < 900) return null;
    const y = window.scrollY;
    const vh = window.innerHeight;
    const t = stops();
    const last = t[t.length - 1];
    if (y > last + TOL) return null; // 最後一幕之後（頁尾）自由捲動

    // 找出目前所在的幕
    let cur = 0;
    for (let i = 0; i < t.length; i++) {
      if (y >= t[i] - TOL) cur = i;
    }
    const curEl = layers[cur];
    const curTop = t[cur];
    const curBottom = curTop + curEl.offsetHeight;

    if (down) {
      // 如果這一幕比螢幕高、還沒捲到底，就讓它自由捲動到底
      if (curEl.offsetHeight > vh + 40 && y + vh < curBottom - TOL) return null;
      return cur < t.length - 1 ? t[cur + 1] : null;
    } else {
      // 如果還沒回到這一幕頂端，先自由往上捲
      if (y > curTop + TOL) return null;
      return cur > 0 ? t[cur - 1] : null;
    }
  };
  const inLockZone = () => window.scrollY <= stops().slice(-1)[0] + TOL;

  // 滾輪在可以捲動的小區塊裡（例如國家清單或水平滑動區）時，交給那個區塊自己捲
  const scrollsInside = (target, dy) => {
    for (let el = target; el && el !== document.body; el = el.parentElement) {
      if (!(el instanceof Element)) continue;
      const oy = getComputedStyle(el).overflowY;
      if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 1) {
        if (dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
        if (dy < 0 && el.scrollTop > 0) return true;
      }
    }
    return false;
  };

  window.addEventListener("wheel", (e) => {
    if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) < 4 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (locked) {
      if (inLockZone()) e.preventDefault();
      return;
    }
    if (scrollsInside(e.target, e.deltaY)) return;
    const target = decide(e.deltaY > 0);
    if (target !== null) {
      e.preventDefault();
      go(target);
    }
  }, { passive: false });

  window.addEventListener("keydown", (e) => {
    if (locked || e.target.closest("input, textarea, select")) return;
    const down = ["ArrowDown", "PageDown", " "].includes(e.key);
    const up = ["ArrowUp", "PageUp"].includes(e.key);
    if (!down && !up) return;
    const target = decide(down);
    if (target !== null) {
      e.preventDefault();
      go(target);
    }
  });
}

// ── 首頁封面下的「最新」橫列（像報導者）：最新 5 篇文章 ──
async function loadEdLatest() {
  const row = document.querySelector("[data-ed-latest]");
  if (!row) return;
  const [pf, arts] = await Promise.all([
    Promise.resolve(null),
    fetch("articles/articles.json", { cache: "no-store" }).then((r) => r.json()).catch(() => []),
  ]);
  const mixed = [...arts]
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
    .filter((a) => a.image)
    .slice(0, 5)
    .map((a) => ({
      label: (a.tags || ["Writing"])[0], title: a.titleZh || a.title, img: a.image.replace(/^\.\.\//, ""),
      url: a.externalUrl || `articles/${a.slug}.html`, ext: !!a.externalUrl, pos: a.imagePosition,
    }));
  row.innerHTML = mixed.map((m) => `
    <a class="ed-item" href="${m.url}"${m.ext ? ' target="_blank" rel="noopener"' : ""}>
      <span class="ed-item-img"><img src="${m.img}" alt="" loading="lazy"${m.pos ? ` style="object-position:${m.pos}"` : ""}></span>
      <span class="ed-item-label">${m.label}</span>
      <span class="ed-item-title">${m.title}</span>
    </a>`).join("");
}

// ── 首頁 Research Map 章節：幾個我自己寫過的故事，地圖自動飛過去、故事自動換 ──
//    想換故事：改 TOUR_IDS（對應 map-data/research.json 的 id）
const TOUR_IDS = ["fuli-cooperation", "west-macedonia-waste4soil", "taiwan-agri-risk", "markermeer", "zegveld-peat", "bolivia-sprinkler"];
const TOUR_SECONDS = 10;
async function renderAtlasTeaser() {
  const root = document.querySelector("[data-tour]");
  if (!root || typeof maplibregl === "undefined") return;
  const COLORS = {
    "Food Security": "#e0a52a", "Land Degradation": "#e8574a", "Crops & Irrigation": "#b07ee0",
    "Water Systems": "#4fb1ef", "Energy Transition": "#ef5aa8",
  };
  let all;
  try { all = await fetch("map-data/research.json").then((r) => r.json()); } catch { return; }
  const stories = TOUR_IDS.map((id) => all.find((s) => s.id === id)).filter(Boolean);
  if (!stories.length) return;
  const zoomOf = (s) => (Number.isFinite(s.mapZoom) ? s.mapZoom : 3.2 + Math.log2(s.zoom || 5));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const map = new maplibregl.Map({
    container: root.querySelector("[data-tour-map]"),
    style: {
      version: 8,
      sources: { sat: { type: "raster", tileSize: 256, maxzoom: 14,
        tiles: ["https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/g/{z}/{y}/{x}.jpg"],
        attribution: 'Sentinel-2 cloudless 2024 by <a href="https://s2maps.eu" target="_blank" rel="noopener">EOX</a>' } },
      layers: [{ id: "sat", type: "raster", source: "sat" }],
    },
    center: [stories[0].lon, stories[0].lat], zoom: 2,
    interactive: false, attributionControl: { compact: true },
  });

  root._map = map;
  const card = root.querySelector("[data-tour-card]");
  const steps = root.querySelector("[data-tour-steps]");
  const playBtn = root.querySelector("[data-tour-play]");
  steps.innerHTML = stories.map((s, i) => `<button type="button" data-i="${i}" aria-label="${s.place}"><i></i></button>`).join("");
  const dots = [...steps.children];

  const pin = document.createElement("div");
  pin.className = "tour-pin";
  const marker = new maplibregl.Marker({ element: pin }).setLngLat([stories[0].lon, stories[0].lat]).addTo(map);

  let i = 0, timer = 0, playing = !reduce, started = 0;
  const show = (n) => {
    i = (n + stories.length) % stories.length;
    const s = stories[i];
    const c = COLORS[s.tags[0]] || "#FFCD00";
    pin.style.setProperty("--c", c);
    marker.setLngLat([s.lon, s.lat]);
    card.classList.remove("on");
    setTimeout(() => {
      card.style.setProperty("--c", c);
      card.innerHTML = `
        <p class="tour-meta"><span>${s.tags[0]}</span>${String(i + 1).padStart(2, "0")} / ${String(stories.length).padStart(2, "0")}</p>
        <h3 class="tour-place">${s.iso2 ? `<img src="https://flagcdn.com/w40/${s.iso2}.png" alt="" width="20" height="15">` : ""}${s.place}</h3>
        <p class="tour-title">${s.title_zh || ""}<span>${s.title_en || ""}</span></p>
        <p class="tour-story">${s.story_zh || s.story_en || ""}</p>
        <a class="tour-more" href="map.html">Explore all ${all.length} stories →</a>`;
      card.classList.add("on");
    }, reduce ? 0 : 350);
    dots.forEach((d, k) => d.classList.toggle("on", k === i));
    map.flyTo({ center: [s.lon, s.lat], zoom: zoomOf(s) - 0.6, padding: root.clientWidth > 700 ? { left: 400, top: 0, right: 0, bottom: 0 } : { bottom: 260, top: 0, left: 0, right: 0 }, duration: reduce ? 0 : 3200, curve: 1.6, essential: true });
    started = Date.now();
    clearTimeout(timer);
    if (playing) timer = setTimeout(() => show(i + 1), TOUR_SECONDS * 1000);
    root.style.setProperty("--tour-dur", `${TOUR_SECONDS}s`);
    root.classList.toggle("is-playing", playing);
    dots.forEach((d) => d.firstChild.style.animation = "none");
    if (playing) { void dots[i].offsetWidth; dots[i].firstChild.style.animation = ""; }
  };
  const setPlaying = (p) => {
    playing = p;
    playBtn.textContent = p ? "❚❚" : "▶";
    playBtn.setAttribute("aria-label", p ? "Pause" : "Play");
    show(i);
  };
  root.querySelector("[data-tour-prev]").addEventListener("click", () => show(i - 1));
  root.querySelector("[data-tour-next]").addEventListener("click", () => show(i + 1));
  playBtn.addEventListener("click", () => setPlaying(!playing));
  dots.forEach((d) => d.addEventListener("click", () => show(+d.dataset.i)));

  // 捲到這一章才開始播
  map.on("load", () => {
    const io = new IntersectionObserver((es) => {
      if (es[0].isIntersecting) { show(i); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(root);
  });
}

// ── 文章頁的簡報播放器：左右鍵、按鈕、縮圖都可以換頁 ──
function initDeck() {
  const deck = document.querySelector("[data-deck]");
  if (!deck) return;
  const slides = [...deck.querySelectorAll("[data-slide]")];
  const thumbs = [...deck.querySelectorAll("[data-go]")];
  const count = deck.querySelector("[data-count]");
  let i = 0;
  const go = (n) => {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle("on", k === i));
    thumbs.forEach((t, k) => t.classList.toggle("on", k === i));
    thumbs[i]?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    if (count) count.textContent = `${i + 1} / ${slides.length}`;
  };
  deck.querySelector("[data-prev]").addEventListener("click", () => go(i - 1));
  deck.querySelector("[data-next]").addEventListener("click", () => go(i + 1));
  thumbs.forEach((t) => t.addEventListener("click", () => go(+t.dataset.go)));
  deck.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") go(i + 1);
    if (e.key === "ArrowLeft") go(i - 1);
  });
  let x0 = null;
  deck.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
  deck.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
    x0 = null;
  });
  go(0);
}

// ── 所有分類標籤都變成有底色的小標籤；同一個分類永遠同一個顏色 ──
const CHIP_COLORS = {
  "reflect": "#00828E", "feature story": "#FFCD00", "public comment": "#d95f2e",
  "sports analytics": "#c9741b", "dashboard": "#c9741b",
  "land & systems": "#2f7d4f", "land & water": "#2f7d4f", "story map": "#2f7d4f", "agricultural climate risk": "#2f7d4f",
  "ai supply chain": "#6b4fbf", "early prototype": "#6b4fbf", "interactive cards": "#d95f2e",
  "food security": "#c98a12", "land degradation": "#cf3f32", "crops & irrigation": "#8a4fbf", "water systems": "#2b8fd0", "energy transition": "#d6338a",
  "archive": "#8a8a86", "internship": "#d95f2e", "research": "#00828E", "policy": "#2f7d4f", "teaching": "#6b4fbf", "msc": "#00828E", "exchange": "#c9741b", "bsc": "#2b8fd0", "talk": "#b5487a",
};
const CHIP_SEL = ".ed-item-label, .hb-more-label, .pf-compact-label, .home-story-tag, .story-card-tag, .tour-meta span, .pf-note-tag, .tl-tags .tag, .hb-badge, .pf-angle-pill, .pf-hero-badge, .ab-kind";
function colorizeChips() {
  const paint = () =>
    document.querySelectorAll(CHIP_SEL).forEach((el) => {
      if (el.dataset.chip) return;
      const key = el.textContent.trim().toLowerCase().replace(/^featured · /, "");
      const c = CHIP_COLORS[key] || "#00828E";
      el.dataset.chip = "1";
      el.classList.add("chip");
      el.style.setProperty("--chip", c);
      el.style.setProperty("--chip-ink", c === "#FFCD00" ? "#131E21" : "#fff");
    });
  paint();
  new MutationObserver(paint).observe(document.body, { childList: true, subtree: true });
}

// ── 「認識我」圖卡：首頁和 about.html 共用 partials/about-cards.html ──
async function loadAboutCards() {
  const host = document.querySelector("[data-about-cards]");
  if (!host) return;
  try {
    host.innerHTML = await fetch("partials/about-cards.html", { cache: "no-store" }).then((r) => r.text());
  } catch {
    return;
  }
  initAboutDeck();
  renderVisitedCardMap();
}

// ── Get to Know More About Herman：手機上左右滑時同步下方的點 ──
function initAboutDeck() {
  const deck = document.querySelector("[data-rc-deck]");
  if (!deck) return;
  const track = deck.querySelector("[data-rc-carousel]");
  const cards = [...deck.querySelectorAll(".rc-card")];
  const dots = [...deck.querySelectorAll("[data-rc-go]")];
  if (!track || !cards.length) return;

  // 卡片永遠照 400×500（4:5）的版面畫，螢幕窄時整張等比例縮小，不會變形或被切掉
  const fit = () => {
    const avail = Math.min((track.clientWidth || window.innerWidth) * 0.86, 400);
    const s = Math.min(1, avail / 400);
    cards.forEach((c) => (c.style.zoom = s < 1 ? s.toFixed(3) : ""));
  };
  fit();
  window.addEventListener("resize", fit);

  const current = () => {
    const mid = track.scrollLeft + track.clientWidth / 2;
    let best = 0;
    cards.forEach((c, i) => {
      const center = (el) => el.offsetLeft + el.getBoundingClientRect().width / 2;
      if (Math.abs(center(c) - mid) < Math.abs(center(cards[best]) - mid)) best = i;
    });
    return best;
  };
  const sync = () => dots.forEach((b, i) => b.classList.toggle("on", i === current()));
  dots.forEach((b) =>
    b.addEventListener("click", () => {
      const c = cards[+b.dataset.rcGo];
      const w = c.getBoundingClientRect().width;
      track.scrollTo({ left: c.offsetLeft - (track.clientWidth - w) / 2, behavior: "smooth" });
    })
  );
  let t = 0;
  track.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(sync, 60); }, { passive: true });
  sync();
}

// ── 圖卡 02：歐亞地圖（去過的國家上青藍色，標出臺北、烏蘭巴托、瓦赫寧根）──
async function renderVisitedCardMap() {
  const host = document.querySelector("[data-visited-map]");
  if (!host || typeof d3 === "undefined" || typeof topojson === "undefined") return;
  try {
    const [places, world] = await Promise.all([
      fetch("map-data/places.json").then((r) => r.json()),
      fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json").then((r) => r.json()),
    ]);
    const visited = new Set((places.visited || []).map((p) => +p.id));
    const countries = topojson.feature(world, world.objects.countries).features.filter((f) => +f.id !== 10);

    // 已去過的國家只上色本土（不上色海外屬地），日本保留四大島
    const pieces = [];
    countries.forEach((f) => {
      const id = +f.id;
      const g = f.geometry;
      if (!g) return;
      if (visited.has(id) && g.type === "MultiPolygon") {
        const areas = g.coordinates.map((c) => d3.geoArea({ type: "Polygon", coordinates: c }));
        const max = Math.max(...areas);
        g.coordinates.forEach((c, i) =>
          pieces.push({ visited: id === 392 ? areas[i] >= max * 0.04 : areas[i] === max, f: { type: "Polygon", coordinates: c } })
        );
      } else pieces.push({ visited: visited.has(id), f: g });
    });

    const W = host.clientWidth || 320;
    const H = host.clientHeight || 200;
    const projection = d3.geoNaturalEarth1().rotate([-68, 0]).fitExtent(
      [[6, 6], [W - 6, H - 6]],
      { type: "MultiPoint", coordinates: [[-10, 20], [146, 20], [-10, 68], [146, 68]] }
    );
    const path = d3.geoPath(projection);
    const svg = d3.select(host).html("").append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("preserveAspectRatio", "xMidYMid slice");

    svg.append("path").datum(d3.geoGraticule().step([15, 15])()).attr("d", path).attr("fill", "none").attr("stroke", "rgba(0,130,142,0.12)").attr("stroke-width", 0.5);
    svg.append("g").selectAll("path").data(pieces.filter((p) => !p.visited)).join("path")
      .attr("d", (d) => path(d.f)).attr("fill", "#f5efe2").attr("stroke", "#dcd2be").attr("stroke-width", 0.4);
    svg.append("g").selectAll("path").data(pieces.filter((p) => p.visited)).join("path")
      .attr("d", (d) => path(d.f)).attr("fill", "#00828E").attr("stroke", "#fff").attr("stroke-width", 0.6);

    svg.append("path").datum({ type: "LineString", coordinates: [[121.56, 25.03], [5.67, 51.97]] }).attr("d", path)
      .attr("fill", "none").attr("stroke", "#c99700").attr("stroke-width", 1.3).attr("stroke-dasharray", "3 3");

    [
      { name: "Wageningen", c: [5.67, 51.97], dx: 0, dy: -8, a: "middle" },
      { name: "Taipei", c: [121.56, 25.03], dx: 7, dy: 4, a: "start" },
    ].forEach((p) => {
      const [x, y] = projection(p.c);
      svg.append("circle").attr("cx", x).attr("cy", y).attr("r", 3.5).attr("fill", "#FFCD00").attr("stroke", "#131E21").attr("stroke-width", 1.1);
      svg.append("text").attr("x", x + p.dx).attr("y", y + p.dy).attr("text-anchor", p.a)
        .attr("font-family", "'Roboto Condensed', sans-serif").attr("font-size", 10).attr("font-weight", 700).attr("fill", "#131E21")
        .attr("paint-order", "stroke").attr("stroke", "#fff").attr("stroke-width", 2.6).attr("stroke-linejoin", "round").text(p.name);
    });
  } catch {
    host.innerHTML = "";
  }
}

// ── 卡片微光：記錄游標在卡片上的位置，給 CSS 畫柔光 ──
function initCardGlow() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest && e.target.closest(".home-feature-card, .story-card");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  }, { passive: true });
}

function initReveal() {
  const sections = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    sections.forEach((section) => section.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  sections.forEach((section) => observer.observe(section));
}

async function loadHomeBuilds() {
  const container = document.querySelector("[data-home-builds]");
  if (!container) return;

  let data;
  try {
    const res = await fetch("portfolio/portfolio.json", { cache: "no-store" });
    data = await res.json();
  } catch {
    return;
  }

  const items = data.showcase || [];
  if (!items.length) return;

  const isExternal = (url) => /^https?:\/\//.test(url);
  const byId = Object.fromEntries(items.map((x) => [x.id, x]));
  const crop = byId["taiwan-crop"];
  const fcm = byId["taiwan-ai-fcm"];
  const atlas = byId["research-map"];
  const baseball = byId["baseball-2019"];

  // 左側：純粹放精選互動圖卡本身，依視窗比例調整寬度、自動撐開高度無內層捲軸
  const featuredHtml = crop
    ? `
      <div class="hb-embed-only">
        <iframe
          class="tc-embed-frame"
          src="${crop.embed.src}"
          width="100%"
          height="680"
          scrolling="no"
          style="max-width:600px;border:0;border-radius:14px;display:block;margin:0 auto;overflow:hidden"
          loading="lazy"
          title="${crop.embed.title}"
        ></iframe>
      </div>`
    : "";

  // 右側：Herman's Research Map 置頂為 Feature，每項標註「主題 ＋ 產出類型」，中英雙語標題，直接連去該作品
  const listItems = [
    crop && {
      href: crop.url,
      featured: true,
      badges: ["Agricultural Climate Risk", "Future Simulation"],
      title: crop.title,
      titleZh: crop.subtitle,
      accent: crop.accent,
    },
    fcm && {
      href: fcm.url,
      badges: ["AI Supply Chain", "Early Prototype", "Dashboard"],
      title: fcm.title,
      titleZh: fcm.subtitle,
      accent: fcm.accent,
    },
    baseball && {
      href: baseball.url,
      badges: ["Sports Analytics", "Dashboard"],
      title: baseball.title,
      titleZh: baseball.subtitle,
      accent: baseball.accent,
    },
  ].filter(Boolean);

  const listHtml = `
    <div class="hb-more">
      ${listItems.filter((i) => !i.featured).map((item) => {
        const ext = isExternal(item.href);
        return `<a class="hb-more-item" href="${item.href}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}>
          <span class="hb-more-label">${item.badges[0]}</span>
          <span class="hb-more-title">${item.title}</span>
          <span class="hb-more-zh">${item.titleZh || ""}</span>
        </a>`;
      }).join("")}
      <a class="hb-more-item hb-more-all" href="portfolio.html"><span class="hb-more-title">All projects →</span></a>
    </div>`;

  container.innerHTML = `${featuredHtml}${listHtml}`;
}

async function loadPortfolio() {
  const container = document.querySelector("[data-portfolio]");
  if (!container) return;

  let data;
  try {
    const res = await fetch("portfolio/portfolio.json", { cache: "no-store" });
    data = await res.json();
  } catch {
    return;
  }

  const introEl = document.querySelector("[data-portfolio-intro]");
  if (introEl && data.intro) introEl.textContent = data.intro;

  const isExternal = (url) => /^https?:\/\//.test(url);
  const pad = (n) => String(n).padStart(2, "0");
  const linkAttrs = (url) => (isExternal(url) ? ' target="_blank" rel="noopener noreferrer"' : "");
  const ctaBtn = (url, label) => {
    const ext = isExternal(url);
    return `<a class="pf-cta" href="${url}"${linkAttrs(url)}><span>${label}</span><span class="pf-cta-arrow" aria-hidden="true">${ext ? "↗" : "→"}</span></a>`;
  };
  const renderTags = (tags) =>
    (tags || []).length ? `<ul class="pf-tags">${tags.map((t) => `<li>${t}</li>`).join("")}</ul>` : "";

  const showcase = data.showcase || [];
  const more = data.more || [];
  const categories = data.categories || [];
  const featuredItem = showcase.find((item) => item.featured) || showcase[0];
  const restShowcase = showcase.filter((item) => item !== featuredItem);

  const renderBar = (item, i, total) => `
    <div class="pf-band-bar">
      <div class="pf-band-bar-left">
        <span class="pf-band-num">${pad(i + 1)} / ${pad(total)}</span>
        <span class="pf-angle-pill">${item.angle}</span>
        ${item.angleEn ? `<span class="pf-angle-en">${item.angleEn}</span>` : ""}
      </div>
      <span class="pf-band-date">${item.date || ""}</span>
    </div>`;

  const renderFeaturedHero = (item) => `
    <section class="pf-hero-stage" id="pf-${item.id}" style="--pf-accent:${item.accent || "#d95f2e"}">
      <div class="pf-hero-head">
        <div class="pf-hero-meta">
          <span class="pf-hero-badge">Featured · ${item.angle}</span>
          <span class="pf-hero-date">${item.date || ""}</span>
        </div>
        <div class="pf-hero-title-row">
          <div>
            <h2>${item.title}</h2>
            ${item.subtitle ? `<p class="pf-hero-sub">${item.subtitle}</p>` : ""}
          </div>
          ${ctaBtn(item.url, item.cta || "前往完整分析網站")}
        </div>
        <p class="pf-hero-lead">${item.lead}</p>
      </div>

      <div class="pf-hero-embed-wrap">
        <iframe
          class="tc-embed-frame"
          src="${item.embed.src}"
          width="100%"
          height="760"
          scrolling="no"
          style="max-width:${item.embed.maxWidth || 560}px;border:0;border-radius:14px;display:block;margin:0 auto;overflow:hidden"
          loading="lazy"
          title="${item.embed.title}"
        ></iframe>
        ${item.embed?.hint ? `<p class="pf-hero-hint">${item.embed.hint}</p>` : ""}
      </div>

      ${
        (item.points || []).length
          ? `<dl class="pf-hero-points">${item.points
              .map((p) => `<div class="pf-hero-point"><dt>${p.label}</dt><dd>${p.text}</dd></div>`)
              .join("")}</dl>`
          : ""
      }
    </section>`;

  const renderMethod = (item, i, total) => {
    const sc = item.scenarioExample;
    return `
    <article class="pf-band pf-band-method" id="pf-${item.id}" data-pf-cat="${item.category || "all"}" style="--pf-accent:${item.accent || "#151515"}">
      ${renderBar(item, i, total)}
      <div class="pf-band-pad">
        <div class="pf-band-header">
          <div>
            <h2 class="pf-band-title">${item.title}</h2>
            ${item.subtitle ? `<p class="pf-band-sub">${item.subtitle}</p>` : ""}
          </div>
          <p class="pf-band-lead">${item.lead}</p>
        </div>
        <div class="pf-method-grid">
          <div class="pf-method-visual">
            <a class="pf-visual-frame" href="${item.url}"${linkAttrs(item.url)}>
              <img src="${item.image}" alt="${item.title}" loading="lazy" />
              ${item.imageCaption ? `<span class="pf-visual-cap">${item.imageCaption}</span>` : ""}
            </a>
            ${
              sc
                ? `<div class="pf-scenario">
                    <span class="pf-scenario-label">${sc.label}</span>
                    <div class="pf-scenario-flow">
                      <div class="pf-scenario-group">${sc.inputs
                        .map((x) => `<span class="pf-chip is-input">${x}</span>`)
                        .join("")}</div>
                      <span class="pf-scenario-arrow" aria-hidden="true">→</span>
                      <div class="pf-scenario-group">${sc.outputs
                        .map((x) => `<span class="pf-chip is-output">${x}</span>`)
                        .join("")}</div>
                    </div>
                  </div>`
                : ""
            }
          </div>
          <div class="pf-method-blocks">
            ${(item.blocks || [])
              .map(
                (b) => `
              <div class="pf-method-card">
                <p class="pf-kicker">${b.kicker}</p>
                <h3>${b.title}</h3>
                <p>${b.body}</p>
              </div>`
              )
              .join("")}
          </div>
        </div>
        <div class="pf-band-foot">
          ${renderTags(item.tags)}
          ${ctaBtn(item.url, item.cta || "開啟互動模型")}
        </div>
      </div>
    </article>`;
  };

  const renderAtlas = (item, i, total) => `
    <article class="pf-band pf-band-atlas" id="pf-${item.id}" data-pf-cat="${item.category || "all"}" style="--pf-accent:${item.accent || "#151515"}" data-atlas-source="${item.dataSource || ""}">
      ${renderBar(item, i, total)}
      <div class="pf-atlas-grid">
        <div class="pf-atlas-copy">
          <div class="pf-live-pill">
            <span class="pf-live-dot" aria-hidden="true"></span>
            <span>${item.statusLabel || "持續更新中"} · 目前收錄 <strong data-atlas-count>29</strong> 則全球案例</span>
          </div>
          <h2 class="pf-band-title">${item.title}</h2>
          ${item.subtitle ? `<p class="pf-band-sub">${item.subtitle}</p>` : ""}
          <div class="pf-atlas-prose">
            ${(item.paragraphs || []).map((p) => `<p>${p}</p>`).join("")}
          </div>
          <div class="pf-atlas-themes" data-atlas-themes></div>
          <div class="pf-band-actions">
            ${ctaBtn(item.url, item.cta || "探索地圖")}
          </div>
        </div>
        <div class="pf-atlas-side">
          <a class="pf-atlas-thumb" href="${item.url}"${linkAttrs(item.url)}>
            <img src="${item.image}" alt="${item.title}" loading="lazy" />
            <span class="pf-atlas-thumb-badge">衛星影像 × 地表覆蓋圖層</span>
          </a>
          <div class="pf-atlas-notes-box">
            <div class="pf-atlas-notes-head">
              <span>精選收錄筆記</span>
              <a href="${item.url}">全部案例 →</a>
            </div>
            <ul class="pf-atlas-notes" data-atlas-notes>
              <li><a href="${item.url}"><span class="pf-note-place">Bolivia</span><strong>省了水，賠上睡眠</strong></a></li>
              <li><a href="${item.url}"><span class="pf-note-place">Zegveld, Netherlands</span><strong>減碳目標與酪農生計的拉扯</strong></a></li>
              <li><a href="${item.url}"><span class="pf-note-place">Tadla, Morocco</span><strong>乾旱放大的用水不平等</strong></a></li>
              <li><a href="${item.url}"><span class="pf-note-place">Tonle Sap, Cambodia</span><strong>公共湖泊變成少數人的漁場</strong></a></li>
            </ul>
          </div>
        </div>
      </div>
    </article>`;

  const renderConcept = (item, i, total) => `
    <article class="pf-band pf-band-concept" id="pf-${item.id}" data-pf-cat="${item.category || "all"}" style="--pf-accent:${item.accent || "#151515"}">
      ${renderBar(item, i, total)}
      <div class="pf-band-pad">
        <div class="pf-concept-hero">
          <div class="pf-concept-metric">
            <span class="pf-metric-val">${item.metric || ""}</span>
            <span class="pf-metric-sub">${item.metricSub || ""}</span>
          </div>
          <div class="pf-concept-intro">
            <h2 class="pf-band-title">${item.title}</h2>
            ${item.subtitle ? `<p class="pf-band-sub">${item.subtitle}</p>` : ""}
            <p class="pf-band-lead">${item.lead}</p>
          </div>
        </div>
        <div class="pf-concept-grid">
          <ol class="pf-concept-list">
            ${(item.pillars || [])
              .map(
                (p) => `
              <li>
                <span class="pf-pillar-num">${p.num}</span>
                <div>
                  <h3>${p.title}</h3>
                  <p>${p.body}</p>
                </div>
              </li>`
              )
              .join("")}
          </ol>
          <div class="pf-concept-visual">
            <a class="pf-visual-frame pf-visual-contain" href="${item.url}"${linkAttrs(item.url)}>
              <img src="${item.image}" alt="${item.title}" loading="lazy" />
              ${item.imageCaption ? `<span class="pf-visual-cap">${item.imageCaption}</span>` : ""}
            </a>
            ${item.recognition ? `<p class="pf-recognition">${item.recognition}</p>` : ""}
          </div>
        </div>
        <div class="pf-band-foot">
          ${renderTags(item.tags)}
          ${ctaBtn(item.url, item.cta || "開啟互動儀表板")}
        </div>
      </div>
    </article>`;

  const renderers = {
    method: renderMethod,
    atlas: renderAtlas,
    concept: renderConcept,
  };

  const featuredHtml = featuredItem ? renderFeaturedHero(featuredItem) : "";

  const filterHtml = categories.length
    ? `
    <div class="pf-projects-head" id="pf-projects">
      <div>
        <p class="pf-projects-kicker">All Projects</p>
        <h2>更多專案與作品</h2>
      </div>
      <div class="pf-filters" role="tablist" aria-label="Filter projects by category">
        ${categories
          .map(
            (cat, idx) =>
              `<button type="button" class="pf-filter-btn${idx === 0 ? " is-active" : ""}" data-pf-filter="${cat.id}" role="tab" aria-selected="${idx === 0 ? "true" : "false"}">${cat.label}</button>`
          )
          .join("")}
      </div>
    </div>`
    : "";

  // 除了最上面的精選作品，其他作品都用小卡片（圖＋標題＋一句話）
  const renderCompact = (item) => {
    const lead = item.lead || (item.paragraphs || [])[0] || "";
    return `
    <article class="pf-compact" id="pf-${item.id}" data-pf-cat="${item.category || "all"}">
      <a class="pf-compact-img" href="${item.url}"${linkAttrs(item.url)}><img src="${item.image}" alt="" loading="lazy" /></a>
      <div class="pf-compact-body">
        <div class="pf-compact-labels">${(item.angle || "").split("·").map((t) => t.trim()).filter(Boolean).map((t) => `<span class="pf-compact-label">${t}</span>`).join("")}</div>
        <h3><a href="${item.url}"${linkAttrs(item.url)}>${item.title}</a></h3>
        ${item.subtitle ? `<p class="pf-compact-sub">${item.subtitle}</p>` : ""}
        <p class="pf-compact-lead">${lead}</p>
        ${renderTags(item.tags)}
        ${ctaBtn(item.url, item.cta || "Open")}
      </div>
    </article>`;
  };
  const showcaseHtml = `<div class="pf-compact-grid">${restShowcase.map(renderCompact).join("")}</div>`;

  const moreHtml = more.length
    ? `
    <div class="pf-more-grid" data-pf-more-grid>
      ${more
        .map((item) => {
          const ext = isExternal(item.url);
          return `
        <a class="pf-mini-card${item.archived ? " is-archived" : ""}" data-pf-cat="${item.category || "all"}" href="${item.url}"${linkAttrs(item.url)}>
          <div class="pf-mini-top">
            <span class="pf-mini-label">${item.label || ""}</span>
            <span class="pf-mini-date">${item.date || ""}</span>
          </div>
          <h3>${item.title}</h3>
          <p>${item.description}</p>
          <div class="pf-mini-foot">
            ${renderTags(item.tags)}
            <b>${item.cta || "Open"} ${ext ? "↗" : "→"}</b>
          </div>
        </a>`;
        })
        .join("")}
    </div>`
    : "";

  container.innerHTML = `${featuredHtml}<section class="pf-projects-section">${filterHtml}<div class="pf-projects-list">${showcaseHtml}${moreHtml}</div></section>`;

  // Wire up interactive category filter tabs
  const filterBtns = [...container.querySelectorAll("[data-pf-filter]")];
  const filterTargets = [...container.querySelectorAll("[data-pf-cat]")];
  const moreGrid = container.querySelector("[data-pf-more-grid]");
  const applyFilter = (cat) => {
    filterBtns.forEach((btn) => {
      const active = btn.dataset.pfFilter === cat;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    filterTargets.forEach((el) => {
      const match = cat === "all" || el.dataset.pfCat === cat;
      el.hidden = !match;
    });
    if (moreGrid) {
      const hasVisibleMini = [...moreGrid.querySelectorAll("[data-pf-cat]")].some((el) => !el.hidden);
      moreGrid.hidden = !hasVisibleMini;
    }
  };
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => applyFilter(btn.dataset.pfFilter));
  });

  // Hydrate live Story Map data from map-data/research.json
  const atlasEl = container.querySelector("[data-atlas-source]");
  const atlasSrc = atlasEl?.dataset.atlasSource;
  if (atlasEl && atlasSrc) {
    try {
      const res = await fetch(atlasSrc);
      const stories = await res.json();
      if (Array.isArray(stories) && stories.length) {
        const countEl = atlasEl.querySelector("[data-atlas-count]");
        if (countEl) countEl.textContent = String(stories.length);

        const themeCounts = new Map();
        stories.forEach((s) => {
          (s.tags || []).forEach((t) => themeCounts.set(t, (themeCounts.get(t) || 0) + 1));
        });
        const themesEl = atlasEl.querySelector("[data-atlas-themes]");
        if (themesEl && themeCounts.size) {
          themesEl.innerHTML = [...themeCounts.entries()]
            .sort((a, b) => b[1] - a[1])
            .map(([name, n]) => `<span class="pf-theme-pill">${name} <b>${n}</b></span>`)
            .join("");
        }

        // Pick up to 4 stories covering distinct themes for breadth
        const picked = [];
        const seenTags = new Set();
        for (const s of stories) {
          const t = (s.tags || [])[0] || "";
          if (!seenTags.has(t)) {
            picked.push(s);
            seenTags.add(t);
          }
          if (picked.length === 4) break;
        }
        const notesEl = atlasEl.querySelector("[data-atlas-notes]");
        const mapHref = atlasEl.querySelector(".pf-atlas-thumb")?.getAttribute("href") || "map.html";
        if (notesEl && picked.length) {
          notesEl.innerHTML = picked
            .map((s) => {
              const tag = (s.tags || [])[0] || "";
              return `<li>
                <a href="${mapHref}">
                  <div class="pf-note-meta">
                    <span class="pf-note-place">${s.place || ""}</span>
                    ${tag ? `<span class="pf-note-tag">${tag}</span>` : ""}
                  </div>
                  <strong>${s.title_zh || s.title_en || ""}</strong>
                </a>
              </li>`;
            })
            .join("");
        }
      }
    } catch {
      // Keep static fallback content cleanly
    }
  }
}

// 每一頁的頁尾都加上 LinkedIn（只改這裡就好，不用每個 HTML 檔各改一次）
const LINKEDIN_URL = "https://www.linkedin.com/in/herman-cw-ho/";
function addSocialLinks() {
  document.querySelectorAll(".site-footer, .home-footer-bar").forEach((footer) => {
    if (footer.querySelector(".footer-social")) return;
    const p = document.createElement("p");
    p.className = "footer-social";
    p.innerHTML = `<a href="${LINKEDIN_URL}" target="_blank" rel="noopener">LinkedIn ↗</a>`;
    footer.appendChild(p);
  });
}

async function loadArticles() {
  const homeContainer = document.querySelector("[data-articles-root]");
  if (!homeContainer) return;

  const root = homeContainer.dataset.articlesRoot;
  const isArchive = homeContainer.hasAttribute("data-articles-archive");
  const jsonPath = isArchive ? "./articles.json" : "articles/articles.json";

  let articles;
  try {
    const res = await fetch(jsonPath, { cache: "no-store" });
    articles = await res.json();
  } catch {
    return;
  }

  // Sort by date descending
  articles.sort((a, b) => new Date(b.date) - new Date(a.date));

  if (isArchive) {
    renderArchive(homeContainer, articles, root);
  } else {
    // Feature Story first, then rest by date
    const featureIdx = articles.findIndex(a => a.tags?.includes("Feature Story"));
    let ordered;
    if (featureIdx > 0) {
      const feature = articles.splice(featureIdx, 1)[0];
      ordered = [feature, ...articles];
    } else {
      ordered = articles;
    }
    renderHome(homeContainer, ordered.slice(0, 5), root);
  }
  // The container was empty (height 0) when IntersectionObserver first ran,
  // so re-check visibility now that content is rendered.
  if (homeContainer.getBoundingClientRect().top < window.innerHeight) {
    homeContainer.classList.add("is-visible");
  }
}

function articleHref(a, root) {
  if (a.externalUrl) return a.externalUrl;
  return `${root}/${a.slug}.html`;
}

function articleTarget(a) {
  return a.externalUrl ? ' target="_blank" rel="noopener"' : '';
}

function renderHome(container, articles, root) {
  // 左右兩欄（與 Connecting Knowledge into Tools 一致）：
  // 左側：自動輪播照片故事卡（包含 Feature Story 在第 1 張，維持原本單純青色 tag）
  // 右側：條列式 Recent Articles（Feature Story 置頂，其餘依時間新到舊排列，滑過即時切換左側照片）
  const slidesHtml = articles
    .map((a, idx) => {
      const href = articleHref(a, root);
      const target = articleTarget(a);
      const imgSrc = a.image.replace(/^\.\.\//, "");
      const tagsHtml = (a.tags || [])
        .filter((t) => t !== "Feature Story")
        .map((t) => `<span class="story-card-tag" style="background:var(--p-teal)">${t}</span>`)
        .join("");
      const sub = a.excerpt || a.titleZh || "";
      const showSub = sub && sub !== a.title && !a.title.includes(sub);
      return `
      <div class="ws-slide" data-ws-slide="${idx}">
        <a class="home-feature-card ws-card" href="${href}"${target}>
          <img src="${imgSrc}" alt="${a.imageAlt}"${a.imagePosition ? ` style="object-position:${a.imagePosition}"` : ""} />
          <div class="home-feature-card-overlay"></div>
          <div class="home-feature-card-content">
            ${tagsHtml}
            <h3 class="home-feature-card-title">${a.title}</h3>
            ${showSub ? `<p class="home-feature-card-sub">${sub}</p>` : ""}
            <p class="home-feature-card-date">${a.date}</p>
          </div>
        </a>
      </div>`;
    })
    .join("");

  // articles 本身已經是 [Feature Story, ...其餘依日期新到舊]，直接讓 Feature Story 排在 Recent Articles 最上面
  const listHtml = articles
    .map((a, idx) => {
      const href = articleHref(a, root);
      const target = articleTarget(a);
      const ext = Boolean(a.externalUrl);
      const isFeature = (a.tags || []).includes("Feature Story");
      const tag = (a.tags || []).find((t) => t !== "Feature Story") || "";
      const snippet = a.excerpt || a.description || "";
      const showSnippet = snippet && snippet !== a.title && !a.title.includes(snippet);
      return `
      <a class="home-story-row${idx === 0 ? " is-active" : ""}${isFeature ? " is-feature-row" : ""}" href="${href}"${target} data-ws-row="${idx}">
        <div class="home-story-meta">
          ${isFeature ? '<span class="home-story-feat">Feature Story</span>' : ""}
          <time datetime="${a.date}">${a.date}</time>
          ${tag ? `<span class="home-story-tag">${tag}</span>` : ""}
        </div>
        <div class="home-story-main">
          <h3 class="home-story-title">${a.title}</h3>
          ${showSnippet ? `<p class="home-story-excerpt">${snippet}</p>` : ""}
        </div>
        <span class="home-story-arrow" aria-hidden="true">${ext ? "↗" : "→"}</span>
      </a>`;
    })
    .join("");

  container.innerHTML = `
    <div class="home-writing-spread" data-ws-block>
      <div class="ws-deck" data-ws-deck>
        <button type="button" class="rc-inbtn ws-prev" data-ws-prev aria-label="Previous story">‹</button>
        <div class="ws-viewport" data-ws-viewport>${slidesHtml}</div>
        <button type="button" class="rc-inbtn ws-next" data-ws-next aria-label="Next story">›</button>
        <span class="ws-counter" data-ws-counter>1 / ${articles.length}</span>
      </div>
      <div class="home-writing-list">
        <p class="home-writing-list-head">Recent Articles</p>
        <div class="home-writing-rows">${listHtml}</div>
      </div>
    </div>`;

  const block = container.querySelector("[data-ws-block]");
  const viewport = container.querySelector("[data-ws-viewport]");
  const prevBtn = container.querySelector("[data-ws-prev]");
  const nextBtn = container.querySelector("[data-ws-next]");
  const counterEl = container.querySelector("[data-ws-counter]");
  const rows = [...container.querySelectorAll("[data-ws-row]")];
  const total = articles.length;
  if (!viewport || !total) return;

  let current = 0;
  let paused = false;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const sync = (idx) => {
    current = ((idx % total) + total) % total;
    if (counterEl) counterEl.textContent = `${current + 1} / ${total}`;
    rows.forEach((r) => r.classList.toggle("is-active", +r.dataset.wsRow === current));
  };

  const goTo = (idx) => {
    const next = ((idx % total) + total) % total;
    viewport.scrollTo({ left: next * viewport.clientWidth, behavior: "smooth" });
    sync(next);
  };

  prevBtn?.addEventListener("click", (e) => { e.preventDefault(); goTo(current - 1); });
  nextBtn?.addEventListener("click", (e) => { e.preventDefault(); goTo(current + 1); });

  rows.forEach((r) => {
    r.addEventListener("mouseenter", () => goTo(+r.dataset.wsRow));
    r.addEventListener("focus", () => goTo(+r.dataset.wsRow));
  });

  block?.addEventListener("mouseenter", () => { paused = true; });
  block?.addEventListener("mouseleave", () => { paused = false; });
  block?.addEventListener("focusin", () => { paused = true; });
  block?.addEventListener("focusout", () => { paused = false; });

  let timer = 0;
  viewport.addEventListener(
    "scroll",
    () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const idx = Math.round(viewport.scrollLeft / Math.max(viewport.clientWidth, 1));
        sync(idx);
      }, 60);
    },
    { passive: true }
  );

  if (!reduceMotion && total > 1) {
    setInterval(() => {
      if (!paused && document.visibilityState === "visible") goTo(current + 1);
    }, 4500);
  }

  sync(0);
}

// ── Articles：互動時間軸 ──
// 日期從卡片移到時間軸上；依年份分段。捲動時軸線跟著填滿、經過的節點亮起，
// 目前讀到的那一篇會放大、卡片依序滑入。
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function renderArchive(container, articles, root) {
  let lastYear = null;
  const rows = articles.map((a) => {
    const href = articleHref(a, root);
    const target = articleTarget(a);
    const [y, m, d] = String(a.date).split("-");
    const yearRow = y !== lastYear ? `<div class="tl-year"><span>${y}</span></div>` : "";
    lastYear = y;
    // 中文長標題在逗號後換行
    const title = String(a.title).replace(/，/g, "，<br>");
    // 摘要：文章開頭的一兩句話（黑體）；沒有的話用描述，但跟標題重複時不顯示
    let excerpt = a.excerpt || a.description || "";
    if (!a.excerpt && excerpt && (a.title.includes(excerpt) || excerpt.includes(a.title))) excerpt = "";
    const tags = (a.tags || []).map((t) => `<span class="tag">${t}</span>`).join("");
    return `${yearRow}
    <article class="tl-item">
      <time class="tl-date" datetime="${a.date}">
        <span class="tl-month">${MONTHS[(+m || 1) - 1]}</span>
        <span class="tl-day">${+d || ""}</span>
      </time>
      <span class="tl-dot" aria-hidden="true"></span>
      <a class="tl-card" href="${href}"${target}>
        <div class="tl-card-copy">
          <div class="tl-tags">${tags}</div>
          <h3 class="tl-title">${title}</h3>
          ${excerpt ? `<p class="tl-excerpt">${excerpt}</p>` : ""}
        </div>
        <div class="tl-card-media"><img src="${a.image}" alt="${a.imageAlt || ""}" loading="lazy"${a.imagePosition ? ` style="object-position:${a.imagePosition}"` : ""} /></div>
      </a>
    </article>`;
  });

  container.innerHTML = `
    <div class="timeline">
      <div class="tl-rail" aria-hidden="true"><div class="tl-progress"></div></div>
      ${rows.join("\n")}
    </div>`;
  initTimeline(container.querySelector(".timeline"));
}

function initTimeline(tl) {
  if (!tl) return;
  const items = [...tl.querySelectorAll(".tl-item")];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 卡片進入畫面時滑入
  if (!reduceMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.2, rootMargin: "0px 0px -8% 0px" });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add("is-in"));
  }

  // 軸線填滿到畫面中線；經過中線的節點亮起，最後一個經過的是「目前這篇」
  let ticking = false;
  const update = () => {
    ticking = false;
    const mid = window.innerHeight * 0.5;
    const r = tl.getBoundingClientRect();
    const p = Math.min(Math.max((mid - r.top) / Math.max(r.height, 1), 0), 1);
    tl.style.setProperty("--tl-p", p.toFixed(4));
    let current = null;
    items.forEach((el) => {
      const dot = el.querySelector(".tl-dot").getBoundingClientRect();
      const past = dot.top + dot.height / 2 <= mid;
      el.classList.toggle("is-past", past);
      if (past) current = el;
    });
    if (!current && items.length) current = items[0];
    items.forEach((el) => el.classList.toggle("is-current", el === current));
  };
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
}
