/**
 * Math Utility for Pose Angle Calculation
 */
const PoseMath = {
    /**
     * Calculates the angle between three points
     * @param {Object} A First point {x, y}
     * @param {Object} B Middle point (vertex) {x, y}
     * @param {Object} C End point {x, y}
     * @returns {number} Angle in degrees
     */
    calculateAngle: (A, B, C) => {
        if (!A || !B || !C) return 0;

        const radians = Math.atan2(C.y - B.y, C.x - B.x) -
            Math.atan2(A.y - B.y, A.x - B.x);

        let angle = Math.abs((radians * 180.0) / Math.PI);

        if (angle > 180.0) {
            angle = 360 - angle;
        }

        return Math.round(angle);
    },

    /**
     * Maps a value from one range to another
     */
    mapRange: (val, inMin, inMax, outMin, outMax) => {
        return (val - inMin) * (outMax - outMin) / (inMax - inMin) + outMin;
    },

    /**
     * Smooths a value (simple moving average logic can be added here)
     */
    lerp: (start, end, amt) => {
        return (1 - amt) * start + amt * end;
    }
};
