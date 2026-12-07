
import gsap from "https://cdn.jsdelivr.net/npm/gsap@3.12.5/+esm";
import ScrollTrigger from "https://cdn.jsdelivr.net/npm/gsap@3.12.5/ScrollTrigger/+esm";
import LocomotiveScroll from "https://cdn.jsdelivr.net/npm/locomotive-scroll@4.1.4/dist/locomotive-scroll.esm.js";

gsap.registerPlugin(ScrollTrigger);

const scrollContainer = document.querySelector("[data-scroll-container]");
const imgPin = document.querySelector(".img-pin");
const imgCard = document.querySelector(".img-card");

let locomotiveScroll = null;
let gsapContext = null;
let resizeTimer = null;

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);

const isMobile = () => window.innerWidth <= 900;
const useNativeScroll = () => isMobile() || prefersReducedMotion.matches;

if (!scrollContainer) {
  console.error("Scroll container not found.");
} else {
  // --------------------------------------------------
  // SCROLLTRIGGER + LOCOMOTIVE SCROLL CONFIGURATION
  // --------------------------------------------------

  ScrollTrigger.scrollerProxy(scrollContainer, {
    scrollTop(value) {
      if (arguments.length) {
        if (locomotiveScroll && !useNativeScroll()) {
          locomotiveScroll.scrollTo(value, {
            duration: 0,
            disableLerp: true,
          });
        } else {
          window.scrollTo(0, value);
        }
      }

      return locomotiveScroll && !useNativeScroll()
        ? locomotiveScroll.scroll.instance.scroll.y
        : window.scrollY;
    },

    getBoundingClientRect() {
      return {
        top: 0,
        left: 0,
        width: window.innerWidth,
        height: window.innerHeight,
      };
    },

    pinType:
      locomotiveScroll && !useNativeScroll()
        ? "transform"
        : "fixed",
  });

  ScrollTrigger.defaults({
    scroller: scrollContainer,
  });

  // --------------------------------------------------
  // LOCOMOTIVE SCROLL INITIALIZATION
  // --------------------------------------------------

  function initSmoothScroll() {
    if (locomotiveScroll) {
      locomotiveScroll.destroy();
      locomotiveScroll = null;
    }

    if (!useNativeScroll()) {
      locomotiveScroll = new LocomotiveScroll({
        el: scrollContainer,
        smooth: true,
        lerp: 0.075,
        multiplier: 1,
        smartphone: {
          smooth: false,
        },
        tablet: {
          smooth: false,
        },
      });

      locomotiveScroll.on("scroll", ScrollTrigger.update);
    }

    ScrollTrigger.refresh();
  }

  // --------------------------------------------------
  // GSAP ANIMATIONS
  // --------------------------------------------------

  function initAnimations() {
    if (gsapContext) {
      gsapContext.revert();
    }

    gsapContext = gsap.context(() => {
      // HERO INTRO
      const introTimeline = gsap.timeline({
        defaults: {
          ease: "power3.out",
        },
      });

      introTimeline
        .from(".hero h1", {
          y: 100,
          opacity: 0,
          duration: 1.2,
        })
        .from(
          ".hero p",
          {
            y: 40,
            opacity: 0,
            duration: 0.8,
          },
          "-=0.6"
        )
        .from(
          ".img-card img",
          {
            scale: 1.15,
            opacity: 0,
            duration: 1.4,
          },
          "-=0.8"
        );

      // HERO IMAGE SCROLL ANIMATION
      if (imgPin && imgCard) {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: imgPin,
              start: "top top",
              end: "+=1200",
              scrub: 1.5,
              pin: imgPin,
              pinSpacing: true,
              invalidateOnRefresh: true,
            },
          })
          .to(imgCard, {
            scale: 0.82,
            x: "-4vw",
            y: "70vh",
            ease: "none",
          });
      }

      // ABOUT SECTION
      gsap.from(".about .about-row", {
        y: 60,
        opacity: 0,
        stagger: 0.15,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".about",
          start: "top 80%",
        },
      });

      // STORY TEXT REVEAL
      gsap.utils.toArray(".story p").forEach((paragraph) => {
        gsap.from(paragraph, {
          y: 40,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: paragraph,
            start: "top 85%",
          },
        });
      });

      // PROJECT CARDS
      gsap.utils.toArray(".work .project-card").forEach((card, index) => {
        gsap.from(card, {
          y: 80,
          opacity: 0,
          duration: 1,
          delay: index * 0.05,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
          },
        });
      });

      // SECTION HEADINGS
      gsap.utils.toArray("section h2").forEach((heading) => {
        gsap.from(heading, {
          y: 50,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: heading,
            start: "top 85%",
          },
        });
      });

      // FOOTER
      gsap.from(".footer", {
        y: 50,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".footer",
          start: "top 90%",
        },
      });
    }, scrollContainer);

    ScrollTrigger.refresh();
  }

  // --------------------------------------------------
  // INITIALIZE
  // --------------------------------------------------

  function initializePage() {
    initSmoothScroll();
    initAnimations();
  }

  initializePage();

  // --------------------------------------------------
  // ANCHOR LINKS
  // --------------------------------------------------

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);

      if (!target) return;

      event.preventDefault();

      if (locomotiveScroll && !useNativeScroll()) {
        locomotiveScroll.scrollTo(target, {
          offset: 0,
          duration: 1000,
          easing: [0.25, 0.0, 0.35, 1.0],
        });
      } else {
        target.scrollIntoView({
          behavior: prefersReducedMotion.matches ? "auto" : "smooth",
        });
      }
    });
  });

  // --------------------------------------------------
  // REFRESH ON RESIZE
  // --------------------------------------------------

  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(() => {
      initSmoothScroll();
      initAnimations();
    }, 250);
  });

  // --------------------------------------------------
  // REFRESH AFTER PAGE LOAD
  // --------------------------------------------------

  window.addEventListener("load", () => {
    if (locomotiveScroll) {
      locomotiveScroll.update();
    }

    ScrollTrigger.refresh();
  });

  // Refresh after fonts are ready
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (locomotiveScroll) {
        locomotiveScroll.update();
      }

      ScrollTrigger.refresh();
    });
  }

  // --------------------------------------------------
  // CLEANUP
  // --------------------------------------------------

  window.addEventListener("beforeunload", () => {
    if (locomotiveScroll) {
      locomotiveScroll.destroy();
    }

    if (gsapContext) {
      gsapContext.revert();
    }
  });
}
