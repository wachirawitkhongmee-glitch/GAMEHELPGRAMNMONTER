/**
 * MediaPipe Pose Core with Fallbacks and Error Protection
 */
class PoseEngine {
    constructor(video, outCanvas, statusId, onResults) {
        this.video = video;
        this.outCanvas = outCanvas;
        this.ctx = outCanvas.getContext('2d');
        this.statusEl = document.getElementById(statusId);
        this.onResults = onResults;

        this.isLoaded = false;
        this.camera = null;
        this.pose = null;

        this.init();
    }

    async init() {
        try {
            if (typeof Pose === 'undefined') {
                throw new Error("Library MediaPipe Pose ยังโหลดไม่เสร็จค่ะ");
            }

            this.pose = new Pose({
                locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`
            });

            this.pose.setOptions({
                modelComplexity: 1,
                smoothLandmarks: true,
                minDetectionConfidence: 0.6,
                minTrackingConfidence: 0.6
            });

            this.pose.onResults(this.handleResults.bind(this));
            this.isLoaded = true;
            this.statusEl.textContent = "ระบบพร้อมใช้งาน (กดปุ่มเริ่มได้เลย)";

        } catch (err) {
            console.error("Init Error:", err);
            this.statusEl.textContent = "เชื่อมต่อระบบไม่ได้: " + err.message;
        }
    }

    async startCamera() {
        if (!this.isLoaded) return;

        this.statusEl.textContent = "กำลังขออนุญาตเปิดกล้อง...";

        try {
            // Check Secure Context
            if (!window.isSecureContext && window.location.hostname !== 'localhost') {
                throw new Error("ต้องใช้งานผ่าน HTTPS เท่านั้นนะคะ");
            }

            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 640, height: 480, facingMode: 'user' }
            });

            this.video.srcObject = stream;

            return new Promise((resolve) => {
                this.video.onloadedmetadata = () => {
                    this.video.play();
                    this.statusEl.textContent = "กล้องตรวจจับร่างกายแล้ว";
                    this.processLoop();
                    resolve();
                };
            });
        } catch (err) {
            this.handleCameraError(err);
        }
    }

    handleCameraError(err) {
        let msg = "เปิดกล้องไม่ได้: ";
        if (err.name === 'NotAllowedError') msg = "โปรดอนุญาตให้เข้าถึงกล้องนะคะ";
        else if (err.name === 'NotFoundError') msg = "ไม่พบบุปกรณ์กล้องค่ะ";

        this.statusEl.textContent = msg;
        this.statusEl.classList.add('error');
        console.error("Camera Error:", err);
    }

    async processLoop() {
        if (!this.video.srcObject) return;

        try {
            await this.pose.send({ image: this.video });
        } catch (e) {
            console.warn("Frame skip:", e);
        }

        requestAnimationFrame(() => this.processLoop());
    }

    handleResults(results) {
        // Clear and draw video
        this.ctx.save();
        this.ctx.clearRect(0, 0, this.outCanvas.width, this.outCanvas.height);

        // Horizontal Mirror
        this.ctx.translate(this.outCanvas.width, 0);
        this.ctx.scale(-1, 1);
        this.ctx.drawImage(results.image, 0, 0, this.outCanvas.width, this.outCanvas.height);

        if (results.poseLandmarks) {
            // Draw skeleton landmarks for user feedback
            drawConnectors(this.ctx, results.poseLandmarks, POSE_CONNECTIONS, { color: '#ffffff', lineWidth: 4 });
            drawLandmarks(this.ctx, results.poseLandmarks, { color: '#22c55e', lineWidth: 2, radius: 4 });

            if (this.onResults) this.onResults(results.poseLandmarks);
        } else {
            // Inform listener that no person is detected
            if (this.onResults) this.onResults(null);
        }

        this.ctx.restore();
    }

    stop() {
        if (this.video.srcObject) {
            this.video.srcObject.getTracks().forEach(track => track.stop());
            this.video.srcObject = null;
        }
        this.statusEl.textContent = "หยุดการทำงาน (พักผ่อนนะคะ)";
    }
}
