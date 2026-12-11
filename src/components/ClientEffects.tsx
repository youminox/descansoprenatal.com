"use client";

import { useEffect } from "react";

export default function ClientEffects() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 1. Scroll reveals via IntersectionObserver
    const revealEls = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    let observer: IntersectionObserver | null = null;
    if (reduced || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.setAttribute("data-reveal", "visible"));
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.setAttribute("data-reveal", "visible");
              observer?.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -60px 0px", threshold: 0.05 }
      );
      revealEls.forEach((el) => observer?.observe(el));
    }

    // 2. Lite YouTube facades (click-to-load iframe -> zero CWV impact)
    const ytNodes = Array.from(document.querySelectorAll<HTMLElement>(".yt-lite[data-id]"));
    const cleanups: (() => void)[] = [];
    for (const node of ytNodes) {
      if (node.dataset.hydrated === "1") continue;
      node.dataset.hydrated = "1";
      const id = node.dataset.id || "";
      const title = node.dataset.title || "Video explicativo";
      if (!/^[a-zA-Z0-9_-]{11}$/.test(id)) continue;

      const img = document.createElement("img");
      img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
      img.alt = title;
      img.loading = "lazy";
      img.width = 480;
      img.height = 360;

      const play = document.createElement("button");
      play.type = "button";
      play.className = "yt-lite-play";
      play.setAttribute("aria-label", `Reproducir: ${title}`);
      play.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>`;

      node.innerHTML = "";
      node.appendChild(img);
      node.appendChild(play);

      const onActivate = () => {
        const iframe = document.createElement("iframe");
        iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
        iframe.title = title;
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
        iframe.allowFullscreen = true;
        node.innerHTML = "";
        node.appendChild(iframe);
      };
      node.addEventListener("click", onActivate, { once: true });
      cleanups.push(() => node.removeEventListener("click", onActivate));
    }

    // 3. Magnetic subtle hover on [data-magnetic] buttons
    if (!reduced) {
      const magEls = Array.from(document.querySelectorAll<HTMLElement>("[data-magnetic]"));
      for (const el of magEls) {
        const onMove = (e: MouseEvent) => {
          const rect = el.getBoundingClientRect();
          const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
          const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
          el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        };
        const onLeave = () => {
          el.style.transform = "";
        };
        el.addEventListener("mousemove", onMove);
        el.addEventListener("mouseleave", onLeave);
        cleanups.push(() => {
          el.removeEventListener("mousemove", onMove);
          el.removeEventListener("mouseleave", onLeave);
        });
      }
    }

    return () => {
      observer?.disconnect();
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return null;
}
