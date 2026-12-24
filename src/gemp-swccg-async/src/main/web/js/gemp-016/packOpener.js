var PackOpener = {
    lastCards: null,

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
                    backSideTestingText: n.getAttribute("backSideTestingText")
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
            "background:radial-gradient(ellipse at center,#14203a 0%,#000 75%);" +
            "display:flex;flex-direction:column;align-items:center;justify-content:center;" +
            "user-select:none;-webkit-user-select:none;touch-action:manipulation;font-family:sans-serif;color:#fff}" +
            "#packStage{position:relative;width:100%;flex:1;display:flex;align-items:center;justify-content:center;perspective:1200px}" +
            ".poHint{position:absolute;bottom:18px;width:100%;text-align:center;opacity:.7;font-size:15px;pointer-events:none}" +
            ".poBtn{position:absolute;top:12px;right:12px;padding:8px 14px;background:#222;color:#fff;" +
            "border:1px solid #666;border-radius:6px;font-size:14px;cursor:pointer;z-index:2}" +
            ".poPack{position:relative;width:min(55vw,260px);aspect-ratio:2/3;border-radius:8px;cursor:pointer;" +
            "background:linear-gradient(135deg,#c9a227,#fff2a8 40%,#8a6d10 70%,#e6c84a);" +
            "box-shadow:0 0 40px rgba(255,220,100,.35);display:flex;align-items:center;justify-content:center;" +
            "color:#2a1e00;font-weight:bold;font-size:20px;text-align:center;animation:poFloat 2.2s ease-in-out infinite}" +
            ".poPack .poTop{position:absolute;left:0;top:0;width:100%;height:14%;background:inherit;" +
            "border-radius:8px 8px 0 0;border-bottom:2px dashed rgba(0,0,0,.4);transition:transform .45s ease-in,opacity .45s}" +
            ".poPack.torn{animation:none;transition:transform .35s .3s,opacity .35s .3s;transform:scale(1.25);opacity:0}" +
            ".poPack.torn .poTop{transform:translate(60px,-120px) rotate(35deg);opacity:0}" +
            "@keyframes poFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}" +
            ".poCard{position:absolute;width:min(70vw,320px);max-height:78vh;aspect-ratio:5/7;cursor:pointer;" +
            "transform-style:preserve-3d;transition:transform .5s,opacity .4s}" +
            ".poCard.horiz{aspect-ratio:7/5;width:min(88vw,460px)}" +
            ".poCard.flipped{transform:rotateY(180deg)}" +
            ".poCard.gone{transform:translateX(-140vw) rotate(-18deg);opacity:0}" +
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
            ".poDone{padding:12px 36px;margin:12px;background:#c9a227;color:#000;border:0;border-radius:8px;" +
            "font-size:18px;font-weight:bold;cursor:pointer}";
        var s = document.createElement("style");
        s.id = "packOpenerCss";
        s.appendChild(document.createTextNode(css));
        document.head.appendChild(s);
    },

    show: function (xml, onClose) {
        var self = this;
        if (document.getElementById("packOverlay")) return;
        var cards = this.parse(xml);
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
            return b;
        }
        function hint(text) {
            var h = document.createElement("div");
            h.className = "poHint";
            h.textContent = text;
            return h;
        }

        var index = 0;
        var FLIP_DELAY = 600;
         /* adjust FLIP_DELAY for a faster or slower auto flip time on card reveal */
        var current = null;

        function showSummary() {
            clearTimeout(flipTimer);
            stage.innerHTML = "";
            var grid = document.createElement("div");
            grid.id = "poGrid";

            cards.forEach(function (c) {
                var cardObj = self.cardObj(c);
                var wrap = document.createElement("div");
                wrap.className = "card poThumb" + (c.horizontal === "true" ? " horiz" : "");
                var img = document.createElement("img");
                img.src = cardObj.imageUrl;
                var area = document.createElement("div");
                area.className = "actionArea";
                wrap.appendChild(img);
                wrap.appendChild(area);
                $(wrap).data("card", cardObj);
                grid.appendChild(wrap);
            });

            stage.style.flexDirection = "column";
            stage.appendChild(grid);
            stage.appendChild(button("Done", "poDone", close));
        }

        function makeCard(c) {
            var el = document.createElement("div");
            el.className = "poCard" + (c.horizontal === "true" ? " horiz" : "");
            var back = document.createElement("div");
            back.className = "poBack";
            var face = document.createElement("div");
            face.className = "poFace";
            var img = document.createElement("img");
            img.src = self.imageUrl(c);
            img.alt = c.blueprintId;
            face.appendChild(img);
            el.appendChild(back);
            el.appendChild(face);
            return el;
        }

        function nextCard() {
            if (index >= cards.length) { showSummary(); return; }
            var el = makeCard(cards[index]);
            stage.appendChild(el);
            var flipped = false;

            function flip() {
                if (flipped) return;
                flipped = true;
                el.classList.add("flipped");
            }

            flipTimer = setTimeout(flip, FLIP_DELAY);

            el.addEventListener("click", function () {
                if (!flipped) {
                    clearTimeout(flipTimer);
                    flip();
                    return;
                }
                el.classList.add("gone");
                index++;
                setTimeout(function () {
                    if (el.parentNode) el.parentNode.removeChild(el);
                }, 450);
                nextCard();
            });
            counter.textContent = (index + 1) + " / " + cards.length;
        }

        var counter = hint("");
        counter.style.bottom = "auto";
        counter.style.top = "16px";

        function startCards() {
            stage.innerHTML = "";
            stage.appendChild(counter);
            stage.appendChild(hint("Tap to flip, tap again for next"));
            stage.appendChild(button("Skip", "poBtn", showSummary));
            nextCard();
        }

        var pack = document.createElement("div");
        pack.className = "poPack";
        pack.innerHTML = "<div class='poTop'></div>TAP TO<br>TEAR OPEN";
        pack.addEventListener("click", function () {
            if (pack.classList.contains("torn")) return;
            pack.classList.add("torn");
            setTimeout(startCards, 650);
        });
        stage.appendChild(pack);
        stage.appendChild(hint("Tap the pack to open it"));
        stage.appendChild(button("Skip", "poBtn", showSummary));
    }
};