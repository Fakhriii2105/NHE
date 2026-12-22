
/* =========================================
   LENIS SMOOTH SCROLL
========================================= */

const lenis = new Lenis({

    duration: 1.2,
    lerp: 0.085,
    smoothWheel: true,
    wheelMultiplier: 0.9,
    touchMultiplier: 1.5,
    anchors: true

});


function raf(time) {

    lenis.raf(time);

    requestAnimationFrame(raf);

}

requestAnimationFrame(raf);


/* =========================================
   NAVBAR BEHAVIOR
========================================= */

const navbar = document.getElementById("navbar");

const navMenu = document.querySelector(".nav-menu");

const navLinks = document.querySelectorAll(".nav-link");

let lastScroll = window.scrollY;

let isNavHovered = false;


function updateNavbar() {

    if (!navbar) return;

    const currentScroll = window.scrollY;

    if (currentScroll <= 50) {

        navbar.classList.remove("is-hidden");

        if (!isNavHovered) {
            navbar.classList.remove("is-solid");
        }

        lastScroll = currentScroll;

        return;

    }

    if (currentScroll > lastScroll && currentScroll > 100) {

        navbar.classList.add("is-hidden");
        navbar.classList.remove("is-solid");

    } else if (currentScroll < lastScroll) {

        navbar.classList.remove("is-hidden");
        navbar.classList.add("is-solid");

    }

    lastScroll = currentScroll;

}


window.addEventListener("scroll", updateNavbar, {
    passive: true
});


if (navMenu && navbar) {

    navMenu.addEventListener("mouseenter", () => {

        isNavHovered = true;

        navbar.classList.remove("is-hidden");
        navbar.classList.add("is-solid");

    });


    navMenu.addEventListener("mouseleave", () => {

        isNavHovered = false;

        if (window.scrollY <= 50) {
            navbar.classList.remove("is-solid");
        }

    });

}


/* =========================================
   HERO SLIDER
========================================= */

const slides = document.querySelectorAll(".hero-slide");

const progressItems = document.querySelectorAll(
    ".hero-progress-item"
);

const progressFills = document.querySelectorAll(
    ".progress-fill"
);

const TOTAL_SLIDES = slides.length;

const SLIDE_DURATION = 6000;

let currentSlide = 0;

let slideStartTime = 0;

let animationFrame = null;

let isHeroPaused = false;

let pauseStartedAt = 0;


function activateSlide(index) {

    if (!TOTAL_SLIDES) return;

    currentSlide = index;

    slideStartTime = performance.now();

    if (animationFrame) {
        cancelAnimationFrame(animationFrame);
    }

    slides.forEach((slide, i) => {

        slide.classList.toggle("active", i === index);

    });

    progressItems.forEach((item, i) => {

        item.classList.remove("active", "completed");

        if (i === index) {
            item.classList.add("active");
        }

        if (progressFills[i]) {
            progressFills[i].style.width = "0%";
        }

    });

    if (!isHeroPaused && !document.hidden) {
        animateProgress();
    }

}


function animateProgress() {

    if (isHeroPaused || document.hidden) return;

    const now = performance.now();

    const elapsed = now - slideStartTime;

    const progress = Math.min(
        elapsed / SLIDE_DURATION,
        1
    );

    if (progressFills[currentSlide]) {

        progressFills[currentSlide].style.width =
            `${progress * 100}%`;

    }

    if (progress >= 1) {

        if (progressFills[currentSlide]) {
            progressFills[currentSlide].style.width = "0%";
        }

        const nextSlide =
            (currentSlide + 1) % TOTAL_SLIDES;

        activateSlide(nextSlide);

        return;

    }

    animationFrame = requestAnimationFrame(animateProgress);

}


progressItems.forEach((item, index) => {

    item.addEventListener("click", () => {

        activateSlide(index);

    });

});


document.addEventListener("visibilitychange", () => {

    if (document.hidden) {

        if (!isHeroPaused) {

            isHeroPaused = true;

            pauseStartedAt = performance.now();

            cancelAnimationFrame(animationFrame);

        }

    } else {

        if (isHeroPaused) {

            isHeroPaused = false;

            slideStartTime +=
                performance.now() - pauseStartedAt;

            animateProgress();

        }

    }

});


if (TOTAL_SLIDES) {
    activateSlide(0);
}


/* =========================================
   GENERAL REVEAL ON SCROLL
========================================= */

const revealElements = document.querySelectorAll(".reveal");


if (revealElements.length) {

    const revealObserver = new IntersectionObserver(

        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);

                }

            });

        },

        {
            threshold: 0.15,
            rootMargin: "0px 0px -50px 0px"
        }

    );


    revealElements.forEach(element => {

        revealObserver.observe(element);

    });

}


/* =========================================
   NAVIGATION ACTIVE STATE
========================================= */

navLinks.forEach(link => {

    link.addEventListener("click", () => {

        navLinks.forEach(item => {

            item.classList.remove("active");

        });

        link.classList.add("active");

    });

});


/* =========================================
   OVERVIEW CAROUSEL
========================================= */

const overviewTrack = document.getElementById("overviewTrack");

const overviewCards = document.querySelectorAll(
    ".overview-card"
);

const overviewPrev = document.getElementById("overviewPrev");

const overviewNext = document.getElementById("overviewNext");

const overviewCurrentPage = document.getElementById(
    "overviewCurrentPage"
);

const overviewTotalPages = document.getElementById(
    "overviewTotalPages"
);


let overviewCurrentIndex = 0;

const overviewCardsPerPage = 2;

const overviewTotalPageCount = Math.ceil(
    overviewCards.length / overviewCardsPerPage
);


function updateOverviewCarousel() {

    if (
        !overviewTrack ||
        !overviewCards.length ||
        !overviewCurrentPage ||
        !overviewTotalPages
    ) return;

    const targetCardIndex =
        overviewCurrentIndex * overviewCardsPerPage;

    const firstCard = overviewCards[0];

    const targetCard = overviewCards[targetCardIndex];

    if (!firstCard || !targetCard) return;

    const translateValue =
        targetCard.offsetLeft - firstCard.offsetLeft;

    overviewTrack.style.transform =
        `translateX(-${translateValue}px)`;


    overviewCurrentPage.textContent =
        String(overviewCurrentIndex + 1).padStart(2, "0");

    overviewTotalPages.textContent =
        String(overviewTotalPageCount).padStart(2, "0");


    if (overviewPrev) {
        overviewPrev.disabled = overviewCurrentIndex === 0;
    }

    if (overviewNext) {
        overviewNext.disabled =
            overviewCurrentIndex === overviewTotalPageCount - 1;
    }

}


if (overviewNext) {

    overviewNext.addEventListener("click", () => {

        if (
            overviewCurrentIndex <
            overviewTotalPageCount - 1
        ) {

            overviewCurrentIndex++;

            updateOverviewCarousel();

        }

    });

}


if (overviewPrev) {

    overviewPrev.addEventListener("click", () => {

        if (overviewCurrentIndex > 0) {

            overviewCurrentIndex--;

            updateOverviewCarousel();

        }

    });

}


window.addEventListener("resize", updateOverviewCarousel);

updateOverviewCarousel();


/* =========================================
   OVERVIEW REVEAL ANIMATION
========================================= */

const overviewElements = document.querySelectorAll(
    ".overview-reveal"
);


if (overviewElements.length) {

    const overviewObserver = new IntersectionObserver(

        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);

                }

            });

        },

        {
            threshold: 0.15
        }

    );


    overviewElements.forEach(element => {

        overviewObserver.observe(element);

    });

}


/* =========================================
   AT A GLANCE REVEAL
========================================= */

const glancePanel = document.querySelector(".glance-panel");


if (glancePanel) {

    const glanceObserver = new IntersectionObserver(

        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);

                }

            });

        },

        {
            threshold: 0.2
        }

    );

    glanceObserver.observe(glancePanel);

}


/* =========================================
   OPERATING BUSINESSES TABS
========================================= */

const businessTabs = document.querySelectorAll(".business-tab");

const businessPanels = document.querySelectorAll(
    ".business-panel"
);


businessTabs.forEach(tab => {

    tab.addEventListener("click", () => {

        const targetBusiness = tab.dataset.business;

        businessTabs.forEach(item => {
            item.classList.remove("active");
        });

        businessPanels.forEach(panel => {
            panel.classList.remove("active");
        });

        tab.classList.add("active");

        const targetPanel = document.getElementById(
            targetBusiness
        );

        if (targetPanel) {
            targetPanel.classList.add("active");
        }

    });

});


/* =========================================
   BUSINESS PAGINATION
========================================= */

businessPanels.forEach(panel => {

    const pages = Array.from(
        panel.querySelectorAll(".business-page")
    );

    const prevButton = panel.querySelector(".business-prev");

    const nextButton = panel.querySelector(".business-next");

    const currentPageText = panel.querySelector(".current-page");

    const totalPagesText = panel.querySelector(".total-pages");

    let currentIndex = 0;

    let isAnimating = false;

    const totalPages = pages.length;


    if (
        !totalPages ||
        !prevButton ||
        !nextButton ||
        !currentPageText ||
        !totalPagesText
    ) return;


    totalPagesText.textContent =
        String(totalPages).padStart(2, "0");


    function updatePagination() {

        currentPageText.textContent =
            String(currentIndex + 1).padStart(2, "0");

        prevButton.disabled = currentIndex === 0;

        nextButton.disabled = currentIndex === totalPages - 1;

    }


    function changePage(direction) {

        if (isAnimating) return;

        const nextIndex = currentIndex + direction;

        if (nextIndex < 0 || nextIndex >= totalPages) return;

        isAnimating = true;

        const currentPage = pages[currentIndex];

        const nextPage = pages[nextIndex];


        pages.forEach(page => {

            page.classList.remove(
                "enter-from-right",
                "enter-from-left",
                "exit-to-left",
                "exit-to-right"
            );

        });


        nextPage.style.visibility = "visible";

        nextPage.style.opacity = "1";

        nextPage.style.pointerEvents = "auto";


        if (direction === 1) {

            currentPage.classList.add("exit-to-left");

            nextPage.classList.add("enter-from-right");

        } else {

            currentPage.classList.add("exit-to-right");

            nextPage.classList.add("enter-from-left");

        }


        currentIndex = nextIndex;

        updatePagination();


        nextPage.addEventListener("animationend", function handleAnimation() {

            nextPage.removeEventListener(
                "animationend",
                handleAnimation
            );

            currentPage.classList.remove(
                "active",
                "exit-to-left",
                "exit-to-right"
            );

            currentPage.style.visibility = "hidden";

            currentPage.style.opacity = "0";

            currentPage.style.pointerEvents = "none";

            nextPage.classList.add("active");

            nextPage.classList.remove(
                "enter-from-right",
                "enter-from-left"
            );

            isAnimating = false;

        }, { once: true });

    }


    prevButton.addEventListener("click", () => {
        changePage(-1);
    });

    nextButton.addEventListener("click", () => {
        changePage(1);
    });

    updatePagination();

});


/* ========================================
   SUSTAINABILITY IMAGE REVEAL
======================================== */

const sustainabilityImages = document.querySelectorAll(
    ".sustainability-image"
);


if (sustainabilityImages.length) {

    const sustainabilityObserver = new IntersectionObserver(

        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);

                }

            });

        },

        {
            threshold: 0.12
        }

    );


    sustainabilityImages.forEach(image => {

        sustainabilityObserver.observe(image);

    });

}


/* ========================================
   SUSTAINABILITY PARALLAX
======================================== */

const sustainabilityGallery = document.querySelector(
    ".sustainability-gallery"
);

const parallaxImages = document.querySelectorAll(
    ".sustainability-image"
);

let sustainabilityTicking = false;


function updateSustainabilityParallax() {

    if (!sustainabilityGallery) {
        sustainabilityTicking = false;
        return;
    }

    const galleryRect =
        sustainabilityGallery.getBoundingClientRect();

    const viewportHeight = window.innerHeight;

    const galleryProgress =
        (viewportHeight - galleryRect.top) /
        (viewportHeight + galleryRect.height);


    parallaxImages.forEach(image => {

        const speed = Number(image.dataset.speed) || 0.15;

        const movement =
            (galleryProgress - 0.5) * 180 * speed * 5;

        image.style.setProperty(
            "--parallax-y",
            `${-movement}px`
        );

    });

    sustainabilityTicking = false;

}


function requestSustainabilityParallax() {

    if (!sustainabilityTicking) {

        requestAnimationFrame(updateSustainabilityParallax);

        sustainabilityTicking = true;

    }

}


window.addEventListener(
    "scroll",
    requestSustainabilityParallax,
    { passive: true }
);

window.addEventListener(
    "resize",
    requestSustainabilityParallax
);

updateSustainabilityParallax();


/* ========================================
   NEWS SCROLL REVEAL
======================================== */

const newsCards = document.querySelectorAll(".news-card");


if (newsCards.length) {

    const newsObserver = new IntersectionObserver(

        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);

                }

            });

        },

        {
            threshold: 0.15
        }

    );


    newsCards.forEach(card => {

        newsObserver.observe(card);

    });

}


/* =========================================
   INVESTORS HIGHLIGHTS
========================================= */

const investorTabs = document.querySelectorAll(".investor-tab");

const investorStatGrid = document.getElementById(
    "investorStatGrid"
);

const investorStatContent = document.getElementById(
    "investorStatContent"
);


const investorData = {

    operational: [

        {
            label: "OPERATING FIELDS",
            value: "12",
            unit: "FIELDS"
        },

        {
            label: "HYDROCARBON PRODUCTION",
            value: "185,000",
            unit: "BOE/D"
        },

        {
            label: "PRODUCING WELLS",
            value: "420+",
            unit: "WELLS"
        },

        {
            label: "PROVEN RESERVES",
            value: "680",
            unit: "MMBOE"
        }

    ],

    financial: [

        {
            label: "TOTAL REVENUE",
            value: "74.5T",
            unit: "IDR"
        },

        {
            label: "ADJUSTED EBITDAX",
            value: "41.2T",
            unit: "IDR"
        },

        {
            label: "NET PROFIT",
            value: "14.8T",
            unit: "IDR"
        },

        {
            label: "TOTAL ASSETS",
            value: "168.0T",
            unit: "IDR"
        }

    ]

};


function renderInvestorStats(category) {

    const stats = investorData[category];

    if (!stats || !investorStatGrid || !investorStatContent) {
        return;
    }

    investorStatContent.classList.add("is-changing");


    setTimeout(() => {

        investorStatGrid.innerHTML = stats.map(stat => `

            <div class="investor-stat">

                <span class="investor-stat-label">
                    ${stat.label}
                </span>

                <div class="investor-stat-value">

                    <h3>${stat.value}</h3>

                    <span>${stat.unit}</span>

                </div>

            </div>

        `).join("");


        investorStatContent.classList.remove("is-changing");

    }, 250);

}


investorTabs.forEach(tab => {

    tab.addEventListener("click", () => {

        const category = tab.dataset.category;

        investorTabs.forEach(item => {

            item.classList.remove("active");

        });

        tab.classList.add("active");

        renderInvestorStats(category);

    });

});


/* =========================================
   REPORTS ACCORDION
========================================= */

const reportItems = document.querySelectorAll(".report-item");


reportItems.forEach(item => {

    const trigger = item.querySelector(".report-trigger");

    if (!trigger) return;


    trigger.addEventListener("click", () => {

        const isActive = item.classList.contains("active");


        reportItems.forEach(otherItem => {

            otherItem.classList.remove("active");

            const otherTrigger = otherItem.querySelector(
                ".report-trigger"
            );

            if (otherTrigger) {
                otherTrigger.setAttribute(
                    "aria-expanded",
                    "false"
                );
            }

        });


        if (!isActive) {

            item.classList.add("active");

            trigger.setAttribute(
                "aria-expanded",
                "true"
            );

        }

    });

});


/* =====================================
   CLOSING STATEMENT REVEAL
===================================== */

const closingCards = document.querySelectorAll(".closing-card");


if (closingCards.length) {

    const closingObserver = new IntersectionObserver(

        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("closing-visible");

                    observer.unobserve(entry.target);

                }

            });

        },

        {
            threshold: 0.15
        }

    );


    closingCards.forEach(card => {

        card.classList.add("closing-reveal");

        closingObserver.observe(card);

    });

}


/* =====================================
   INTERACTIVE FOOTER GRADIENT
===================================== */

const mainFooter = document.querySelector(".main-footer");


if (mainFooter) {

    let footerAnimationFrame = null;


    mainFooter.addEventListener("pointermove", event => {

        if (footerAnimationFrame) {
            cancelAnimationFrame(footerAnimationFrame);
        }

        footerAnimationFrame = requestAnimationFrame(() => {

            const rect = mainFooter.getBoundingClientRect();

            const mouseX = event.clientX - rect.left;

            const mouseY = event.clientY - rect.top;


            mainFooter.style.setProperty(
                "--mouse-x",
                `${mouseX}px`
            );

            mainFooter.style.setProperty(
                "--mouse-y",
                `${mouseY}px`
            );

            mainFooter.classList.add("footer-glow-active");

            footerAnimationFrame = null;

        });

    });


    mainFooter.addEventListener("pointerleave", () => {

        mainFooter.classList.remove("footer-glow-active");

    });

}


/* =====================================
   SCROLL PROGRESS BAR
===================================== */

const progressBar = document.querySelector(
    ".scroll-progress-bar"
);

let progressTicking = false;


function updateScrollProgress() {

    if (!progressBar) {
        progressTicking = false;
        return;
    }

    const scrollTop = window.scrollY;

    const scrollHeight =
        document.documentElement.scrollHeight - window.innerHeight;

    const progress = scrollHeight > 0
        ? scrollTop / scrollHeight
        : 0;

    progressBar.style.transform = `scaleX(${progress})`;

    progressTicking = false;

}


function requestScrollProgress() {

    if (!progressTicking) {

        requestAnimationFrame(updateScrollProgress);

        progressTicking = true;

    }

}


window.addEventListener(
    "scroll",
    requestScrollProgress,
    { passive: true }
);

window.addEventListener("resize", requestScrollProgress);

updateScrollProgress();


/* =========================================
   MOBILE NAVIGATION
========================================= */

const navToggle = document.getElementById("navToggle");


if (navToggle && navMenu && navbar) {


    function closeMobileMenu() {

        navbar.classList.remove("is-menu-open");

        navToggle.setAttribute("aria-expanded", "false");

        navToggle.setAttribute(
            "aria-label",
            "Open navigation menu"
        );

    }


    navToggle.addEventListener("click", () => {

        const isOpen = navbar.classList.toggle("is-menu-open");

        navToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        navToggle.setAttribute(
            "aria-label",
            isOpen
                ? "Close navigation menu"
                : "Open navigation menu"
        );

    });


    navMenu.querySelectorAll(".nav-link").forEach(link => {

        link.addEventListener("click", closeMobileMenu);

    });


    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            closeMobileMenu();
        }

    });


    window.addEventListener("resize", () => {

        if (window.innerWidth > 1024) {
            closeMobileMenu();
        }

    });

}
