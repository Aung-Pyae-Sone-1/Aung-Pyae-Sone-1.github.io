{
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const $ = (id) => document.getElementById(id);

  // Light and dark mode. Follows the device until the visitor chooses.
  const system = matchMedia("(prefers-color-scheme: dark)");
  const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : system.matches);
  const sync = () => root.classList.toggle("is-dark", isDark());
  sync();
  system.addEventListener("change", sync);
  new MutationObserver(sync).observe(root, { attributeFilter: ["data-theme"] });

  $("theme").addEventListener("click", async (event) => {
    const next = isDark() ? "light" : "dark";
    const apply = () => {
      root.dataset.theme = next;
      sync();
    };
    try { localStorage.setItem("theme", next); } catch {}
    if (!document.startViewTransition || calm.matches) return apply();

    const box = event.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2, y = box.top + box.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    try {
      await document.startViewTransition(apply).ready;
      root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        { duration: 550, easing: "cubic-bezier(.4,0,.2,1)", pseudoElement: "::view-transition-new(root)" });
    } catch {}
  });

  // Ripple that starts where the button was pressed
  document.addEventListener("pointerdown", (event) => {
    const button = event.target.closest(".btn");
    if (!button) return;
    const box = button.getBoundingClientRect();
    button.style.setProperty("--x", `${event.clientX - box.left}px`);
    button.style.setProperty("--y", `${event.clientY - box.top}px`);
    button.classList.remove("hit");
    void button.offsetWidth;
    button.classList.add("hit");
  });

  // Copy the email address
  const copy = $("copy"), copyText = $("copy-text");
  let copyTimer;
  copy.addEventListener("click", async () => {
    copy.style.minWidth = `${copy.offsetWidth}px`;
    try {
      await navigator.clipboard.writeText(copy.dataset.copy);
      copy.classList.add("done");
      copyText.textContent = "Email copied";
    } catch {
      copyText.textContent = "Select and copy: " + copy.dataset.copy;
    }
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copy.classList.remove("done");
      copyText.textContent = copy.dataset.copy;
    }, 2200);
  });

  // On phones the pictures are a swipe row. Start on the middle one.
  const fan = $("fan");
  if (fan.scrollWidth > fan.clientWidth && getComputedStyle(fan).display === "flex") {
    fan.scrollLeft = (fan.scrollWidth - fan.clientWidth) / 2;
  }

  // Segmented controls: the thumb slides to the chosen button
  document.querySelectorAll(".seg").forEach((seg) => {
    const thumb = seg.appendChild(document.createElement("span"));
    thumb.className = "thumb";
    const buttons = [...seg.querySelectorAll("button")];
    const place = () => {
      const on = buttons.find((b) => b.getAttribute("aria-pressed") === "true");
      thumb.style.width = `${on.offsetWidth}px`;
      thumb.style.height = `${on.offsetHeight}px`;
      thumb.style.bottom = "auto";
      thumb.style.top = "0";
      thumb.style.transform = `translate(${on.offsetLeft}px,${on.offsetTop}px)`;
    };
    const resize = new ResizeObserver(place);
    resize.observe(seg);
    document.fonts?.ready.then(place);
    buttons.forEach((button) => button.addEventListener("click", () => {
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
      place();
      seg.dispatchEvent(new CustomEvent("pick", { detail: button.dataset }));
    }));
  });

  // Screenshots: change picture, and open at full size
  const viewer = $("viewer");
  document.querySelectorAll(".shots").forEach((figure) => {
    const image = figure.querySelector("img");
    let turn = 0;
    figure.querySelector(".seg")?.addEventListener("pick", async ({ detail }) => {
      const mine = ++turn;
      const next = new Image();
      next.src = `assets/${detail.src}.webp`;
      image.classList.add("leaving");
      await Promise.all([next.decode().catch(() => {}), new Promise((r) => setTimeout(r, calm.matches ? 0 : 180))]);
      if (mine !== turn) return;
      image.src = next.src;
      image.alt = detail.alt;
      image.classList.remove("leaving");
    });
    figure.querySelector(".zoom").addEventListener("click", () => {
      const big = viewer.querySelector("img");
      big.src = image.src;
      big.alt = image.alt;
      viewer.showModal();
    });
  });
  viewer.addEventListener("click", () => viewer.close());

  // Monitoring demo
  const flow = $("flow"), breakButton = $("break"), flowText = $("flow-text");
  const alarm = [...flow.querySelectorAll(".alarm > :not(span)")];
  const servers = flow.querySelectorAll(".servers span");
  const rest = flowText.textContent;
  let last = 0;
  breakButton.addEventListener("click", async () => {
    if (breakButton.getAttribute("aria-disabled") === "true") return;
    breakButton.setAttribute("aria-disabled", "true");
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const server = servers[last++ % servers.length];
    server.classList.add("bad");
    flowText.textContent = `${server.textContent} has a problem.`;
    await wait(800);
    for (const part of alarm) {
      part.classList.add("bad");
      if (part.textContent === "Zabbix") flowText.textContent = "Zabbix notices and raises an alert.";
      await wait(part.tagName === "I" ? 320 : 480);
    }
    flowText.textContent = "The team gets an email. In the real system this takes about a minute.";
    await wait(3600);
    [server, ...alarm].forEach((part) => part.classList.remove("bad"));
    flowText.textContent = rest;
    breakButton.removeAttribute("aria-disabled");
  });

  // Model scores
  const bars = $("bars");
  bars.querySelector(".seg").addEventListener("pick", ({ detail }) => {
    bars.querySelectorAll(".row").forEach((row) => {
      const value = Number(row.dataset.v.split(" ")[detail.k]);
      row.querySelector("i").style.width = `${value * 100}%`;
      row.querySelector("b").textContent = value.toFixed(2);
    });
  });
}
