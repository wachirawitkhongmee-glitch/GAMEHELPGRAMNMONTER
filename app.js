/**
 * ElderMove Application Controller
 */
const app = {
    engine: null,
    instructor: null,
    isStarted: false,
    repsGoal: 10,

    // Performance limiting
    lastProcessTime: 0,

    init: () => {
        console.log("ElderMove: App Initializing...");

        // Modules
        UIManager.init();
        app.instructor = new InstructorEngine('instructor-canvas');

        const video = document.getElementById('input-video');
        const canvas = document.getElementById('output-canvas');

        app.engine = new PoseEngine(video, canvas, 'tracking-status', app.handlePose);

        // Result Modal Listeners
        const btnContinue = document.getElementById('btn-continue');
        if (btnContinue) {
            btnContinue.onclick = () => {
                document.getElementById('result-modal-v2').classList.add('hidden');
                app.repsGoal += 10;
                const goalEl = document.getElementById('rep-goal');
                if (goalEl) goalEl.textContent = app.repsGoal;
                app.start();
            };
        }

        const btnRest = document.getElementById('btn-rest');
        if (btnRest) {
            btnRest.onclick = () => {
                document.getElementById('result-modal-v2').classList.add('hidden');
            };
        }
    },

    start: async () => {
        if (app.isStarted) return;

        try {
            UIManager.playSystemSound('click');
            await app.engine.startCamera();
            app.isStarted = true;

            const btnStart = document.getElementById('btn-start');
            if (btnStart) {
                btnStart.disabled = true;
                btnStart.classList.add('hidden');
            }
            const btnStop = document.getElementById('btn-stop');
            if (btnStop) btnStop.classList.remove('hidden');

            UIManager.speak("เริ่มเลยนะคะ ยืนให้เห็นทั้งตัวนะคะ");
        } catch (e) {
            console.error("Bootstrap Error:", e);
            const btnStart = document.getElementById('btn-start');
            if (btnStart) btnStart.disabled = false;
        }
    },

    handleGoalReached: () => {
        app.stop(true); // Stop with 'isGoal' flag
    },

    stop: (isGoal = false) => {
        if (!app.isStarted) return;

        app.engine.stop();
        app.isStarted = false;

        const btnStart = document.getElementById('btn-start');
        if (btnStart) {
            btnStart.disabled = false;
            btnStart.classList.remove('hidden');
        }
        const btnStop = document.getElementById('btn-stop');
        if (btnStop) btnStop.classList.add('hidden');

        // Save progress logic
        const sessionReps = Exercises.state.counter;
        const avgAcc = Exercises.state.accuracySum / (sessionReps || 1);
        const sessionExp = sessionReps * 10;

        const beforeLv = Progression.getLevel(Storage.getExp());
        const { exp } = Storage.saveSession(sessionReps, avgAcc, sessionExp);
        const afterLv = Progression.getLevel(exp);

        UIManager.updateStats();

        if (isGoal) {
            UIManager.showCompletionScreen(sessionReps, avgAcc);
        }

        if (afterLv > beforeLv) {
            setTimeout(() => UIManager.showLevelUp?.(afterLv), isGoal ? 3000 : 0);
        }
    },

    changeMode: (type) => {
        Exercises.reset(type);
        app.instructor.setExercise(type);
        UIManager.speak(`ฝึกท่า ${Progression.library[type].name} นะคะ`);
    },

    handlePose: (landmarks) => {
        const now = Date.now();
        if (now - app.lastProcessTime < 50) return; // Limit to 20fps for better battery
        app.lastProcessTime = now;

        if (!landmarks) {
            UIManager.updateStatus("มองไม่เห็นร่างกายค่ะ โปรดขยับมาในกล้องนะคะ", false);
            return;
        }

        const result = Exercises.evaluatePose(landmarks);

        if (result.repCompleted) {
            Exercises.state.counter++;
            Exercises.state.accuracySum += result.accuracy;
            UIManager.updateCounter(Exercises.state.counter, app.repsGoal);
        }

        UIManager.updateStatus("ตรวจพบร่างกายแล้วค่ะ", true);
        UIManager.updateAccuracy(result.accuracy);
        document.getElementById('instruction-text').textContent = result.feedback;
    }
};

// UI Specific Modal Helper
UIManager.showLevelUp = (level) => {
    document.getElementById('new-level').textContent = level;
    document.getElementById('level-modal').classList.remove('hidden');
    UIManager.speak(`ยินดีด้วยค่ะ ตอนนี้คุณอยู่ที่ระดับ ${level} แล้วนะคะ`);
};

window.onload = app.init;
