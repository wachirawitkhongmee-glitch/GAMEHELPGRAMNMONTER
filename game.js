/**
 * Instructor Rendering and State Machine
 */
class InstructorEngine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.currentMode = 'IDLE'; // 'IDLE' or 'DEMO'
        this.exerciseType = 'arm-raise';

        this.setupCanvas();
        this.animate();
    }

    setupCanvas() {
        const dpr = window.devicePixelRatio || 1;
        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        this.ctx.scale(dpr, dpr);
    }

    setExercise(type) {
        this.exerciseType = type;
        this.currentMode = 'DEMO';
    }

    animate(time) {
        this.render(time || 0);
        requestAnimationFrame((t) => this.animate(t));
    }

    render(time) {
        const w = this.canvas.width / (window.devicePixelRatio || 1);
        const h = this.canvas.height / (window.devicePixelRatio || 1);
        const ctx = this.ctx;

        ctx.clearRect(0, 0, w, h);

        const centerX = w / 2;
        const centerY = h / 2 + 40;

        // Base stick figure drawing
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';

        // Animations based on time and state
        let armAngle = 1.3; // Default down
        const breathe = Math.sin(time / 800) * 5;

        if (this.currentMode === 'DEMO') {
            const wave = Math.sin(time / 1000);

            switch (this.exerciseType) {
                case 'arm-raise':
                    armAngle = 1.3 + (wave * 2);
                    break;
                case 'arm-spread':
                    // Just visualize width for simple stick figure
                    break;
            }
        }

        // Draw Instructor
        // Head
        ctx.beginPath();
        ctx.arc(0, -70 + breathe, 25, 0, Math.PI * 2);
        ctx.stroke();

        // Trunk
        ctx.beginPath();
        ctx.moveTo(0, -45 + breathe);
        ctx.lineTo(0, 20);
        ctx.stroke();

        // Arms (Left & Right)
        const drawArm = (isLeft) => {
            ctx.save();
            ctx.translate(0, -40 + breathe);
            ctx.rotate(isLeft ? (Math.PI / 2 + armAngle) : (Math.PI / 2 - armAngle));
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(isLeft ? 60 : -60, 0);
            ctx.stroke();
            ctx.restore();
        };

        drawArm(true);
        drawArm(false);

        // Legs
        ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(-20, 80); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(20, 80); ctx.stroke();

        ctx.restore();
    }
}
