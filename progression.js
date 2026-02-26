/**
 * Leveling & Difficulty Configuration
 */
const Progression = {
    thresholds: [0, 50, 150, 350, 700, 1200, 2000, 3000, 4500, 7000],

    getLevel: (exp) => {
        for (let i = Progression.thresholds.length - 1; i >= 0; i--) {
            if (exp >= Progression.thresholds[i]) return i + 1;
        }
        return 1;
    },

    getExpProgress: (exp) => {
        const lv = Progression.getLevel(exp);
        const currentThres = Progression.thresholds[lv - 1];
        const nextThres = Progression.thresholds[lv] || (currentThres * 2);

        return ((exp - currentThres) / (nextThres - currentThres)) * 100;
    },

    library: {
        'arm-raise': { name: 'ยกแขน ขึ้น-ลง', level: 1, icon: '🙋‍♂️' },
        'arm-spread': { name: 'กางแขนด้านข้าง', level: 1, icon: '👐' },
        'knee-raise': { name: 'ยกเข่าสลับข้าง', level: 2, icon: '🦵' },
        'torso-lean': { name: 'เอียงลำตัว', level: 2, icon: '🤸' },
        'squat-light': { name: 'สควอทเบาๆ', level: 3, icon: '🧘' },
        'side-step': { name: 'ก้าวเท้าด้านข้าง', level: 3, icon: '👣' }
    }
};
