(() => {
            const canvas = document.getElementById("ice-trail");
            if (!canvas) return;
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
                window.matchMedia("(pointer: coarse)").matches) return;

            const ctx = canvas.getContext("2d");
            let width = 0, height = 0, particles = [], lastX = null, lastY = null;
            function resizeCanvas() {
                const dpr = Math.min(window.devicePixelRatio || 1, 2);
                width = window.innerWidth; height = window.innerHeight;
                canvas.width = Math.round(width * dpr);
                canvas.height = Math.round(height * dpr);
                canvas.style.width = width + "px";
                canvas.style.height = height + "px";
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            }
            window.addEventListener("resize", resizeCanvas);
            resizeCanvas();

            window.addEventListener("pointermove", event => {
                if (event.pointerType === "touch") return;
                const x = event.clientX, y = event.clientY;
                if (lastX !== null) {
                    const distance = Math.hypot(x - lastX, y - lastY);
                    const count = Math.min(5, Math.ceil(distance / 12));
                    for (let i = 0; i < count; i++) {
                        const mix = (i + 1) / count;
                        particles.push({
                            x: lastX + (x - lastX) * mix + (Math.random() - .5) * 5,
                            y: lastY + (y - lastY) * mix + (Math.random() - .5) * 5,
                            vx: (Math.random() - .5) * .7,
                            vy: (Math.random() - .5) * .7,
                            life: 1, decay: .018 + Math.random() * .018,
                            size: 1.2 + Math.random() * 2.2,
                            hue: document.documentElement.dataset.theme === "vip" ? 38 + Math.random() * 15 : 190 + Math.random() * 55
                        });
                    }
                }
                lastX = x; lastY = y;
            }, { passive: true });

            function animate() {
                ctx.clearRect(0, 0, width, height);
                particles = particles.filter(p => p.life > 0);
                for (const p of particles) {
                    p.x += p.vx; p.y += p.vy; p.vy += .008; p.life -= p.decay;
                    ctx.beginPath();
                    ctx.fillStyle = `hsla(${p.hue}, 100%, 85%, ${p.life * .85})`;
                    ctx.shadowBlur = 10;
                    ctx.shadowColor = `hsla(${p.hue}, 100%, 80%, ${p.life})`;
                    ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
                    ctx.fill();
                    if (p.size > 2.4 && p.life > .45) {
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(255,255,255,${p.life * .7})`;
                        ctx.lineWidth = .7;
                        ctx.moveTo(p.x - 3, p.y); ctx.lineTo(p.x + 3, p.y);
                        ctx.moveTo(p.x, p.y - 3); ctx.lineTo(p.x, p.y + 3);
                        ctx.stroke();
                    }
                }
                ctx.shadowBlur = 0;
                requestAnimationFrame(animate);
            }
            animate();
        })();

(() => {
            const toggle = document.getElementById("theme-toggle");
            const panel = document.getElementById("theme-panel");
            const options = document.querySelectorAll("[data-theme-choice]");
            if (!toggle || !panel) return;

            const themes = ["purple", "ice", "rose", "emerald", "light", "christmas", "black", "ocean", "sunset", "halloween"];

            let vipUnlocked = false;
            try { vipUnlocked = localStorage.getItem("ch-skater-vip") === "1"; } catch (_) {}
            const vipOption = panel.querySelector('[data-theme-choice="vip"]');
            if (vipUnlocked) vipOption.hidden = false;
            function applyTheme(theme) {
                const selected = (themes.includes(theme) || (theme === "vip" && vipUnlocked)) ? theme : "purple";
                document.documentElement.dataset.theme = selected;
                try { localStorage.setItem("ch-skater-theme", selected); } catch (_) {}
                options.forEach(option => {
                    const active = option.dataset.themeChoice === selected;
                    option.classList.toggle("active", active);
                    option.setAttribute("aria-pressed", String(active));
                });
            }

            let savedTheme = "purple";
            try { savedTheme = localStorage.getItem("ch-skater-theme") || "purple"; } catch (_) {}
            applyTheme(savedTheme);
            const profile = document.querySelector('.profile-section .Profile');
            const toast = document.getElementById('vip-toast');
            let clicks = 0, toastTimer;
            function dismissVip() { toast.hidden = true; clearTimeout(toastTimer); }
            document.getElementById('vip-dismiss').addEventListener('click', dismissVip);
            function countVipTap() {
                if (vipUnlocked || ++clicks < 5) return;
                vipUnlocked = true;
                try { localStorage.setItem('ch-skater-vip', '1'); } catch (_) {}
                vipOption.hidden = false;
                applyTheme('vip');
                toast.hidden = false;
                toastTimer = setTimeout(dismissVip, 7000);
            }
            // Count a completed tap once, without counting scrolls or synthetic clicks twice.
            let lastTouch = -Infinity;
            let start = null;
            profile.addEventListener('touchstart', event => {
                start = event.touches.length === 1 ? {x: event.touches[0].clientX, y: event.touches[0].clientY} : null;
            }, {passive: true});
            profile.addEventListener('touchcancel', () => { start = null; });
            profile.addEventListener('touchend', event => {
                const point = event.changedTouches[0];
                const valid = start && point && event.touches.length === 0 && Math.hypot(point.clientX - start.x, point.clientY - start.y) < 15;
                start = null;
                lastTouch = performance.now();
                if (!valid) return;
                if (event.cancelable) event.preventDefault();
                countVipTap();
            }, {passive: false});
            profile.addEventListener('click', event => {
                if (performance.now() - lastTouch < 800 && event.detail !== 0) return;
                countVipTap();
            });

            toggle.addEventListener("click", () => {
                const opening = panel.hidden;
                panel.hidden = !opening;
                toggle.setAttribute("aria-expanded", String(opening));
            });

            options.forEach(option => {
                option.addEventListener("click", () => applyTheme(option.dataset.themeChoice));
            });

            document.addEventListener("click", event => {
                if (!event.target.closest(".theme-settings")) {
                    panel.hidden = true;
                    toggle.setAttribute("aria-expanded", "false");
                }
            });

            document.addEventListener("keydown", event => {
                if (event.key === "Escape") {
                    panel.hidden = true;
                    toggle.setAttribute("aria-expanded", "false");
                }
            });
        })();

// Keep only one FAQ open, including in older browsers.
    document.querySelectorAll('.qa-container .qa-card').forEach(card => {
        card.addEventListener('toggle', () => {
            if (!card.open) return;
            document.querySelectorAll('.qa-container .qa-card[open]').forEach(other => {
                if (other !== card) other.open = false;
            });
        });
    });
