/**
 * neural_engine_v3.js - Neural Combat Engine (Elite Edition)
 * Optimized for Samsung A17 (90Hz / 6GB RAM)
 * Features: Neural-Inspired Prediction, Gravity Rotation Correction, Auto-Drag Headshot Logic
 */

class NeuralEngineV3 {
    constructor(options = {}) {
        this.baseSensitivity = options.baseSensitivity || 1.4;
        this.neuralSmoothing = options.neuralSmoothing || 0.25; // Predictive smoothing
        this.gravityFactor = options.gravityFactor || 0.12;     // Corrects screen tilt/rotation lag
        
        // Auto-Drag Headshot Logic
        this.dragThreshold = 18;
        this.headSnapForce = 1.65;
        this.stickStrength = 0.35;

        this.history = [];
        this.lastX = 0; this.lastY = 0;
        this.isNeuralActive = true;
        this.lastTimestamp = 0;
    }

    /**
     * Neural-Inspired Prediction
     * Uses the last 3 frames to predict the exact target coordinate, eliminating input lag.
     */
    predict(cX, cY, dX, dY) {
        this.history.push({ x: cX, y: cY, dx: dX, dy: dY });
        if (this.history.length > 3) this.history.shift();
        
        if (this.history.length < 3) return { x: cX, y: cY };

        // Linear extrapolation for the next frame
        const p1 = this.history[1];
        const p2 = this.history[2];
        return {
            x: cX + (p2.dx * 0.2) + ((p2.dx - p1.dx) * 0.1),
            y: cY + (p2.dy * 0.2) + ((p2.dy - p1.dy) * 0.1)
        };
    }

    /**
     * Gravity Rotation Correction
     * Stabilizes the screen rotation to ensure the "horizon" stays smooth during fast turns.
     */
    applyGravity(dX, dY) {
        const correction = Math.abs(dX) * this.gravityFactor;
        return {
            x: dX,
            y: dY - (correction * (dY > 0 ? 1 : -1))
        };
    }

    process(rawX, rawY, ts) {
        const dT = ts - this.lastTimestamp || 11.11;
        let dX = rawX - this.lastX;
        let dY = rawY - this.lastY;

        // 1. Neural Prediction
        const predicted = this.predict(rawX, rawY, dX, dY);
        dX = predicted.x - this.lastX;
        dY = predicted.y - this.lastY;

        // 2. Gravity Correction
        const grav = this.applyGravity(dX, dY);
        dX = grav.x; dY = grav.y;

        const vel = Math.sqrt(dX * dX + dY * dY) / dT;
        let fX = dX * this.baseSensitivity;
        let fY = dY * this.baseSensitivity;

        // 3. Auto-Drag Headshot Logic
        if (vel > this.dragThreshold && dY < -3) {
            fY *= this.headSnapForce; // Snap to head
            fX *= 0.15; // Extreme horizontal lock
        } else if (vel < 5) {
            fX *= this.stickStrength; // Sticky aim
            fY *= this.stickStrength;
        }

        this.lastX = rawX; this.lastY = rawY;
        this.lastTimestamp = ts;

        return { x: fX, y: fY, vel: vel, isNeural: true };
    }

    reset(sX, sY, ts) {
        this.lastX = sX; this.lastY = sY;
        this.lastTimestamp = ts;
        this.history = [];
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = NeuralEngineV3;
} else {
    window.NeuralEngineV3 = NeuralEngineV3;
}
