(() => {
    const list = document.querySelector("main > ul");
    const cards = Array.from(document.querySelectorAll("main > ul > li"));
    const articles = cards.map((card) => card.querySelector("article")).filter(Boolean);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!list || cards.length === 0 || articles.length === 0) {
        return;
    }

    const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const smoothstep = (t) => t * t * (3 - 2 * t);

    let rafId = null;
    let measuring = false;
    let cachedVh = window.innerHeight;
    let cachedCardHeight = 0;
    let cachedListTop = 0;

    const getDocumentTop = (el) => {
        let top = 0;
        let cur = el;
        while (cur) {
            top += cur.offsetTop;
            cur = cur.offsetParent;
        }
        return top;
    };

    const measure = () => {
        measuring = true;
        cachedVh = document.documentElement.clientHeight || window.innerHeight || 1;

        const prevHeights = articles.map((el) => el.style.height);
        const prevTransforms = cards.map((card) => card.style.transform);

        list.style.setProperty("--stack-card-height", "auto");
        for (let i = 0; i < cards.length; i++) {
            cards[i].style.transform = "none";
            articles[i].style.height = "auto";
        }

        let maxHeight = 0;
        for (const article of articles) {
            const h = Math.ceil(article.getBoundingClientRect().height);
            if (h > maxHeight) {
                maxHeight = h;
            }
        }

        for (let i = 0; i < cards.length; i++) {
            articles[i].style.height = prevHeights[i];
            cards[i].style.transform = prevTransforms[i];
        }

        cachedCardHeight = maxHeight || cachedVh * 0.48;
        list.style.setProperty("--stack-card-height", `${cachedCardHeight}px`);
        cachedListTop = getDocumentTop(list);
        measuring = false;
    };

    const resetCards = () => {
        list.style.removeProperty("--stack-card-height");
        for (const card of cards) {
            card.style.removeProperty("--fan");
            card.style.removeProperty("--stack-rank");
            card.style.removeProperty("--peel");
        }
    };

    const render = () => {
        rafId = null;

        if (reducedMotion.matches) {
            resetCards();
            return;
        }

        const stickyTop = (cachedVh - Math.min(cachedCardHeight, cachedVh * 0.82)) * 0.5;
        const startScroll = cachedListTop - stickyTop;
        const scrolled = Math.max(0, window.scrollY - startScroll);

        const fanSpan = cachedVh * 0.5;
        const fan = 1 - smoothstep(clamp01(scrolled / fanSpan));

        const peelDistance = Math.max(0, scrolled - fanSpan);
        const totalPeelDistance = Math.max(1, list.offsetHeight - cachedCardHeight - fanSpan * 0.5);
        const slot = clamp01(peelDistance / totalPeelDistance) * cards.length;

        for (let i = 0; i < cards.length; i++) {
            const card = cards[i];
            const cardSlot = slot - i;

            const peel = clamp01(cardSlot);
            const behind = Math.max(0, -cardSlot);
            const stackRank = Math.min(cards.length - 1, behind) * (1 - fan);

            card.style.setProperty("--fan", fan.toFixed(4));
            card.style.setProperty("--stack-rank", stackRank.toFixed(4));
            card.style.setProperty("--peel", peel.toFixed(4));
        }
    };

    const schedule = () => {
        if (rafId === null) {
            rafId = window.requestAnimationFrame(render);
        }
    };

    const onResize = () => {
        if (measuring) {
            return;
        }
        measure();
        schedule();
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("load", onResize, { passive: true });
    reducedMotion.addEventListener("change", onResize);

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(onResize);
    }

    if ("ResizeObserver" in window) {
        const ro = new ResizeObserver((entries) => {
            if (measuring) {
                return;
            }
            const onlyList = entries.length === 1 && entries[0].target === list;
            if (!onlyList) {
                onResize();
            }
        });
        for (const card of cards) {
            ro.observe(card);
        }
    }

    measure();
    render();
})();