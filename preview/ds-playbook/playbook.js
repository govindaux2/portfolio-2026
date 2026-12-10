const dock = document.querySelector(".nav");
const burger = document.querySelector(".nav-burger");
if (dock && burger) {
  const setOpen = (open) => {
    dock.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  };
  burger.addEventListener("click", (event) => {
    event.stopPropagation();
    setOpen(!dock.classList.contains("is-open"));
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
  document.addEventListener("pointerdown", (event) => {
    if (!dock.contains(event.target)) setOpen(false);
  });
}

document.querySelectorAll("[data-yt]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const id = btn.getAttribute("data-yt") || "";
    if (!/^[A-Za-z0-9_-]{6,}$/.test(id)) return;
    const title = btn.getAttribute("data-title") || "Video";
    const frame = document.createElement("div");
    frame.className = "player";
    const iframe = document.createElement("iframe");
    iframe.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1";
    iframe.title = title;
    iframe.allow = "autoplay; encrypted-media; picture-in-picture";
    iframe.allowFullscreen = true;
    frame.appendChild(iframe);
    btn.replaceWith(frame);
  });
});
