/**
 * LocalStorage management for user data
 */
const Storage = {
    keys: {
        COINS: 'em_coins',
        EXP: 'em_exp',
        STATS: 'em_stats'
    },

    getCoins: () => parseInt(localStorage.getItem(Storage.keys.COINS) || '0'),
    getExp: () => parseInt(localStorage.getItem(Storage.keys.EXP) || '0'),

    saveSession: (reps, accuracy, expEarned) => {
        try {
            // Update lifetime coins
            const currentCoins = Storage.getCoins();
            const newCoins = currentCoins + Math.floor(reps * (accuracy / 100));
            localStorage.setItem(Storage.keys.COINS, newCoins.toString());

            // Update lifetime exp
            const currentExp = Storage.getExp();
            const newExp = currentExp + expEarned;
            localStorage.setItem(Storage.keys.EXP, newExp.toString());

            // Save history
            const history = JSON.parse(localStorage.getItem(Storage.keys.STATS) || '[]');
            history.push({
                date: new Date().toISOString(),
                reps,
                accuracy,
                exp: expEarned
            });
            localStorage.setItem(Storage.keys.STATS, JSON.stringify(history.slice(-50))); // Keep last 50

            return { coins: newCoins, exp: newExp };
        } catch (e) {
            console.error("Storage Error:", e);
            return null;
        }
    }
};
