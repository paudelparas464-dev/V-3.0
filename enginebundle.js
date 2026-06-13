/**
 * enginebundle.js - Neural Combat Engine V3.0 (Elite)
 * Optimized for Samsung A17
 */

(function() {
    class NeuralEngineV3 {
        constructor() {
            this.baseSensitivity = 1.45;
            this.dragThreshold = 18;
            this.headSnapForce = 1.7;
            this.stickStrength = 0.32;
            this.history = [];
            this.lastX = 0; this.lastY = 0;
            this.lastTimestamp = 0;
        }

        predict(cX, cY, dX, dY) {
            this.history.push({ x: cX, y: cY, dx: dX, dy: dY });
            if (this.history.length > 3) this.history.shift();
            if (this.history.length < 3) return { x: cX, y: cY };
            const p2 = this.history[2];
            return { x: cX + (p2.dx * 0.25), y: cY + (p2.dy * 0.25) };
        }

        process(rX, rY, ts) {
            const dT = ts - this.lastTimestamp || 11.11;
            let dX = rX - this.lastX, dY = rY - this.lastY;
            const pred = this.predict(rX, rY, dX, dY);
            dX = pred.x - this.lastX; dY = pred.y - this.lastY;

            const vel = Math.sqrt(dX * dX + dY * dY) / dT;
            let fX = dX * this.baseSensitivity, fY = dY * this.baseSensitivity;

            let isSnapped = false;
            if (vel > this.dragThreshold && dY < -3) { fY *= this.headSnapForce; fX *= 0.1; isSnapped = true; }
            else if (vel < 5) { fX *= this.stickStrength; fY *= this.stickStrength; }

            this.lastX = rX; this.lastY = rY; this.lastTimestamp = ts;
            return { x: fX, y: fY, isSnapped: isSnapped, vel: vel };
        }

        reset(sX, sY, ts) { this.lastX = sX; this.lastY = sY; this.lastTimestamp = ts; this.history = []; }
    }

    class TouchHandler {
        constructor(engine) { this.engine = engine; this.isDrawing = false; }
        init(el) {
            el.addEventListener('touchstart', (e) => {
                const t = e.touches[0];
                this.engine.reset(t.clientX, t.clientY, e.timeStamp);
                this.isDrawing = true;
            }, { passive: false });
            el.addEventListener('touchmove', (e) => {
                if (!this.isDrawing) return;
                const t = e.touches[0];
                const res = this.engine.process(t.clientX, t.clientY, e.timeStamp);
                window.dispatchEvent(new CustomEvent('aimMove', { detail: res }));
            }, { passive: false });
            el.addEventListener('touchend', () => { this.isDrawing = false; });
        }
    }

    const engine = new NeuralEngineV3();
    window.FFTouchHandler = new TouchHandler(engine);
    if (document.body) window.FFTouchHandler.init(document.body);
    else window.addEventListener('DOMContentLoaded', () => window.FFTouchHandler.init(document.body));
})();
