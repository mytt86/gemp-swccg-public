(function () {
    "use strict";

    // PNG mask directory.
    const MASK_BASE = "css/gemp-001/holo/";
    const files = {
        "dark-character": "d_char.png"
        // Add a comma above and uncomment entries only after their PNGs exist.
        // "dark-admirals-order": "dark_admirals_order.png",
        // "dark-creature-large": "dark_creature_large.png",
        // "dark-effect": "dark_effect.png",
        // "dark-epic-event": "dark_epic_event.png",
        // "dark-interrupt": "dark_interrupt.png",
        // "dark-location-site": "dark_location_site.png",
        // "dark-location-system": "dark_location_system.png",
        // "dark-podracer": "dark_podracer.png",
        // "dark-starship": "dark_starship.png",
        // "dark-vehicle": "dark_vehicle.png",
        // "dark-weapon": "dark_weapon.png",
        // "light-admirals-order": "light_admirals_order.png",
        // "light-character": "light_character.png",
        // "light-device": "light_device.png",
        // "light-effect": "light_effect.png",
        // "light-epic-event": "light_epic_event.png",
        // "light-interrupt": "light_interrupt.png",
        // "light-jedi-test-future": "light_jedi_test_future.png",
        // "light-location-site": "light_location_site.png",
        // "light-location-system": "light_location_system.png",
        // "light-podracer": "light_podracer.png",
        // "light-starship": "light_starship.png",
        // "light-vehicle": "light_vehicle.png",
        // "light-weapon": "light_weapon.png",
        // "location-death-star": "location_death_star.png",
    };
    const byUrl = new Map();
    const backs = new Set();
    const states = new WeakMap();
    let pending = false;

    function absolute(url) {
        if (!url) return "";
        try { return new URL(url, document.baseURI).href; }
        catch (_) { return ""; }
    }

    function normalize(id) {
        return String(id || "").replace(/[*^]/g, "");
    }

    function isBack(id) {
        const clean = normalize(id);
        return clean.endsWith("_BACK") || clean === "-1_1" || clean === "-1_2";
    }

    function getLayout(id) {
        if (isBack(id)) return null;
        const base = normalize(id).replace(/ai$/, "");
        return window.FOIL_LAYOUT_BY_ID[base] || null;
    }

    function buildIndex() {
        Object.entries(fixedImages).forEach(function ([id, url]) {
            const key = absolute(url);
            if (!key) return;
            if (isBack(id)) {
                backs.add(key);
                return;
            }
            const layout = getLayout(id);
            if (!layout) return;
            if (byUrl.has(key) && byUrl.get(key) !== layout) {
                byUrl.set(key, null);
            } else if (!byUrl.has(key)) {
                byUrl.set(key, layout);
            }
        });
    }

    function refresh() {
        pending = false;
        document.querySelectorAll("div.foilOverlay").forEach(function (overlay) {
            const parent = overlay.parentElement;
            const image = parent && parent.querySelector(
                ":scope > img, :scope > .fullcard > img"
            );
            if (!image) return;
            const url = absolute(image.getAttribute("src"));
            const back = backs.has(url);
            const layout = back ? null : byUrl.get(url);
            const file = layout && files[layout];
            const signature = url + "|" + back + "|" + (file || "");
            if (states.get(overlay) === signature) return;
            states.set(overlay, signature);
            overlay.toggleAttribute("data-foil-back", back);
            if (layout) overlay.dataset.foilLayout = layout;
            else delete overlay.dataset.foilLayout;
            if (file) {
                overlay.style.setProperty("--foil-mask",
                    'url("' + absolute(MASK_BASE + file) + '")');
            } else {
                overlay.style.removeProperty("--foil-mask");
            }
        });
    }

    function schedule() {
        if (pending) return;
        pending = true;
        queueMicrotask(refresh);
    }

    function start() {
        if (!window.FOIL_LAYOUT_BY_ID || typeof fixedImages === "undefined") {
            console.error("Load CardImages.js and foilLayouts.js before foilMasks.js.");
            return;
        }
        buildIndex();
        refresh();
        new MutationObserver(schedule).observe(document.body, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: ["src"]
        });
    }

    window.FoilMasks = { getLayout: getLayout, refresh: refresh };
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start, { once: true });
    } else start();
})();
