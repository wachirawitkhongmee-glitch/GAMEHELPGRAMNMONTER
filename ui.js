/**
 * UI Manager: Orchestrates DOM updates and events
 */
const UIManager = {
    init: () => {
        UIManager.renderModeButtons();
        UIManager.setupEventListeners();
        UIManager.updateStats();
    },

    renderModeButtons: () => {
        const container = document.getElementById('mode-buttons');
        const userExp = Storage.getExp();
        const userLevel = Progression.getLevel(userExp);

        container.innerHTML = '';
        Object.entries(Progression.library).forEach(([key, info]) => {
            const btn = document.createElement('button');
            const isLocked = info.level > userLevel;

            btn.className = `mode-btn glass-card ${isLocked ? 'locked' : ''}`;
            btn.innerHTML = `
                <span class="icon">${isLocked ? '🔒' : info.icon}</span>
                <div class="info">
                    <span class="name">${info.name}</span>
                    <span class="meta">${isLocked ? `ปลดล็อกระดับ ${info.level}` : 'พร้อมฝึก'}</span>
                </div>
            `;

            if (!isLocked) {
                btn.onclick = () => {
                    document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    app.changeMode(key);
                };
            } else {
                btn.disabled = true;
            }

            container.appendChild(btn);
        });
    },

    updateCounter: (count, goal) => {
        const text = document.getElementById('rep-count-text');
        const fill = document.getElementById('rep-progress-fill');

        if (text) text.textContent = `${count} / ${goal}`;
        if (fill) {
            const percent = Math.min((count / goal) * 100, 100);
            fill.style.width = percent + '%';
        }

        if (count > 0 && count % 5 === 0) {
            UIManager.addStar();
            UIManager.speak(`ยอดเยี่ยมค่ะ ครบ ${count} ครั้งแล้ว`);
        }

        if (count >= goal) {
            app.handleGoalReached();
        }
    },

    addStar: () => {
        const container = document.getElementById('star-container');
        container.innerHTML += '<span class="animate-pop">⭐</span>';
    },

    updateAccuracy: (percent) => {
        const ring = document.getElementById('accuracy-ring');
        const text = document.getElementById('accuracy-percent');

        text.textContent = Math.round(percent) + '%';

        // Progress Ring calculation
        const radius = 52;
        const circumference = 2 * Math.PI * radius;
        const offset = circumference - (percent / 100 * circumference);
        ring.style.strokeDasharray = `${circumference} ${circumference}`;
        ring.style.strokeDashoffset = offset;

        // Color coding
        if (percent > 80) ring.style.stroke = "#22c55e";
        else if (percent > 50) ring.style.stroke = "#f59e0b";
        else ring.style.stroke = "#ef4444";
    },

    getAccuracyGrade: (percent) => {
        if (percent >= 90) return { label: "ดีมาก", color: "#22c55e", feedback: "ยอดเยี่ยมมากค่ะ! รักษาสุขภาพแบบนี้ต่อไปนะ" };
        if (percent >= 75) return { label: "ดี", color: "#f59e0b", feedback: "ทำได้ดีมากค่ะ อีกนิดเดียวจะสมบูรณ์แบบแล้ว" };
        return { label: "ควรปรับปรุง", color: "#ef4444", feedback: "พยายามอีกนิดนะคะ ค่อยๆ ทำตามท่าทางที่แนะนำค่ะ" };
    },

    showCompletionScreen: (reps, accuracy) => {
        const modal = document.getElementById('result-modal-v2');
        const grade = UIManager.getAccuracyGrade(accuracy);

        document.getElementById('res-reps').textContent = reps;
        document.getElementById('res-accuracy').textContent = Math.round(accuracy) + '%';
        document.getElementById('res-grade').textContent = grade.label;
        document.getElementById('res-grade').style.color = grade.color;
        document.getElementById('res-feedback').textContent = grade.feedback;

        modal.classList.remove('hidden');
        UIManager.playSystemSound('success');
        UIManager.speak(`ยินดีด้วยค่ะ ทำครบเป้าหมายแล้ว ได้คะแนนความแม่นยำ ${Math.round(accuracy)} เปอร์เซ็นต์ ค่ะ`);
    },

    playSystemSound: (type) => {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            if (type === 'click') {
                osc.type = 'sine';
                osc.frequency.setValueAtTime(880, ctx.currentTime);
                gain.gain.setValueAtTime(0.1, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
            } else if (type === 'success') {
                osc.type = 'square';
                osc.frequency.setValueAtTime(440, ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.5);
                gain.gain.setValueAtTime(0.05, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
            }

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.5);
        } catch (e) { console.warn("Audio Context failed:", e); }
    },

    updateStatus: (msg, isBodyFound) => {
        const status = document.getElementById('tracking-status');
        status.textContent = msg;
        status.style.backgroundColor = isBodyFound ? "rgba(34, 197, 94, 0.8)" : "rgba(239, 68, 68, 0.8)";
    },

    updateStats: () => {
        const exp = Storage.getExp();
        const lv = Progression.getLevel(exp);
        const progress = Progression.getExpProgress(exp);

        document.getElementById('current-level').textContent = lv;
        document.getElementById('exp-fill').style.width = progress + '%';
        document.getElementById('coin-count').textContent = Storage.getCoins();

        const nextLvExp = Progression.thresholds[lv] || (Progression.thresholds[lv - 1] * 2);
        document.getElementById('exp-text').textContent = `EXP: ${exp}/${nextLvExp}`;
    },

    speak: (text) => {
        if (!document.getElementById('voice-toggle').checked) return;
        const speech = new SpeechSynthesisUtterance(text);
        speech.lang = 'th-TH';
        speech.rate = 0.9;
        window.speechSynthesis.speak(speech);
    },

    setupEventListeners: () => {
        document.getElementById('btn-start').onclick = () => app.start();
        document.getElementById('btn-stop').onclick = () => app.stop();
    }
};
