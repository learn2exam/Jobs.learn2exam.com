// ======================================
// LOCAL STORAGE MANAGER
// ======================================

const StorageManager = {

    save(key, value) {
        try {
            localStorage.setItem(
                key,
                JSON.stringify(value)
            );
            return true; // Explicit Success Signal
        } catch (err) {
            console.warn("[Learn2Exam] Storage Save Failed", err);
            return false; // Explicit Failure Signal
        }
    },

    load(key, defaultValue = null) {
        try {
            const value = localStorage.getItem(key);

            return value
                ? JSON.parse(value)
                : defaultValue;

        } catch (err) {
            console.warn("[Learn2Exam] Storage Load Failed", err);
            return defaultValue;
        }
    },

    remove(key) {
        try {
            localStorage.removeItem(key);
        } catch (err) {
            console.warn("[Learn2Exam] Storage Remove Failed", err);
        }
    }

};
