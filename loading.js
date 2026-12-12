(() => {
        const loader = document.getElementById('site-loader');
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const fill = document.getElementById('loader-fill');
        const percent = document.getElementById('loader-percent');
        let ready = document.readyState === 'complete', done = false;
        const start = performance.now();
        function finish() {
            if (done) return;
            done = true;
            fill.style.width = '100%'; percent.textContent = '100%';
            loader.classList.add('loader-exit');
            setTimeout(() => { loader.hidden = true; document.documentElement.classList.remove('site-loading'); }, 450);
        }
        window.addEventListener('load', () => { ready = true; }, {once:true});
        setTimeout(finish, 4500);
        loader.hidden = false;
        document.documentElement.classList.add('site-loading');
        function tick(now) {
            if (done) return;
            const elapsed = now - start;
            const progress = Math.min(95, Math.floor(elapsed / 16));
            fill.style.width = progress + '%'; percent.textContent = progress + '%';
            if (ready && elapsed >= 1400) finish();
            else requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    })();
