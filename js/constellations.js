(function(){
    // Constellation canvas animation
    const canvas = document.getElementById('constellation-canvas');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');

    let width, height, DPR;
    const STARS = 70; // number of star nodes
    const MAX_CONN = 3; // max connections per star
    const DIST = 140; // max distance to draw a line
    const stars = [];

    // planets (orbiting bodies)
    const planets = [];
    // slow drifting background stars (left -> right)
    const DRIFT_COUNT = 18;
    const driftStars = [];

    function resize(){
        DPR = window.devicePixelRatio || 1;
        width = Math.min(document.querySelector('.container').clientWidth * 0.45, 520);
        height = 320;
        canvas.width = Math.floor(width * DPR);
        canvas.height = Math.floor(height * DPR);
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
        ctx.setTransform(DPR,0,0,DPR,0,0);
    }

    function rand(min, max){ return Math.random() * (max - min) + min; }

    // convert hex color to rgba string with given alpha
    function hexToRgba(hex, alpha){
        if(!hex) return `rgba(255,255,255,${alpha})`;
        const h = hex.replace('#','');
        const bigint = parseInt(h.length === 3 ? h.split('').map(c=>c+c).join('') : h, 16);
        const r = (bigint >> 16) & 255;
        const g = (bigint >> 8) & 255;
        const b = bigint & 255;
        return `rgba(${r},${g},${b},${alpha})`;
    }

    function createStars(){
        stars.length = 0;
        for(let i=0;i<STARS;i++){
            stars.push({
                x: rand(20, width-20),
                y: rand(20, height-20),
                r: rand(0.6, 2.2),
                alpha: rand(0.3, 0.95),
                twinkleSpeed: rand(0.002, 0.01),
                dx: rand(-0.15, 0.15),
                dy: rand(-0.12, 0.12)
            });
        }
        // no satellites; only stars and planets

        // create slow drifting background stars
        driftStars.length = 0;
        for(let i=0;i<DRIFT_COUNT;i++){
            driftStars.push({
                x: rand(0, width),
                y: rand(6, height-6),
                r: rand(0.7, 1.6),
                alpha: rand(0.08, 0.35),
                vx: rand(0.06, 0.18) // slower rightward speed
            });
        }

        // create planets (simple orbiters)
        planets.length = 0;
    // place the orbital center near the visual center of the canvas
    const cx = width * 0.5;
    const cy = height * 0.5;
    // slightly smaller orbits to keep planets closer to center
    const innerOrbit = Math.max(28, Math.floor(width * 0.10));
    const outerOrbit = Math.max(54, Math.floor(width * 0.16));

        // inner: lighter pink planet
        planets.push({
            cx, cy,
            orbit: innerOrbit,
            angle: rand(0, Math.PI*2),
            speed: 0.008 + Math.random()*0.01,
            size: 10,
            color: '#FFD6EB', // lighter pink
            ring: false
        });
        // outer: white planet with subtle ring (larger orbit)
        planets.push({
            cx, cy,
            orbit: outerOrbit,
            angle: rand(0, Math.PI*2),
            speed: -0.004 - Math.random()*0.006,
            size: 18,
            color: '#FFFFFF', // white
            ring: true
        });
    }

    let animId = null;
    function step(){
        ctx.clearRect(0,0,width,height);

        // draw slow drifting background stars first (behind everything)
        for(const d of driftStars){
            d.x += d.vx;
            // slight vertical bob for a natural look
            d.y += Math.sin((Date.now()+d.x)*0.0008) * 0.15;
            if(d.x > width + 8) d.x = -8;

            ctx.fillStyle = `rgba(255,255,255,${d.alpha})`;
            ctx.beginPath();
            ctx.arc(d.x, d.y, d.r, 0, Math.PI*2);
            ctx.fill();
        }

        // subtle gradient background overlay behind the canvas area (transparent)
        // draw stars
        for(let i=0;i<stars.length;i++){
            const s = stars[i];

            // move
            s.x += s.dx;
            s.y += s.dy;
            if(s.x < 0 || s.x > width) s.dx *= -1;
            if(s.y < 0 || s.y > height) s.dy *= -1;

            // twinkle
            s.alpha += Math.sin(Date.now() * s.twinkleSpeed) * 0.003;
            s.alpha = Math.max(0.12, Math.min(1, s.alpha));

            // draw glow
            const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r*6);
            grad.addColorStop(0, `rgba(255,255,255,${0.9 * s.alpha})`);
            grad.addColorStop(0.15, `rgba(255,255,255,${0.45 * s.alpha})`);
            grad.addColorStop(1, `rgba(166,106,201,0)`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r*6, 0, Math.PI*2);
            ctx.fill();

            // core
            ctx.fillStyle = `rgba(255,255,255,${s.alpha})`;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI*2);
            ctx.fill();
        }

        // draw connective lines between nearby stars
        for(let i=0;i<stars.length;i++){
            let connections = 0;
            for(let j=i+1;j<stars.length && connections < MAX_CONN;j++){
                const a = stars[i], b = stars[j];
                const dx = a.x - b.x;
                const dy = a.y - b.y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                if(dist < DIST){
                    const alpha = (1 - dist / DIST) * 0.25; // fade with distance
                    ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
                    ctx.lineWidth = 0.9;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.stroke();
                    connections++;
                }
            }
        }

        // draw planets (orbiters)
        for(const p of planets){
            p.angle += p.speed;
            const x = p.cx + Math.cos(p.angle) * p.orbit;
            const y = p.cy + Math.sin(p.angle) * p.orbit * 0.7; // slight ellipse

            // faint orbit path
            ctx.beginPath();
            ctx.strokeStyle = 'rgba(255,255,255,0.04)';
            ctx.lineWidth = 1;
            ctx.ellipse(p.cx, p.cy, p.orbit, p.orbit*0.7, 0, 0, Math.PI*2);
            ctx.stroke();

            // glow
            const g = ctx.createRadialGradient(x, y, 0, x, y, p.size*6);
            g.addColorStop(0, hexToRgba(p.color, 0.9));
            g.addColorStop(0.3, hexToRgba(p.color, 0.35));
            g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(x, y, p.size*6, 0, Math.PI*2);
            ctx.fill();

            // planet core
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(x, y, p.size, 0, Math.PI*2);
            ctx.fill();

            // ring if present
            if(p.ring){
                ctx.beginPath();
                ctx.strokeStyle = 'rgba(255,255,255,0.12)';
                ctx.lineWidth = 1.6;
                ctx.ellipse(x, y, p.size*2.4, p.size*0.9, p.angle*0.5, 0, Math.PI*2);
                ctx.stroke();
            }
        }

        // satellites removed — only stars and planets are drawn

        animId = requestAnimationFrame(step);
    }

    // responsive + re-seed on resize
    function onResize(){
        resize();
        createStars();
    }

    window.addEventListener('resize', debounce(onResize, 120));

    // tiny debounce
    function debounce(fn, wait){
        let t;
        return function(){
            clearTimeout(t);
            t = setTimeout(()=>fn.apply(this, arguments), wait);
        }
    }

    // pause/resume when page hidden (saves CPU)
    document.addEventListener('visibilitychange', function(){
        if(document.hidden){
            if(animId) cancelAnimationFrame(animId);
            animId = null;
        } else {
            if(!animId) animId = requestAnimationFrame(step);
        }
    });

    // init
    resize();
    createStars();
    animId = requestAnimationFrame(step);
})();
