/**
 * Exercise Detection Logic
 */
const Exercises = {
    state: {
        currentType: 'arm-raise',
        phase: 'START', // 'START', 'UP', 'DOWN'
        counter: 0,
        accuracySum: 0,
        lastFeedback: 'เตรียมเครื่องมือ...',
        isMovingTooFast: false,
        lastSnapshot: null
    },

    reset: (type) => {
        Exercises.state.currentType = type;
        Exercises.state.phase = 'START';
        Exercises.state.counter = 0;
        Exercises.state.accuracySum = 0;
        Exercises.state.lastFeedback = 'เริ่มท่าใหม่นะคะ';
    },

    evaluatePose: (landmarks) => {
        if (!landmarks) return { repCompleted: false, accuracy: 0, feedback: "โปรดถอยห่างออกมาให้เห็นทั้งตัวนะคะ" };

        const type = Exercises.state.currentType;
        let result = { repCompleted: false, accuracy: 0, feedback: "" };

        // Safety: Speed check
        Exercises.checkMovementSpeed(landmarks);

        switch (type) {
            case 'arm-raise':
                result = Exercises.detectArmRaise(landmarks);
                break;
            case 'arm-spread':
                result = Exercises.detectArmSpread(landmarks);
                break;
            case 'knee-raise':
                result = Exercises.detectKneeRaise(landmarks);
                break;
            case 'torso-lean':
                result = Exercises.detectTorsoLean(landmarks);
                break;
            case 'squat-light':
                result = Exercises.detectSquat(landmarks);
                break;
            case 'side-step':
                result = Exercises.detectSideStep(landmarks);
                break;
        }

        if (Exercises.state.isMovingTooFast) {
            result.feedback = "⚠️ ขยับช้าลงหน่อยนะคะ เพื่อความปลอดภัยค่ะ";
        }

        return result;
    },

    checkMovementSpeed: (landmarks) => {
        if (!Exercises.state.lastSnapshot) {
            Exercises.state.lastSnapshot = landmarks;
            return;
        }

        // Compare nose displacement (center point)
        const nose = landmarks[0];
        const lastNose = Exercises.state.lastSnapshot[0];
        const dist = Math.sqrt(Math.pow(nose.x - lastNose.x, 2) + Math.pow(nose.y - lastNose.y, 2));

        Exercises.state.isMovingTooFast = dist > 0.08;
        Exercises.state.lastSnapshot = landmarks;
    },

    detectArmRaise: (landmarks) => {
        // Points: 11(L shoulder), 13(L elbow), 15(L wrist)
        // Points: 12(R shoulder), 14(R elbow), 16(R wrist)
        const lAngle = PoseMath.calculateAngle(landmarks[11], landmarks[13], landmarks[15]);
        const rAngle = PoseMath.calculateAngle(landmarks[12], landmarks[14], landmarks[16]);
        const avgAngle = (lAngle + rAngle) / 2;

        // Simplified Logic: Elbow should be straight (> 150) and raising above head
        // Using vertical Y coordinate for more intuition
        const wristY = (landmarks[15].y + landmarks[16].y) / 2;
        const shoulderY = (landmarks[11].y + landmarks[12].y) / 2;

        let accuracy = 0;
        let feedback = "";
        let repCompleted = false;

        if (wristY > shoulderY + 0.1) {
            if (Exercises.state.phase === 'UP') {
                repCompleted = true;
                Exercises.state.phase = 'DOWN';
            }
            Exercises.state.phase = 'DOWN';
            feedback = "ยกแขนขึ้นช้าๆ ค่ะ";
            accuracy = 40;
        } else if (wristY < shoulderY - 0.2) {
            Exercises.state.phase = 'UP';
            feedback = "ดีมากค่ะ! ค้างไว้แป๊บนะ";
            accuracy = 95;
        } else {
            feedback = "พยายามยกให้สูงกว่าไหล่นะคะ";
            accuracy = 60;
        }

        return { repCompleted, accuracy, feedback };
    },

    detectArmSpread: (landmarks) => {
        const lShoulder = landmarks[11];
        const rShoulder = landmarks[12];
        const lWrist = landmarks[15];
        const rWrist = landmarks[16];

        const armWidth = Math.abs(lWrist.x - rWrist.x);
        const shoulderWidth = Math.abs(lShoulder.x - rShoulder.x);

        let repCompleted = false;
        let accuracy = 0;
        let feedback = "";

        if (armWidth > shoulderWidth * 2.5) {
            if (Exercises.state.phase === 'IN') {
                repCompleted = true;
                Exercises.state.phase = 'OUT';
            }
            Exercises.state.phase = 'OUT';
            feedback = "กางแขนออกสุดๆ เลยค่ะ";
            accuracy = 98;
        } else {
            Exercises.state.phase = 'IN';
            feedback = "กางหมุนแขนออกมาด้านข้างนะคะ";
            accuracy = 50;
        }

        return { repCompleted, accuracy, feedback };
    },

    // Additional exercises following same pattern...
    detectKneeRaise: (landmarks) => {
        const hipY = (landmarks[23].y + landmarks[24].y) / 2;
        const lKneeY = landmarks[25].y;
        const rKneeY = landmarks[26].y;

        let repCompleted = false;
        if (lKneeY < hipY - 0.05 || rKneeY < hipY - 0.05) {
            if (Exercises.state.phase === 'DOWN') {
                repCompleted = true;
                Exercises.state.phase = 'UP';
            }
            return { repCompleted, accuracy: 90, feedback: "ยกเข่าได้ดีมากค่ะ!" };
        }
        Exercises.state.phase = 'DOWN';
        return { repCompleted: false, accuracy: 40, feedback: "ยกเข่าขึ้นทีละข้างนะคะ" };
    }
};
