var PackOpener = {
    lastCards: null,

    backs: {
        LIGHT: "https://res.starwarsccg.org/gemp/lightcardback.png",
        DARK: "https://res.starwarsccg.org/gemp/darkcardback.png"
    },

    backUrl: function (c) {
        var s = (c.side || "").toUpperCase();
        if (s.indexOf("LIGHT") >= 0) return this.backs.LIGHT;
        if (s.indexOf("DARK") >= 0) return this.backs.DARK;
        return null;
    },

    decorate: function (b) {
        b.classList.add("ui-state-default", "ui-corner-all");
        b.addEventListener("pointerenter", function (e) {
            if (e.pointerType === "mouse") b.classList.add("ui-state-hover");
        });
        b.addEventListener("pointerleave", function () { b.classList.remove("ui-state-hover"); });
        return b;
    },

    parse: function (xml) {
        var cards = [];
        var nodes = xml.documentElement.getElementsByTagName("card");
        for (var i = 0; i < nodes.length; i++) {
            var n = nodes[i];
            var count = parseInt(n.getAttribute("count")) || 1;
            for (var k = 0; k < count; k++) {
                cards.push({
                    blueprintId: n.getAttribute("blueprintId"),
                    side: n.getAttribute("side"),
                    horizontal: n.getAttribute("horizontal"),
                    testingText: n.getAttribute("testingText"),
                    backSideTestingText: n.getAttribute("backSideTestingText"),
                    rarity: n.getAttribute("rarity")
                });
            }
        }
        return cards;
    },

    cardObj: function (c) {
        return new Card(c.blueprintId, c.testingText, c.backSideTestingText,
            c.horizontal, "pack", "pack", "player");
    },
    imageUrl: function (c) {
        return this.cardObj(c).imageUrl;
    },

    injectStyles: function () {
        if (document.getElementById("packOpenerCss")) return;
        var css =
            "#packOverlay{position:fixed;left:0;top:0;width:100%;height:100%;z-index:99999;" +
            "background:#000000 url('css/dark-hive/images/ui-bg_loop_25_000000_21x21.png') 50% 50% repeat;" +
            "display:flex;flex-direction:column;align-items:center;justify-content:center;" +
            "user-select:none;-webkit-user-select:none;touch-action:manipulation;font-family:sans-serif;color:#fff}" +
            "#packStage{position:relative;width:100%;flex:1;display:flex;align-items:center;justify-content:center;perspective:1200px}" +
            ".poHint{position:absolute;bottom:18px;width:100%;text-align:center;opacity:.7;font-size:15px;pointer-events:none}" +
            ".poBtn{position:absolute;top:12px;right:12px;padding:8px 14px;font-size:14px;cursor:pointer;z-index:2}" +
            ".poPack{position:relative;width:min(55vw,260px);aspect-ratio:2/3;border-radius:8px;cursor:pointer;" +
            "background:linear-gradient(135deg,#c9a227,#fff2a8 40%,#8a6d10 70%,#e6c84a);" +
            "box-shadow:0 0 40px rgba(255,220,100,.35);display:flex;align-items:center;justify-content:center;" +
            "color:#2a1e00;font-weight:bold;font-size:20px;text-align:center;animation:poFloat 2.2s ease-in-out infinite}" +
            ".poPack .poTop{position:absolute;left:0;top:0;width:100%;height:14%;background:inherit;" +
            "border-radius:8px 8px 0 0;border-bottom:2px dashed rgba(0,0,0,.4);transition:transform .45s ease-in,opacity .45s}" +
            ".poPack.torn{animation:none;transition:transform .35s .3s,opacity .35s .3s;transform:scale(1.25);opacity:0}" +
            ".poPack.torn .poTop{transform:translate(60px,-120px) rotate(35deg);opacity:0}" +
            "@keyframes poFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}" +
            ".poCard{position:absolute;width:min(64vw,310px,55vh);aspect-ratio:5/7;cursor:pointer;" +
            "transform-style:preserve-3d;transition:transform .5s,opacity .4s}" +
            ".poCard.gone{transform:translateX(-140vw) rotate(-18deg);opacity:0}" +
            ".poRot,.poInner{position:absolute;left:0;top:0;width:100%;height:100%;transform-style:preserve-3d}" +
            ".poRot{transition:transform .5s ease .45s}" +
            ".poRot.rotated{transform:rotate(-90deg)}" +
            ".poInner{transition:transform .5s}" +
            ".poInner.flipped{transform:rotateY(180deg)}" +
            ".poFace img.poLand{position:absolute;left:50%;top:50%;width:140%;height:71.43%;max-width:none;" +
            "transform:translate(-50%,-50%) rotate(90deg)}" +
            ".poFace,.poBack{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:10px;overflow:hidden}" +
            ".poBack{background:repeating-linear-gradient(45deg,#1b2b55,#1b2b55 12px,#24386e 12px,#24386e 24px);" +
            "border:3px solid #c9a227;box-shadow:0 8px 30px rgba(0,0,0,.7)}" +
            ".poFace{transform:rotateY(180deg);background:#111;box-shadow:0 8px 30px rgba(0,0,0,.7)}" +
            ".poFace img{width:100%;height:100%;object-fit:contain;display:block}" +
            "#poGrid{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-content:center;" +
            "overflow:auto;padding:50px 10px 10px;width:100%;box-sizing:border-box;flex:1}" +
            "#poGrid .poThumb{position:relative !important;left:auto !important;top:auto !important;float:none !important;" +
            "width:calc(33% - 8px) !important;max-width:150px;height:auto !important}" +
            "#poGrid .poThumb.horiz{width:calc(48% - 8px) !important;max-width:210px}" +
            "#poGrid .poThumb img{width:100%;height:auto;display:block;border-radius:5px}" +
            ".poThumb .actionArea{position:absolute;left:0;top:0;width:100%;height:100%;cursor:pointer}" +
            ".poPack.poPackImg{background:none;box-shadow:none;aspect-ratio:auto;width:auto;display:inline-block;" +
            "filter:drop-shadow(0 0 30px rgba(255,220,100,.4))}" +
            ".poPackImg img{display:block;height:min(68vh,520px);width:auto;max-width:86vw}" +
            ".poPackImg .poBodyImg{clip-path:inset(10% 0 0 0)}" +
            ".poPackImg .poTopImg{position:absolute;left:0;top:0;clip-path:inset(0 0 90% 0);" +
            "transition:transform .45s ease-in,opacity .45s}" +
            ".poPackImg.torn .poTopImg{transform:translate(60px,-120px) rotate(35deg);opacity:0}" +
            "#packStage{min-height:0;overflow:hidden}" +
            "#poGrid{min-height:0;width:100%;box-sizing:border-box;align-content:flex-start;padding-bottom:90px}" +
            "#poHeader{flex:0 0 auto;width:100%;text-align:center;padding:14px 10px 0;font-size:18px;box-sizing:border-box}" +
            "#poGrid{padding-top:8px}" +
            ".poSortBtn{margin:8px 4px 0;padding:5px 12px;cursor:pointer;font-size:13px}" +
            ".poCount{position:absolute;right:4px;top:4px;z-index:2;background:#c9a227;color:#000;font-weight:bold;" +
            "border-radius:12px;padding:1px 8px;font-size:14px;pointer-events:none}" +
            ".poCard{perspective:900px;touch-action:none}" +
            ".poTilt{position:absolute;left:0;top:0;width:100%;height:100%;transform-style:preserve-3d}" +
            ".poGlare{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;" +
            "opacity:0;transition:opacity .25s;border-radius:10px}" +
            ".poDone{position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:5;box-shadow:0 0 20px #000}" +
            ".poDone{padding:12px 36px;margin:12px;font-size:18px;cursor:pointer}";
        var s = document.createElement("style");
        s.id = "packOpenerCss";
        s.appendChild(document.createTextNode(css));
        document.head.appendChild(s);
    },

    show: function (xml, onClose, packId, opts) {
        var self = this;
        if (document.getElementById("packOverlay")) return;
        var cards = (opts && opts.cards) ? opts.cards : this.parse(xml);
        var queue = this.sortByRarity(cards);
        this.lastCards = cards;
        console.table(cards);

        if (cards.length === 0) { onClose(); return; }
        this.injectStyles();

        var overlay = document.createElement("div");
        overlay.id = "packOverlay";
        var stage = document.createElement("div");
        stage.id = "packStage";
        overlay.appendChild(stage);
        document.body.appendChild(overlay);
        var pv = document.getElementById("previewImage");
        var pvOldStyle = pv ? pv.style.cssText : "";
        if (pv) {
            pv.style.position = "fixed";
            pv.style.left = "0px";
            pv.style.top = "0px";
            pv.style.zIndex = "100001";
        }

        ["click", "mousedown", "mouseup", "contextmenu"]
            .forEach(function (ev) {
                overlay.addEventListener(ev, function (e) { e.stopPropagation(); });
            });

        var closed = false;
        function close() {
            if (closed) return;
            closed = true;
            document.removeEventListener("keydown", onKey, true);
            document.body.removeChild(overlay);
            if (pv) pv.style.cssText = pvOldStyle;
            onClose();
        }
        function onKey(e) { if (e.key === "Escape") { e.stopPropagation(); close(); } }
        document.addEventListener("keydown", onKey, true);

        function button(text, cls, fn) {
            var b = document.createElement("button");
            b.className = cls;
            b.textContent = text;
            b.addEventListener("click", fn);
            return self.decorate(b);
        }
        function hint(text) {
            var h = document.createElement("div");
            h.className = "poHint";
            h.textContent = text;
            return h;
        }

        var index = 0;
        var flipTimer = null;
        var FLIP_DELAY = 600;
         /* adjust FLIP_DELAY for a faster or slower auto flip time on card reveal */
        var current = null;

        function showSummary() {
            clearTimeout(flipTimer);
            stage.innerHTML = "";
            stage.style.flexDirection = "column";

            var merged = [];
            var seen = {};
            cards.forEach(function (c) {
                var k = c.blueprintId;
                if (seen[k] === undefined) {
                    seen[k] = merged.length;
                    merged.push({ card: c, count: 1 });
                } else {
                    merged[seen[k]].count++;
                }
            });

            var packsOpened = (opts && opts.packsOpened) ? opts.packsOpened : 1;

            var header = document.createElement("div");
            header.id = "poHeader";
            var title = document.createElement("div");
            title.textContent = packsOpened + (packsOpened === 1 ? " pack" : " packs") +
                " opened \u00b7 " + cards.length + " cards (" + merged.length + " unique)";
            header.appendChild(title);

            var grid = document.createElement("div");
            grid.id = "poGrid";

            function sideRank(c) {
                var s = (c.side || "").toUpperCase();
                return s.indexOf("LIGHT") >= 0 ? 0 : (s.indexOf("DARK") >= 0 ? 1 : 2);
            }

            function renderGrid(mode) {
                grid.innerHTML = "";
                grid.scrollTop = 0;
                var list = merged.map(function (m, i) { return { m: m, i: i }; });
                if (mode === "side") {
                    list.sort(function (a, b) {
                        return (sideRank(a.m.card) - sideRank(b.m.card)) || (a.i - b.i);
                    });
                }
                list.forEach(function (entry) {
                    var m = entry.m;
                    var cardObj = self.cardObj(m.card);
                    var wrap = document.createElement("div");
                    wrap.className = "card poThumb" + (m.card.horizontal === "true" ? " horiz" : "");
                    var img = document.createElement("img");
                    img.loading = "lazy";
                    img.src = cardObj.imageUrl;
                    var area = document.createElement("div");
                    area.className = "actionArea";
                    wrap.appendChild(img);
                    wrap.appendChild(area);
                    if (m.count > 1) {
                        var badge = document.createElement("div");
                        badge.className = "poCount";
                        badge.textContent = "\u00d7" + m.count;
                        wrap.appendChild(badge);
                    }
                    $(wrap).data("card", cardObj);
                    grid.appendChild(wrap);
                });
            }

            var orderBtn = document.createElement("button");
            var sideBtn = document.createElement("button");
            self.decorate(orderBtn); self.decorate(sideBtn);
            function setOn(btn, on) {
                btn.classList.toggle("on", on);
                btn.classList.toggle("ui-state-active", on);
            }
            setOn(orderBtn, true);
            setOn(sideBtn, false);
            orderBtn.textContent = "Opened order";
            sideBtn.textContent = "By side";
            orderBtn.addEventListener("click", function () {
                setOn(orderBtn, true);  setOn(sideBtn, false);
                renderGrid("order");
            });
            sideBtn.addEventListener("click", function () {
                setOn(orderBtn, false); setOn(sideBtn, true);
                renderGrid("side");
            });
            header.appendChild(orderBtn);
            header.appendChild(sideBtn);

            renderGrid("order");
            stage.appendChild(header);
            stage.appendChild(grid);
            stage.appendChild(button("Done", "poDone", close));
        }

        function makeCard(c) {
            var horiz = c.horizontal === "true";

            var el = document.createElement("div");
            el.className = "poCard";
            var rot = document.createElement("div");
            rot.className = "poRot";
            var inner = document.createElement("div");
            inner.className = "poInner";

            var back = document.createElement("div");
            back.className = "poBack";
            var backUrl = self.backUrl(c);
            if (backUrl) {
                var probe = new Image();
                probe.onload = function () {
                    back.style.backgroundImage = "url('" + backUrl + "')";
                    back.style.backgroundSize = "100% 100%";
                    back.style.backgroundPosition = "center";
                    back.style.backgroundRepeat = "no-repeat";
                    back.style.border = "none";
                };
                probe.src = backUrl;
            }

            var face = document.createElement("div");
            face.className = "poFace";
            var img = document.createElement("img");
            img.src = self.imageUrl(c);
            img.alt = c.blueprintId;
            if (horiz) img.className = "poLand";
            face.appendChild(img);
            var glare = document.createElement("div");
            glare.className = "poGlare";
            face.appendChild(glare);
            inner.appendChild(back);
            inner.appendChild(face);
            var tilt = document.createElement("div");
            tilt.className = "poTilt";
            rot.appendChild(inner);
            tilt.appendChild(rot);
            el.appendChild(tilt);
            return el;
        }

        function nextCard() {
            if (index >= queue.length) { showSummary(); return; }
            var c = queue[index];
            var horiz = c.horizontal === "true";
            var el = makeCard(c);
            stage.appendChild(el);
            var flipped = false;

            function flip() {
                if (flipped) return;
                flipped = true;
                el.querySelector(".poInner").classList.add("flipped");
                if (horiz) el.querySelector(".poRot").classList.add("rotated");
            }

            flipTimer = setTimeout(flip, FLIP_DELAY);
            self.attachTilt(el, horiz, function () { return flipped; });

            el.addEventListener("click", function () {
                if (el._moved) { el._moved = false; return; }
                if (!flipped) {
                    clearTimeout(flipTimer);
                    flip();
                    return;
                }
                if (el._tiltReset) el._tiltReset();
                el.classList.add("gone");
                index++;
                setTimeout(function () {
                    if (el.parentNode) el.parentNode.removeChild(el);
                }, 450);
                nextCard();
            });
            counter.textContent = (index + 1) + " / " + queue.length
        }

        var counter = hint("");
        counter.style.bottom = "auto";
        counter.style.top = "16px";

        function startCards() {
            stage.innerHTML = "";
            stage.appendChild(counter);
            stage.appendChild(hint("Tap for next card \u00b7 hover or drag to tilt"));
            stage.appendChild(button("Skip", "poBtn", showSummary));
            nextCard();
        }

        var pack = document.createElement("div");
        var packUrl = (typeof packBlueprints !== "undefined" && packId) ? packBlueprints[packId] : null;
        console.log("pack:", packId, packUrl);

        function useFallbackPack() {
            pack.className = "poPack";
            pack.innerHTML = "<div class='poTop'></div>TAP TO<br>TEAR OPEN";
        }

        if (packUrl) {
            pack.className = "poPack poPackImg";
            var bodyImg = new Image();
            bodyImg.className = "poBodyImg";
            bodyImg.onerror = useFallbackPack;
            bodyImg.src = packUrl;
            var topImg = new Image();
            topImg.className = "poTopImg";
            topImg.src = packUrl;
            pack.appendChild(bodyImg);
            pack.appendChild(topImg);
        } else {
            useFallbackPack();
        }
        pack.addEventListener("click", function () {
            if (pack.classList.contains("torn")) return;
            pack.classList.add("torn");
            setTimeout(startCards, 650);
        });
        
        if (opts && opts.summaryOnly) {
            showSummary();
        } else {
            stage.appendChild(pack);
            stage.appendChild(hint("Tap the pack to open it"));
            stage.appendChild(button("Skip", "poBtn", showSummary));
        }
    },

    attachTilt: function (el, horiz, isActive) {
        var tilt = el.querySelector(".poTilt");
        var glare = el.querySelector(".poGlare");
        var MAX = 9;
        /** adjust MAX to set tilt aggressiveness */
        var pressed = false;
        var startX = 0, startY = 0;
        el._moved = false;

        function apply(e) {
            var r = el.getBoundingClientRect();
            var w = horiz ? r.height : r.width;
            var h = horiz ? r.width : r.height;
            var nx = (e.clientX - (r.left + r.width / 2)) / (w / 2);
            var ny = (e.clientY - (r.top + r.height / 2)) / (h / 2);
            nx = Math.max(-1, Math.min(1, nx));
            ny = Math.max(-1, Math.min(1, ny));

            tilt.style.transition = "transform .08s linear";
            tilt.style.transform = "rotateX(" + (ny * MAX) + "deg) rotateY(" + (-nx * MAX) + "deg)";
            /* switch the signs of X and Y above to push/pull tilt effect - -ny = push*/

            var u = horiz ? (1 - ny) / 2 : (nx + 1) / 2;
            var v = horiz ? (nx + 1) / 2 : (ny + 1) / 2;
            glare.style.background = "radial-gradient(circle at " + (u * 100) + "% " + (v * 100) +
                "%, rgba(255,255,255,.15), rgba(255,255,255,0) 55%)";
                /* adjust glare brightness (default .38) and spotlight size (defaulr 55%) above */
                /* and/or can also adjust glare opacity below */
            glare.style.opacity = .8;
        }

        function reset() {
            tilt.style.transition = "transform .4s ease-out";
            tilt.style.transform = "";
            glare.style.opacity = 0;
        }
        el._tiltReset = reset;

        el.addEventListener("pointerdown", function (e) {
            if (!isActive()) return;
            pressed = true;
            el._moved = false;
            startX = e.clientX;
            startY = e.clientY;
            if (e.pointerType !== "mouse" && el.setPointerCapture) el.setPointerCapture(e.pointerId);
        });

        el.addEventListener("pointermove", function (e) {
            if (!isActive()) return;
            if (pressed && Math.abs(e.clientX - startX) + Math.abs(e.clientY - startY) > 8) {
                el._moved = true;
            }
            if (e.pointerType === "mouse" || pressed) apply(e);
        });

        function release(e) {
            pressed = false;
            if (e.pointerType !== "mouse") reset();
        }
        el.addEventListener("pointerup", release);
        el.addEventListener("pointercancel", release);
        el.addEventListener("pointerleave", function (e) {
            if (e.pointerType === "mouse") reset();
        });
    },

    choose: function (opts) {
        var self = this;
        if (document.getElementById("poPicker")) return;

        if (!document.getElementById("poPickCss")) {
            var s = document.createElement("style");
            s.id = "poPickCss";
            s.appendChild(document.createTextNode(
                "#poPicker{position:fixed;left:0;top:0;width:100%;height:100%;z-index:99998;" +
                "background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;font-family:sans-serif}" +
                ".poBox{background:#000000 url('css/dark-hive/images/ui-bg_loop_25_000000_21x21.png') 50% 50% repeat;" + 
                "border:2px solid #c9a227;border-radius:12px;padding:18px 22px;" +
                "color:#fff;text-align:center;min-width:270px;max-width:90vw}" +
                ".poBox img{height:150px;display:block;margin:0 auto 8px}" +
                ".poRow{margin:12px 0;display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap}" +
                ".poQty{width:70px;font-size:18px;text-align:center}" +
                ".poBtn2{padding:9px 16px;font-size:15px;cursor:pointer}" +
                "#poStatus{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:99999;" +
                "background:#000;color:#fff;border:2px solid #c9a227;border-radius:10px;padding:18px 28px;font-size:18px}"
            ));
            document.head.appendChild(s);
        }

        var owned = Math.max(1, parseInt(opts.owned) || 1);
        var isBox = /\bbox\b/i.test(opts.packId || "");

        function mk(tag, cls, text) {
            var e = document.createElement(tag);
            if (cls) e.className = cls;
            if (text) e.textContent = text;
            return e;
        }

        var picker = mk("div");
        picker.id = "poPicker";
        var box = mk("div", "poBox");
        picker.appendChild(box);

        var url = (typeof packBlueprints !== "undefined") ? packBlueprints[opts.packId] : null;
        if (url) { var im = new Image(); im.src = url; box.appendChild(im); }
        box.appendChild(mk("div", "", opts.packId));
        box.appendChild(mk("div", "", "You own " + owned));

        var row1 = mk("div", "poRow");
        var ripBtn = mk("button", "poBtn2", isBox ? "Rip one box" : "Rip one pack");
        self.decorate(ripBtn);
        row1.appendChild(ripBtn);
        box.appendChild(row1);

        var row2 = mk("div", "poRow");
        var qty = mk("input", "poQty");
        qty.type = "number";
        qty.min = 1;
        qty.max = owned;
        qty.value = Math.min(owned, 5);
        var maxBtn = mk("button", "poBtn2 alt", "Max");
        self.decorate(maxBtn);
        var batchBtn = mk("button", "poBtn2", isBox ? "Open Multiple Boxes" : "Open to summary");
        self.decorate(batchBtn);
        row2.appendChild(qty);
        row2.appendChild(maxBtn);
        row2.appendChild(batchBtn);
        box.appendChild(row2);

        var cancel = mk("button", "poBtn2 alt", "Cancel");
        self.decorate(cancel);
        box.appendChild(cancel);

        ["click", "mousedown", "mouseup", "contextmenu"].forEach(function (ev) {
            picker.addEventListener(ev, function (e) { e.stopPropagation(); });
        });

        function close() {
            document.removeEventListener("keydown", onKey, true);
            if (picker.parentNode) picker.parentNode.removeChild(picker);
        }
        function onKey(e) { if (e.key === "Escape") { e.stopPropagation(); close(); } }
        document.addEventListener("keydown", onKey, true);

        cancel.addEventListener("click", close);
        maxBtn.addEventListener("click", function () { qty.value = owned; });

        ripBtn.addEventListener("click", function () {
            close();
            opts.openOne(function (xml) {
                opts.refresh();
                self.show(xml, function () { }, opts.packId);
                if (isBox) {
                    var s = self.flashStatus(self.describeTally(self.tallyPacks(xml, {})));
                    self.hideStatus(s);
                }
            }, function () {
                alert("You have no pack of this type in your collection.");
                opts.refresh();
            });
        });

        batchBtn.addEventListener("click", function () {
            var n = Math.max(1, Math.min(owned, parseInt(qty.value) || 1));
            close();
            if (isBox) self.runBoxBatch(opts, n); else self.runBatch(opts, n);
        });

        document.body.appendChild(picker);
    },

    runBatch: function (opts, total) {
        var self = this;
        var all = [];
        var done = 0;
        var status = document.createElement("div");
        status.id = "poStatus";
        document.body.appendChild(status);

        function finish() {
            if (status.parentNode) status.parentNode.removeChild(status);
            opts.refresh();
            if (all.length) {
                self.show(null, function () {}, opts.packId, {cards: all, summaryOnly: true, packsOpened: done});
            } else {
                alert("No packs could be opened.");
            }
        }

        function step() {
            if (done >= total) { finish(); return; }
            status.textContent = "Opening pack " + (done + 1) + " of " + total + "...";
            opts.openOne(function (xml) {
                all = all.concat(self.parse(xml));
                done++;
                step();
            }, finish);
        }
        step();
    },
    
    runBoxBatch: function (opts, total) {
        var self = this;
        var done = 0;
        var tally = {};
        var status = self.flashStatus("Opening box 1 of " + total + "...");

        function finish() {
            opts.refresh();
            self.flashStatus(self.describeTally(tally), status);
            self.hideStatus(status);
        }

        function step() {
            if (done >= total) { finish(); return; }
            self.flashStatus("Opening box " + (done + 1) + " of " + total + "...", status);
            opts.openOne(function (xml) {
                try {
                    if (xml && xml.documentElement) self.tallyPacks(xml, tally);
                } catch (e) {
                    console.error("tallyPacks failed", e, xml);
                }
                done++;
                step();
            }, finish);
        }
        step();
    },

    tallyPacks: function (xml, tally) {
        var nodes = xml.documentElement.getElementsByTagName("pack");
        for (var i = 0; i < nodes.length; i++) {
            var id = nodes[i].getAttribute("blueprintId");
            tally[id] = (tally[id] || 0) + (parseInt(nodes[i].getAttribute("count")) || 1);
        }
        return tally;
    },

    describeTally: function (tally) {
        var parts = [];
        for (var id in tally) {
            var n = tally[id];
            var name = (n > 1 && !/s$/i.test(id)) ? id + "s" : id;
            parts.push(n + " " + name);
        }
        return parts.length ? parts.join(", ") + " added to collection"
            : "Nothing was added to collection";
    },

    flashStatus: function (text, existing) {
        var status = existing || document.createElement("div");
        status.id = "poStatus";
        status.textContent = text;
        if (!status.parentNode) document.body.appendChild(status);
        return status;
    },

    hideStatus: function (status, delay) {
        setTimeout(function () {
            if (status.parentNode) status.parentNode.removeChild(status);
        }, delay || 1500);
    },

    rarityRank: {
        V: 0, C3: 2, C2: 3, C: 4, C1: 5, U2: 6, U: 7, U1: 8, F: 1,
        R2: 9, R: 10, R1: 11, PV: 12, PM: 13, XR: 14, UR: 15
    },
        /* rarity levels matched to Rarity.java...except Fixed moved from 8 to 1*/

    sortByRarity: function (cards) {
        var self = this;
        if (!cards.some(function (c) { return c.rarity; })) return cards.slice();
        return cards.map(function (c, i) { return { c: c, i: i }; })
            .sort(function (a, b) {
                var ra = self.rarityRank[a.c.rarity];
                var rb = self.rarityRank[b.c.rarity];
                if (ra === undefined) ra = -1;
                if (rb === undefined) rb = -1;
                return (ra - rb) || (a.i - b.i);
            })
            .map(function (x) { return x.c; });
    },
};