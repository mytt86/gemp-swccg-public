/* set the body class here:  "holo-photo", "holo-rainbow", "holo-amazing", others from holo-variant.css*/
document.addEventListener("DOMContentLoaded", function () {
    document.body.classList.add("holo-photo");
});

(function () {
    var current = null, currentPopup = false, pending = null, raf = null;

    function clear() {
        if (current) {
            current.classList.remove("holoActive");
            current.classList.remove("holoHover");
            current.style.removeProperty("--pointer-x");
            current.style.removeProperty("--pointer-y");
            if (currentPopup) current.classList.add("holoSweep");
            current = null;
        }
    }

    function apply() {
        raf = null;
        if (!pending) return;
        var f = pending.f;
        var popup = pending.el.id === "card-image-content";
        if (current !== f) {
            clear();
            current = f;
            currentPopup = popup;
            if (!popup) f.classList.add("holoHover");
        }
        if (!popup) return;
        var r = f.getBoundingClientRect();
        var x = Math.max(0, Math.min(100, (pending.x - r.left) / r.width * 100));
        var y = Math.max(0, Math.min(100, (pending.y - r.top) / r.height * 100));
        f.classList.remove("holoSweep");
        f.classList.add("holoActive");
        f.style.setProperty("--pointer-x", x + "%");
        f.style.setProperty("--pointer-y", y + "%");
    }

    document.addEventListener("pointermove", function (e) {
        var el = e.target.closest ? (e.target.closest("#card-image-content") ||
                             e.target.closest(".card, .poCard")) : null;
        var f = el ? el.querySelector(".foilOverlay") : null;
        if (!f) { clear(); return; }
        pending = { el: el, f: f, x: e.clientX, y: e.clientY };
        if (!raf) raf = requestAnimationFrame(apply);
    }, { passive: true });

    document.addEventListener("pointerup", function (e) {
        if (e.pointerType !== "mouse") setTimeout(clear, 600);
    });
    document.addEventListener("pointercancel", clear);
})();

/* addition for animating only foils loaded in view */
(function () {
    var SEL = ".card div.foilOverlay, .poCard div.foilOverlay";

    var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
            en.target.classList.toggle("foilVisible", en.isIntersecting);
        });
    }, { rootMargin: "100px" });

    var DESYNC = true;    // set to false to go back to synchronized
    var CYCLE = 6.4;      // seconds, 2 x the 3.2s duration, since it alternates

    function prep(n) {
        if (!DESYNC || n.dataset.foilDelay) return;
        n.dataset.foilDelay = "1";
        n.style.animationDelay = "-" + (Math.random() * CYCLE).toFixed(2) + "s";
    }

    function watch(node) {
        if (node.nodeType !== 1) return;
        if (node.matches(SEL)) { prep(node); io.observe(node); }
        node.querySelectorAll(SEL).forEach(function (n) { prep(n); io.observe(n); });
    }

    function start() {
        watch(document.body);
        new MutationObserver(function (muts) {
            muts.forEach(function (m) { m.addedNodes.forEach(watch); });
        }).observe(document.body, { childList: true, subtree: true });
    }

    if (document.body) start();
    else document.addEventListener("DOMContentLoaded", start);
})();