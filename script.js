const revealElements = document.querySelectorAll("[data-reveal]");
const fleetItems = document.querySelectorAll(".fleet-item");
const faqQuestions = document.querySelectorAll(".faq-question");
const navToggle = document.querySelector(".nav-toggle");
const topbar = document.querySelector(".topbar");

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("revealed");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

revealElements.forEach((element) => revealObserver.observe(element));

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      const counter = entry.target;
      const target = Number(counter.dataset.counter);
      const duration = 1400;
      const startTime = performance.now();

      const updateCounter = (time) => {
        const progress = Math.min((time - startTime) / duration, 1);
        counter.textContent = Math.floor(progress * target);

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = target;
        }
      };

      requestAnimationFrame(updateCounter);
      counterObserver.unobserve(counter);
    });
  },
  { threshold: 0.4 }
);

document.querySelectorAll("[data-counter]").forEach((counter) => {
  counterObserver.observe(counter);
});

fleetItems.forEach((item) => {
  const trigger = item.querySelector(".fleet-trigger");
  if (!trigger) {
    return;
  }

  trigger.addEventListener("click", () => {
    const isOpen = item.classList.contains("open");

    fleetItems.forEach((fleetItem) => {
      fleetItem.classList.remove("open");
      fleetItem.querySelector(".fleet-trigger")?.setAttribute("aria-expanded", "false");
    });

    if (!isOpen) {
      item.classList.add("open");
      trigger.setAttribute("aria-expanded", "true");
    }
  });
});

faqQuestions.forEach((question) => {
  question.addEventListener("click", () => {
    const item = question.closest(".faq-item");
    const isOpen = item.classList.contains("open");

    document.querySelectorAll(".faq-item").forEach((faqItem) => {
      faqItem.classList.remove("open");
      faqItem.querySelector(".faq-question").setAttribute("aria-expanded", "false");
    });

    if (!isOpen) {
      item.classList.add("open");
      question.setAttribute("aria-expanded", "true");
    }
  });
});

if (navToggle && topbar) {
  const closeMenu = () => {
    topbar.classList.remove("menu-open");
    navToggle.setAttribute("aria-expanded", "false");
  };

  const isMobileViewport = () => window.innerWidth <= 860;
  const desktopScrollThreshold = 24;
  let lastScrollY = window.scrollY;
  let isTicking = false;

  const syncHeaderState = () => {
    const currentScrollY = window.scrollY;

    if (!isMobileViewport()) {
      topbar.classList.remove("mobile-hidden");
      topbar.classList.toggle("scrolled", currentScrollY > desktopScrollThreshold);
      lastScrollY = currentScrollY;
      return;
    }

    topbar.classList.remove("scrolled");

    if (topbar.classList.contains("menu-open")) {
      topbar.classList.remove("mobile-hidden");
      lastScrollY = currentScrollY;
      return;
    }

    if (currentScrollY <= 8 || currentScrollY < lastScrollY) {
      topbar.classList.remove("mobile-hidden");
    } else if (currentScrollY > lastScrollY + 6) {
      topbar.classList.add("mobile-hidden");
    }

    lastScrollY = currentScrollY;
  };

  navToggle.addEventListener("click", () => {
    const expanded = navToggle.getAttribute("aria-expanded") === "true";
    topbar.classList.remove("mobile-hidden");
    navToggle.setAttribute("aria-expanded", String(!expanded));
    topbar.classList.toggle("menu-open");
  });

  document.querySelectorAll(".site-nav a").forEach((link) => {
    link.addEventListener("click", () => {
      closeMenu();
    });
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 860) {
      closeMenu();
    }
    syncHeaderState();
  });

  document.addEventListener("click", (event) => {
    if (!isMobileViewport()) {
      return;
    }

    if (!topbar.contains(event.target)) {
      closeMenu();
    }
  });

  window.addEventListener(
    "scroll",
    () => {
      if (isMobileViewport() && topbar.classList.contains("menu-open")) {
        closeMenu();
      }

      if (isTicking) {
        return;
      }

      isTicking = true;
      requestAnimationFrame(() => {
        syncHeaderState();
        isTicking = false;
      });
    },
    { passive: true }
  );

  syncHeaderState();
}
