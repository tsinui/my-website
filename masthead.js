// Sinasera：報頭右上角的社群連結。網址填好就會出現，空字串就不顯示。
const MY_SOCIAL = [
  { name: "LinkedIn", url: "https://www.linkedin.com/in/herman-cw-ho/", path: "M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" },
  { name: "Instagram", url: "https://www.instagram.com/tsin.ui/", path: "M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.64.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.17 8.8 2.16 12 2.16zM12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.69.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95C23.73 2.7 21.31.27 16.95.07 15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.41-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z" },
  { name: "Facebook", url: "https://www.facebook.com/herman.0423.ho/", path: "M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07z" },
  { name: "Substack", url: "https://citipedia.substack.com/", path: "M22.54 8.25H1.46V5.4h21.08v2.85zM1.46 10.9V24L12 18.11 22.54 24V10.9H1.46zM22.54 0H1.46v2.84h21.08V0z" },
  { name: "X", url: "", path: "M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64z" },
];
// 每一頁的頁尾都一樣：logo、副標、導覽、社群連結
function myFooter() {
  const logo = document.querySelector(".ed-logo");
  const base = logo ? logo.getAttribute("href").replace(/index\.html$/, "") : "";
  const onHome = !!document.querySelector("body.home-page");
  const icons = MY_SOCIAL.filter((s) => s.url)
    .map((s) => `<a href="${s.url}" target="_blank" rel="noopener" aria-label="${s.name}" title="${s.name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${s.path}"/></svg></a>`)
    .join("");
  const foot = document.createElement("footer");
  foot.className = "ed-foot";
  foot.innerHTML = `
    <div class="ed-foot-in">
      <div class="ed-foot-brand">
        <a class="ed-logo" href="${base}index.html"><span>Sinasera</span></a>
        <span class="ed-motto">環境 × 運動 × 自我成長</span>
      </div>
      <nav class="ed-foot-nav" aria-label="Footer">
        <a href="${base}portfolio.html">Projects</a>
        <a href="${base}articles/index.html">Writing</a>
        <a href="${base}map.html">Research Map</a>
        <a href="${base}about.html">About</a>
      </nav>
      <div class="ed-social">${icons}</div>
    </div>
    <p class="ed-foot-note">© Herman Ho · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></p>`;
  document.querySelectorAll("footer.site-footer, footer.ed-foot").forEach((f) => f.remove());
  document.body.appendChild(foot);
}

// 手機版：Sinasera 旁邊的三條線，點了從右邊滑出選單
function myDrawer() {
  const mast = document.querySelector(".ed-mast");
  const btn = mast && mast.querySelector(".ed-toggle");
  if (!btn) return;
  const links = [...mast.querySelectorAll(".ed-nav a")]
    .map((a) => `<a href="${a.getAttribute("href")}"${a.hasAttribute("aria-current") ? ' aria-current="page"' : ""}>${a.textContent}</a>`)
    .join("");
  const logo = mast.querySelector(".ed-logo");
  const icons = MY_SOCIAL.filter((s) => s.url)
    .map((s) => `<a href="${s.url}" target="_blank" rel="noopener" aria-label="${s.name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${s.path}"/></svg></a>`)
    .join("");
  const shade = document.createElement("div");
  shade.className = "ed-shade";
  const drawer = document.createElement("nav");
  drawer.className = "ed-drawer";
  drawer.setAttribute("aria-label", "Menu");
  drawer.innerHTML = `
    <div class="ed-drawer-head">
      <a class="ed-logo" href="${logo ? logo.getAttribute("href") : "index.html"}"><span>Sinasera</span></a>
      <button type="button" class="ed-drawer-close" aria-label="關閉選單">✕</button>
    </div>
    <p class="ed-motto">環境 × 運動 × 自我成長</p>
    <div class="ed-drawer-links">${links}</div>
    <a class="ed-drawer-book" href="https://calendar.google.com/calendar/appointments/AcZssZ0oCu40POqwGUMUz94fTjvfkJdyfQg1u8xxkro=?gv=true" target="_blank" rel="noopener">Time Booking</a>
    <div class="ed-social">${icons}</div>`;
  document.body.append(shade, drawer);
  const set = (open) => {
    document.body.classList.toggle("ed-menu-open", open);
    btn.setAttribute("aria-expanded", String(open));
  };
  btn.addEventListener("click", () => set(!document.body.classList.contains("ed-menu-open")));
  shade.addEventListener("click", () => set(false));
  drawer.querySelector(".ed-drawer-close").addEventListener("click", () => set(false));
  document.addEventListener("keydown", (e) => e.key === "Escape" && set(false));
}

// 導覽列：墨藍色全寬橫條，選項中文為主、英文小字
const NAV_ZH = { "portfolio.html": "作品", "articles/index.html": "寫作", "map.html": "研究地圖", "about.html": "關於我" };
function myNavStyle() {
  document.body.dataset.nav = "b3";
  document.querySelectorAll(".ed-mast .ed-nav a").forEach((a) => {
    const key = Object.keys(NAV_ZH).find((k) => a.getAttribute("href").endsWith(k));
    if (key && !a.querySelector("b")) a.innerHTML = `<b>${NAV_ZH[key]}</b><small>${a.textContent}</small>`;
  });
}

document.addEventListener("DOMContentLoaded", () => {
  myNavStyle();
  myFooter();
  myDrawer();
  document.querySelectorAll(".ed-mast .ed-social").forEach((box) => {
    box.innerHTML = MY_SOCIAL.filter((s) => s.url)
      .map((s) => `<a href="${s.url}" target="_blank" rel="noopener" aria-label="${s.name}" title="${s.name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${s.path}"/></svg></a>`)
      .join("");
  });
});
