(() => {
    "use strict";

    const frame = document.getElementById("app-frame");
    const results = document.getElementById("test-results");
    const summary = document.getElementById("summary");
    let passed = 0;
    let failed = 0;

    function addResult(name, ok, detail = "") {
        const item = document.createElement("li");
        item.className = ok ? "pass" : "fail";
        item.textContent = `${ok ? "PASS" : "FAIL"}: ${name}${detail ? ` — ${detail}` : ""}`;
        results.appendChild(item);
        ok ? passed++ : failed++;
    }

    function assert(name, condition, detail = "") {
        addResult(name, Boolean(condition), detail);
    }

    function waitForFrame() {
        return new Promise(resolve => {
            const finish = () => resolve(frame.contentWindow);
            frame.addEventListener("load", finish, { once: true });
        });
    }

    async function resetApp() {
        frame.src = "index.html";
        await waitForFrame();
        await new Promise(resolve => setTimeout(resolve, 80));
        const app = frame.contentWindow;
        app.localStorage.clear();
        frame.src = "index.html";
        await waitForFrame();
        await new Promise(resolve => setTimeout(resolve, 80));
        return app;
    }

    function click(app, id) {
        app.document.getElementById(id).click();
    }

    function visible(app, id) {
        const element = app.document.getElementById(id);
        if (!element) return false;

        let current = element;
        while (current) {
            if (current.hidden) return false;
            if (app.getComputedStyle(current).display === "none") return false;
            current = current.parentElement;
        }

        return true;
    }

    function names(app, dataName) {
        return app[dataName].map(workout => workout.name);
    }

    function submit(app, formId) {
        app.document.getElementById(formId).dispatchEvent(new app.Event("submit", {
            bubbles: true,
            cancelable: true
        }));
    }

    async function run() {
        const app = await resetApp();

        assert("Home title is Winter Arc Workouts", app.document.getElementById("page-title").textContent === "Winter Arc Workouts");
        assert("Search, Random, and New buttons are visible on home",
            visible(app, "start-button") && visible(app, "random-button") && visible(app, "new-button"));
        assert("Search filters are hidden on home", !visible(app, "filter-buttons"));

        click(app, "start-button");
        assert("Search changes title to Sort by:", app.document.getElementById("page-title").textContent === "Sort by:");
        assert("Four main filter buttons are visible", ["type-button", "intensity-button", "location-button", "custom-button"].every(id => visible(app, id)));
        assert("Custom is immediately after Location", app.document.getElementById("location-button").nextElementSibling?.id === "custom-button");

        click(app, "back-button");
        assert("Back returns to home", visible(app, "home-buttons") && visible(app, "page-title"));

        click(app, "start-button");
        click(app, "type-button");
        assert("Type options are Cardio, Plyo, Strength, Recovery", ["cardio-button", "plyo-button", "strength-button", "recovery-button"].every(id => visible(app, id)));
        assert("Custom is not inside Type options", !visible(app, "custom-button") && app.document.getElementById("type-buttons").contains(app.document.getElementById("custom-button")) === false);

        click(app, "cardio-button");
        let cards = app.document.querySelectorAll(".workout-card");
        assert("Cardio grid contains every cardio workout", cards.length === app.cardioData.length);
        assert("Cardio grid is two columns", app.getComputedStyle(app.document.getElementById("workout-grid")).gridTemplateColumns.split(" ").length === 2);
        assert("Cardio names come from cardioData", Array.from(cards).every((card, index) => card.textContent === app.cardioData[index].name));

        cards[0].click();
        assert("Workout card opens detail view", visible(app, "workout-detail") && !visible(app, "workout-page"));
        assert("Detail info includes name, type, location, duration, and intensity", ["Tempo Runs", "Cardio", "Track", "30 min", "10/10"].every(text => app.document.getElementById("workout-info").textContent.includes(text)));
        assert("Detail description is populated", app.document.getElementById("workout-description").textContent.length > 20);

        await resetApp();

        click(app, "start-button");
        click(app, "intensity-button");
        assert("Three intensity options are visible", ["low-button", "medium-button", "high-button"].every(id => visible(app, id)));

        click(app, "low-button");
        let renderedNames = Array.from(app.document.querySelectorAll(".workout-card")).map(card => card.textContent);
        const lowExpected = app.cardioData.concat(app.plyoData, app.strengthData, app.recoveryData).filter(workout => workout.intensity <= 3).map(workout => workout.name);
        assert("Low filter includes intensity <= 3 only", JSON.stringify(renderedNames) === JSON.stringify(lowExpected));

        click(app, "back-button");
        click(app, "medium-button");
        renderedNames = Array.from(app.document.querySelectorAll(".workout-card")).map(card => card.textContent);
        const mediumExpected = app.cardioData.concat(app.plyoData, app.strengthData, app.recoveryData).filter(workout => workout.intensity >= 4 && workout.intensity <= 7).map(workout => workout.name);
        assert("Medium filter includes intensity 4-7 only", JSON.stringify(renderedNames) === JSON.stringify(mediumExpected));

        click(app, "back-button");
        click(app, "high-button");
        renderedNames = Array.from(app.document.querySelectorAll(".workout-card")).map(card => card.textContent);
        const highExpected = app.cardioData.concat(app.plyoData, app.strengthData, app.recoveryData).filter(workout => workout.intensity > 7).map(workout => workout.name);
        assert("High filter includes intensity > 7 only", JSON.stringify(renderedNames) === JSON.stringify(highExpected));

        await resetApp();
        click(app, "start-button");
        click(app, "location-button");
        assert("All four location options are visible", ["muir-field-button", "gym-button", "track-button", "location-flexible-button"].every(id => visible(app, id)));

        for (const [buttonId, location] of [
            ["muir-field-button", "Muir Field"],
            ["gym-button", "Gym"],
            ["track-button", "Track"],
            ["location-flexible-button", "Location Flexible"]
        ]) {
            click(app, buttonId);
            const all = app.cardioData.concat(app.plyoData, app.strengthData, app.recoveryData);
            const expected = all.filter(workout => workout.location === location).map(workout => workout.name);
            const actual = Array.from(app.document.querySelectorAll(".workout-card")).map(card => card.textContent);
            assert(`Location filter ${location} matches Info.location`, JSON.stringify(actual) === JSON.stringify(expected));
            click(app, "back-button");
            if (location !== "Location Flexible") click(app, "location-button");
        }

        await resetApp();
        click(app, "start-button");
        click(app, "custom-button");
        assert("Custom view is visible and empty before adding workouts", app.document.querySelectorAll(".workout-card").length === app.customData.length && app.customData.length === 0);

        click(app, "back-button");
        click(app, "new-button");
        assert("New workout form opens", visible(app, "new-workout-form"));
        assert("Name and Description fields exist", visible(app, "workout-name") && visible(app, "workout-description-input"));
        assert("Location dropdown contains exactly existing locations", Array.from(app.document.getElementById("workout-location").options).map(option => option.value).join("|") === "Muir Field|Gym|Track|Location Flexible");
        assert("Intensity dropdown contains 1-10", Array.from(app.document.getElementById("workout-intensity").options).map(option => Number(option.value)).join("|") === "1|2|3|4|5|6|7|8|9|10");
        const durations = Array.from(app.document.getElementById("workout-duration").options).map(option => Number(option.value));
        assert("Duration dropdown contains multiples of 15 below 200", durations.every(value => value % 15 === 0 && value < 200) && durations[0] === 15 && durations[durations.length - 1] === 195);

        app.document.getElementById("workout-name").value = "Test Workout";
        app.document.getElementById("workout-description-input").value = "Test workout description";
        app.document.getElementById("workout-location").value = "Gym";
        app.document.getElementById("workout-intensity").value = "7";
        app.document.getElementById("workout-duration").value = "60";
        submit(app, "new-workout-form");
        assert("Submitting New adds custom workout", app.customData.some(workout => workout.name === "Test Workout"));
        assert("Custom workout opens detail view", visible(app, "workout-detail") && app.document.getElementById("workout-info").textContent.includes("Test Workout"));

        click(app, "back-button");
        assert("Back from custom detail returns to New form", visible(app, "new-workout-form"));

        await resetApp();
        click(app, "start-button");
        click(app, "custom-button");
        app.customData.push({ name: "One", type: "Custom", location: "Gym", duration: 15, intensity: 1, description: "One" });
        app.customData.push({ name: "Two", type: "Custom", location: "Gym", duration: 15, intensity: 1, description: "Two" });
        app.customData.push({ name: "Three", type: "Custom", location: "Gym", duration: 15, intensity: 1, description: "Three" });
        app.customData.push({ name: "Four", type: "Custom", location: "Gym", duration: 15, intensity: 1, description: "Four" });
        app.customData.push({ name: "Five", type: "Custom", location: "Gym", duration: 15, intensity: 1, description: "Five" });
        app.customData.push({ name: "Six", type: "Custom", location: "Gym", duration: 15, intensity: 1, description: "Six" });
        app.customData.push({ name: "Seven", type: "Custom", location: "Gym", duration: 15, intensity: 1, description: "Seven" });
        app.customData.push({ name: "Eight", type: "Custom", location: "Gym", duration: 15, intensity: 1, description: "Eight" });
        const boxes = app.document.querySelectorAll(".workout-card");
        assert("Rainbow 8th custom box is red", boxes.length === 8 && boxes[7].style.backgroundColor === "rgb(239, 68, 68)" || boxes[7].style.backgroundColor === "#ef4444");

        await resetApp();
        click(app, "random-button");
        assert("Random view clears home controls and shows workout box", !visible(app, "home-buttons") && visible(app, "random-workout-box"));
        await new Promise(resolve => setTimeout(resolve, 2200));
        assert("Random animation selects a workout name", app.document.getElementById("random-workout-box").textContent.trim().length > 0);

        app.document.getElementById("random-workout-box").click();
        assert("Random workout box opens workout details", visible(app, "workout-detail") && !visible(app, "random-workout-box"));
        assert("Random detail includes its selected workout name", app.document.getElementById("workout-info").textContent.includes(app.document.getElementById("random-workout-box").textContent));

        click(app, "back-button");
        assert("Back returns from random details to random workout result", visible(app, "random-workout-box") && app.document.getElementById("random-workout-box").textContent.trim().length > 0);

        await resetApp();
        click(app, "sign-up-button");
        assert("Sign Up opens account form", visible(app, "sign-up-form"));

        app.document.getElementById("sign-up-username").value = "UniqueUser";
        app.document.getElementById("sign-up-username").dispatchEvent(new app.Event("input", { bubbles: true }));
        app.document.getElementById("sign-up-password").value = "secret";
        submit(app, "sign-up-form");
        assert("Sign Up creates a unique account", app.localStorage.getItem("winterArcAccounts").includes("UniqueUser") && visible(app, "welcome-message"));
        assert("Welcome text uses username", app.document.getElementById("welcome-message").textContent === "Welcome UniqueUser");

        app.localStorage.removeItem("winterArcActiveUser");
        app.location.reload();
        await waitForFrame();
        await new Promise(resolve => setTimeout(resolve, 80));

        click(app, "sign-up-button");
        app.document.getElementById("sign-up-username").value = "UniqueUser";
        app.document.getElementById("sign-up-username").dispatchEvent(new app.Event("input", { bubbles: true }));
        assert("Duplicate signup username is marked invalid and red", app.document.getElementById("sign-up-username").classList.contains("invalid") && app.document.getElementById("sign-up-username").validity.customError);

        click(app, "back-button");
        click(app, "sign-in-button");
        assert("Sign In opens credential form", visible(app, "sign-in-form"));

        app.document.getElementById("sign-in-username").value = "Nobody";
        app.document.getElementById("sign-in-password").value = "wrong";
        submit(app, "sign-in-form");
        assert("Bad sign-in shows exact error", app.document.getElementById("sign-in-error").textContent === "Wrong username or password" && !app.document.getElementById("sign-in-error").hidden);
        assert("Bad sign-in marks both boxes red", app.document.getElementById("sign-in-username").classList.contains("invalid") && app.document.getElementById("sign-in-password").classList.contains("invalid"));

        app.document.getElementById("sign-in-username").value = "UniqueUser";
        app.document.getElementById("sign-in-username").dispatchEvent(new app.Event("input", { bubbles: true }));
        app.document.getElementById("sign-in-password").value = "wrong-password";
        app.document.getElementById("sign-in-password").dispatchEvent(new app.Event("input", { bubbles: true }));
        submit(app, "sign-in-form");
        assert("Wrong password clears after typing and shows the same error", app.document.getElementById("sign-in-error").textContent === "Wrong username or password" && app.document.getElementById("sign-in-username").classList.contains("invalid") && app.document.getElementById("sign-in-password").classList.contains("invalid"));

        app.document.getElementById("sign-in-username").value = "UniqueUser";
        app.document.getElementById("sign-in-password").value = "secret";
        submit(app, "sign-in-form");
        assert("Correct sign-in removes Sign Up and Sign In", !visible(app, "account-actions") && visible(app, "welcome-message") && app.document.getElementById("welcome-message").textContent === "Welcome UniqueUser");

        click(app, "new-button");
        app.document.getElementById("workout-name").value = "Saved Workout";
        app.document.getElementById("workout-description-input").value = "Saved account workout description";
        app.document.getElementById("workout-location").value = "Track";
        app.document.getElementById("workout-intensity").value = "5";
        app.document.getElementById("workout-duration").value = "45";
        submit(app, "new-workout-form");
        assert("Custom workout is saved for the active account", app.customData.some(workout => workout.name === "Saved Workout"));

        const savedAccountsAfterWorkout = JSON.parse(app.localStorage.getItem("winterArcAccounts") || "{}");
        assert("Saved workout exists in account localStorage", savedAccountsAfterWorkout.UniqueUser.workouts.some(workout => workout.name === "Saved Workout"));
        assert("Active account username is persisted", app.localStorage.getItem("winterArcActiveUser") === "UniqueUser");

        app.location.reload();
        await waitForFrame();
        await new Promise(resolve => setTimeout(resolve, 80));
        assert("Reload restores welcome state", app.document.getElementById("welcome-message").textContent === "Welcome UniqueUser" && !visible(app, "account-actions"));
        assert("Reload restores saved custom workouts", app.customData.some(workout => workout.name === "Saved Workout"));

        await resetApp();
        click(app, "sign-up-button");
        app.document.getElementById("sign-up-username").value = "SpaceUser";
        app.document.getElementById("sign-up-username").dispatchEvent(new app.Event("input", { bubbles: true }));
        app.document.getElementById("sign-up-password").value = "pass";
        submit(app, "sign-up-form");
        assert("New unique username can sign up", app.document.getElementById("welcome-message").textContent === "Welcome SpaceUser" && !visible(app, "account-actions"));

        await resetApp();
        click(app, "sign-up-button");
        app.document.getElementById("sign-up-username").value = "BlankName";
        app.document.getElementById("sign-up-username").dispatchEvent(new app.Event("input", { bubbles: true }));
        app.document.getElementById("sign-up-password").value = "";
        submit(app, "sign-up-form");
        assert("Signup requires a password", visible(app, "sign-up-form") && !visible(app, "welcome-message"));

        app.document.getElementById("sign-up-username").value = "   ";
        app.document.getElementById("sign-up-username").dispatchEvent(new app.Event("input", { bubbles: true }));
        app.document.getElementById("sign-up-password").value = "pass";
        submit(app, "sign-up-form");
        assert("Signup requires a non-blank username", visible(app, "sign-up-form") && !visible(app, "welcome-message"));

        await resetApp();
        click(app, "sign-in-button");
        app.document.getElementById("sign-in-username").value = "";
        app.document.getElementById("sign-in-password").value = "";
        submit(app, "sign-in-form");
        assert("Empty sign-in uses exact error text", app.document.getElementById("sign-in-error").textContent === "Wrong username or password" && !app.document.getElementById("sign-in-error").hidden);
        assert("Empty sign-in marks both credential boxes red", app.document.getElementById("sign-in-username").classList.contains("invalid") && app.document.getElementById("sign-in-password").classList.contains("invalid"));

        app.document.getElementById("sign-in-username").value = "Nobody";
        app.document.getElementById("sign-in-username").dispatchEvent(new app.Event("input", { bubbles: true }));
        assert("Typing a username clears sign-in red state", !app.document.getElementById("sign-in-username").classList.contains("invalid") && app.document.getElementById("sign-in-error").hidden);

        app.document.getElementById("sign-in-password").value = "anything";
        app.document.getElementById("sign-in-password").dispatchEvent(new app.Event("input", { bubbles: true }));
        assert("Typing a password also clears sign-in red state", !app.document.getElementById("sign-in-password").classList.contains("invalid") && app.document.getElementById("sign-in-error").hidden);

        submit(app, "sign-in-form");
        assert("Whitespace or nonexistent credentials do not sign in", !visible(app, "welcome-message") && app.document.getElementById("sign-in-error").textContent === "Wrong username or password");

        await resetApp();

        click(app, "sign-up-button");
        app.document.getElementById("sign-up-username").value = "PersistentUser";
        app.document.getElementById("sign-up-username").dispatchEvent(new app.Event("input", { bubbles: true }));
        app.document.getElementById("sign-up-password").value = "LongTermPassword";
        submit(app, "sign-up-form");

        const persistentAccount = JSON.parse(app.localStorage.getItem("winterArcAccounts") || "{}").PersistentUser;
        assert("New account persists in localStorage for later tabs", Boolean(persistentAccount) && persistentAccount.password === "LongTermPassword");

        app.localStorage.removeItem("winterArcActiveUser");
        app.location.reload();
        await waitForFrame();
        await new Promise(resolve => setTimeout(resolve, 80));

        assert("Account still exists after tab reload", Boolean(JSON.parse(app.localStorage.getItem("winterArcAccounts") || "{}").PersistentUser));
        assert("Account sign-in controls return after reopening tab", visible(app, "sign-up-button") && visible(app, "sign-in-button") && !visible(app, "welcome-message"));

        click(app, "sign-in-button");
        app.document.getElementById("sign-in-username").value = "PersistentUser";
        app.document.getElementById("sign-in-password").value = "LongTermPassword";
        submit(app, "sign-in-form");
        assert("Persisted account signs in after tab closes and reopens", visible(app, "welcome-message") && app.document.getElementById("welcome-message").textContent === "Welcome PersistentUser");

        await resetApp();

        assert("My Week button is visible on home", visible(app, "my-week-button") && app.document.getElementById("my-week-button").textContent === "My Week");

        click(app, "my-week-button");
        assert("My Week opens the calendar page", visible(app, "calendar-page") && !visible(app, "home-buttons"));
        assert("Calendar contains all seven day labels in three rows", Array.from(app.document.querySelectorAll(".calendar-header div")).map(element => element.textContent).join("|") === "Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday");
        assert("Calendar contains exactly three rows", app.document.querySelectorAll(".calendar-row").length === 3);
        assert("Calendar row sizes are 3, 3, and 1 day", Array.from(app.document.querySelectorAll(".calendar-row")).map(row => row.querySelectorAll(".calendar-day").length).join("|") === "3|3|1");

        click(app, "back-button");
        assert("Back from My Week returns home", visible(app, "home-buttons") && !visible(app, "calendar-page"));

        await resetApp();

        assert("Search, Random, and New are side by side on home", app.getComputedStyle(app.document.querySelector(".primary-home-buttons")).flexDirection === "row" && app.document.querySelector(".primary-home-buttons").children.length === 3);

        app.document.getElementById("sign-up-button").click();
        app.document.getElementById("sign-up-username").value = "CalendarUser";
        app.document.getElementById("sign-up-username").dispatchEvent(new app.Event("input", { bubbles: true }));
        app.document.getElementById("sign-up-password").value = "pass";
        submit(app, "sign-up-form");
        assert("Signed-in welcome is visible on home", visible(app, "welcome-message") && app.document.getElementById("welcome-message").textContent === "Welcome CalendarUser");

        click(app, "my-week-button");
        assert("Welcome tag is hidden on calendar page", app.document.getElementById("welcome-message").hidden);

        click(app, "back-button");
        assert("Welcome tag returns on home", visible(app, "welcome-message") && app.document.getElementById("welcome-message").textContent === "Welcome CalendarUser");

        // --- Additional tests for previously untested features ---
        function getDayColumns(targetApp) {
            return Array.from(targetApp.document.querySelectorAll(".calendar-day"));
        }

        function getDayWorkoutNames(targetApp, dayIndex) {
            return Array.from(getDayColumns(targetApp)[dayIndex].querySelectorAll(".calendar-workout"))
                .map(el => el.textContent);
        }

        function addWorkoutViaSearchWindow(targetApp, dayIndex, categoryButtonId, workoutIndex = 0) {
            getDayColumns(targetApp)[dayIndex].querySelector(".calendar-add").click();
            click(targetApp, "type-button");
            click(targetApp, categoryButtonId);
            const cards = targetApp.document.querySelectorAll("#search-window .workout-card");
            cards[workoutIndex].click();
        }

        // 1. Plyo, Strength, Recovery type filters and back navigation from detail
        await resetApp();
        for (const [buttonId, dataKey] of [
            ["plyo-button", "plyoData"],
            ["strength-button", "strengthData"],
            ["recovery-button", "recoveryData"]
        ]) {
            click(app, "start-button");
            click(app, "type-button");
            click(app, buttonId);
            const cardElements = Array.from(app.document.querySelectorAll(".workout-card"));
            assert(`${dataKey} cards match data`, JSON.stringify(cardElements.map(c => c.textContent)) === JSON.stringify(names(app, dataKey)));

            cardElements[0].click();
            assert(`${dataKey} card opens detail view`, visible(app, "workout-detail") && app.document.getElementById("workout-info").textContent.includes(app[dataKey][0].name));
            click(app, "back-button");
            assert(`Back from ${dataKey} detail returns to workout grid`, visible(app, "workout-page") && !visible(app, "workout-detail"));
            click(app, "back-button");
            assert(`Back from ${dataKey} grid returns to type options`, visible(app, "type-buttons"));
            click(app, "back-button");
            click(app, "back-button");
            assert(`Back returns to home after ${dataKey}`, visible(app, "home-buttons"));
        }

        // 2. Custom workout appears in Custom, Intensity, and Location filters
        await resetApp();
        click(app, "new-button");
        app.document.getElementById("workout-name").value = "Track Sprint Custom";
        app.document.getElementById("workout-description-input").value = "Custom track intervals";
        app.document.getElementById("workout-location").value = "Track";
        app.document.getElementById("workout-intensity").value = "2";
        app.document.getElementById("workout-duration").value = "30";
        submit(app, "new-workout-form");
        click(app, "back-button");
        click(app, "back-button");

        click(app, "start-button");
        click(app, "custom-button");
        assert("Custom workout appears in Custom list", Array.from(app.document.querySelectorAll(".workout-card")).some(c => c.textContent === "Track Sprint Custom"));
        click(app, "back-button");
        click(app, "intensity-button");
        click(app, "low-button");
        assert("Low-intensity custom workout appears in Low filter", Array.from(app.document.querySelectorAll(".workout-card")).some(c => c.textContent === "Track Sprint Custom"));
        click(app, "back-button");
        click(app, "back-button");
        click(app, "location-button");
        click(app, "track-button");
        assert("Track custom workout appears in Track filter", Array.from(app.document.querySelectorAll(".workout-card")).some(c => c.textContent === "Track Sprint Custom"));

        // 3. My Week search window, positioning, navigation, adding, duplicate prevention, outside click close
        await resetApp();
        click(app, "my-week-button");
        assert("Sign Up and Sign In buttons are hidden on My Week", !visible(app, "account-actions"));

        const mondayAddBtn = getDayColumns(app)[0].querySelector(".calendar-add");
        mondayAddBtn.click();
        assert("Clicking + opens search window with filter buttons", visible(app, "search-window") && visible(app, "filter-buttons"));
        assert("Back button is hidden at root of search window", !visible(app, "back-button"));

        click(app, "type-button");
        assert("Back button appears inside search window subpage", visible(app, "type-buttons") && visible(app, "back-button"));
        click(app, "cardio-button");
        assert("Cardio options render inside search window", app.document.querySelectorAll("#search-window .workout-card").length === app.cardioData.length);
        click(app, "back-button");
        assert("Back inside search window returns from cards to type options", visible(app, "type-buttons"));
        click(app, "back-button");
        assert("Back inside search window returns to search root", visible(app, "filter-buttons") && !visible(app, "back-button"));

        app.document.getElementById("calendar-page").click();
        assert("Clicking outside search window closes it", !visible(app, "search-window") && visible(app, "back-button"));

        addWorkoutViaSearchWindow(app, 0, "cardio-button", 0);
        assert("Selecting workout closes search window and adds it to Monday only",
            !visible(app, "search-window") &&
            JSON.stringify(getDayWorkoutNames(app, 0)) === JSON.stringify([app.cardioData[0].name]) &&
            getDayWorkoutNames(app, 1).length === 0);

        addWorkoutViaSearchWindow(app, 0, "cardio-button", 0);
        assert("Duplicate workout is not added twice to the same day", getDayWorkoutNames(app, 0).length === 1);

        addWorkoutViaSearchWindow(app, 0, "strength-button", 0);
        assert("Second distinct workout is added to Monday", getDayWorkoutNames(app, 0).length === 2);

        addWorkoutViaSearchWindow(app, 1, "cardio-button", 0);
        assert("Same workout can be added to a different day", JSON.stringify(getDayWorkoutNames(app, 1)) === JSON.stringify([app.cardioData[0].name]));

        click(app, "back-button");
        assert("Account actions return when leaving My Week while signed out", visible(app, "account-actions"));

        // --- Sign In / Sign Up debugging & new account tests ---
        // 4. Sign Up inline errors and Sign In navigation/reset fixes
        await resetApp();
        click(app, "sign-up-button");
        app.document.getElementById("sign-up-username").value = "   ";
        app.document.getElementById("sign-up-password").value = "pass";
        submit(app, "sign-up-form");
        assert("Blank Sign Up username shows inline error", !app.document.getElementById("sign-up-error").hidden && app.document.getElementById("sign-up-username").classList.contains("invalid"));

        app.document.getElementById("sign-up-username").value = "NavUser";
        app.document.getElementById("sign-up-username").dispatchEvent(new app.Event("input", { bubbles: true }));
        app.document.getElementById("sign-up-password").value = "pass123";
        submit(app, "sign-up-form");
        assert("Valid Sign Up hides Sign Up form and shows Sign Out & Export",
            visible(app, "welcome-message") && visible(app, "sign-out-button") && visible(app, "export-account-button"));

        click(app, "sign-out-button");
        assert("Sign Out clears active user and shows Sign Up / Sign In",
            !app.localStorage.getItem("winterArcActiveUser") && visible(app, "account-actions") && !visible(app, "signed-in-actions"));

        click(app, "sign-up-button");
        app.document.getElementById("sign-up-username").value = "NavUser";
        app.document.getElementById("sign-up-username").dispatchEvent(new app.Event("input", { bubbles: true }));
        assert("Duplicate Sign Up username shows inline error message", !app.document.getElementById("sign-up-error").hidden && app.document.getElementById("sign-up-error").textContent === "Username is already taken");

        click(app, "back-button");
        click(app, "sign-in-button");
        app.document.getElementById("sign-in-username").value = "NavUser";
        app.document.getElementById("sign-in-password").value = "pass123";
        submit(app, "sign-in-form");
        assert("Sign In resets credential inputs", app.document.getElementById("sign-in-username").value === "" && app.document.getElementById("sign-in-password").value === "");

        click(app, "start-button");
        click(app, "back-button");
        assert("Back from Search after Sign In returns to Home (not Sign In form)", visible(app, "home-buttons") && !visible(app, "sign-in-form"));

        // 5. Stale winterArcActiveUser & malformed winterArcAccounts resilience
        app.localStorage.setItem("winterArcActiveUser", "DeletedGhost");
        app.location.reload();
        await waitForFrame();
        await new Promise(resolve => setTimeout(resolve, 80));
        assert("Stale active user falls back to signed-out state", visible(app, "account-actions") && !visible(app, "welcome-message"));
        click(app, "start-button");
        click(app, "back-button");
        assert("Navigating back to home with cleared stale user keeps account actions visible", visible(app, "account-actions") && !visible(app, "welcome-message"));

        app.localStorage.setItem("winterArcAccounts", "{bad-json");
        app.location.reload();
        await waitForFrame();
        await new Promise(resolve => setTimeout(resolve, 80));
        assert("Malformed localStorage accounts JSON does not crash app", visible(app, "home-buttons") && visible(app, "account-actions"));

        // 6. Account Export & Import (cross-device transfer) + weekPlan persistence
        await resetApp();
        click(app, "sign-up-button");
        app.document.getElementById("sign-up-username").value = "DeviceAUser";
        app.document.getElementById("sign-up-username").dispatchEvent(new app.Event("input", { bubbles: true }));
        app.document.getElementById("sign-up-password").value = "devicepass";
        submit(app, "sign-up-form");

        click(app, "new-button");
        app.document.getElementById("workout-name").value = "Portable Workout";
        app.document.getElementById("workout-description-input").value = "Transferred across devices";
        app.document.getElementById("workout-location").value = "Gym";
        app.document.getElementById("workout-intensity").value = "6";
        app.document.getElementById("workout-duration").value = "45";
        submit(app, "new-workout-form");
        click(app, "back-button");
        click(app, "back-button");

        click(app, "my-week-button");
        addWorkoutViaSearchWindow(app, 2, "cardio-button", 0);
        click(app, "back-button");

        click(app, "export-account-button");
        assert("Export modal opens with serialized account JSON", visible(app, "transfer-modal") && visible(app, "export-section"));
        const exportedJson = app.document.getElementById("export-account-data").value;
        const exportedObj = JSON.parse(exportedJson);
        assert("Exported JSON includes username, workouts, and weekPlan",
            exportedObj.username === "DeviceAUser" &&
            exportedObj.workouts.some(w => w.name === "Portable Workout") &&
            exportedObj.weekPlan.Wednesday.some(w => w.name === app.cardioData[0].name));

        // Simulate new device (fresh localStorage)
        await resetApp();
        click(app, "sign-in-button");
        click(app, "open-import-button");
        assert("Import modal opens from Sign In form", visible(app, "transfer-modal") && visible(app, "import-section"));

        app.document.getElementById("import-account-data").value = "not valid json";
        click(app, "import-account-submit");
        assert("Invalid JSON import shows error and keeps modal open", visible(app, "transfer-modal") && !app.document.getElementById("transfer-status").hidden);

        app.document.getElementById("import-account-data").value = exportedJson;
        click(app, "import-account-submit");
        assert("Valid JSON import closes modal, prefills username, and shows notice",
            !visible(app, "transfer-modal") &&
            app.document.getElementById("sign-in-username").value === "DeviceAUser" &&
            !app.document.getElementById("sign-in-notice").hidden);

        app.document.getElementById("sign-in-password").value = "devicepass";
        submit(app, "sign-in-form");
        assert("Imported account signs in on new device and restores custom workouts",
            visible(app, "welcome-message") &&
            app.document.getElementById("welcome-message").textContent === "Welcome DeviceAUser" &&
            app.customData.some(w => w.name === "Portable Workout"));

        click(app, "my-week-button");
        assert("Imported account restores saved weekPlan on My Week",
            JSON.stringify(getDayWorkoutNames(app, 2)) === JSON.stringify([app.cardioData[0].name]));

        // 7. Account isolation on Sign Out / switching accounts
        click(app, "back-button");
        click(app, "sign-out-button");
        assert("Sign Out clears previous user's customData and calendarWorkouts", app.customData.length === 0);
        click(app, "my-week-button");
        assert("Calendar is empty after Sign Out", getDayColumns(app).every((_, idx) => getDayWorkoutNames(app, idx).length === 0));

        // --- New feature tests: Day & Week trash can buttons + "Are you sure?" modal ---
        await resetApp();
        click(app, "sign-up-button");
        app.document.getElementById("sign-up-username").value = "TrashUser";
        app.document.getElementById("sign-up-username").dispatchEvent(new app.Event("input", { bubbles: true }));
        app.document.getElementById("sign-up-password").value = "pass";
        submit(app, "sign-up-form");

        click(app, "my-week-button");
        const dayTrashButtons = Array.from(app.document.querySelectorAll(".calendar-day-trash"));
        assert("Every calendar day has a visible trash can button", dayTrashButtons.length === 7 && dayTrashButtons.every(btn => !btn.hidden));
        assert("Bottom-center restart week trash button is visible on My Week", visible(app, "clear-week-button"));

        dayTrashButtons[0].click();
        assert("Clicking day trash button on empty day has no effect", !visible(app, "confirm-modal"));

        click(app, "clear-week-button");
        assert("Clicking restart week trash button on empty week has no effect", !visible(app, "confirm-modal"));

        // Add workouts to Monday (2), Wednesday (1), Sunday (1)
        addWorkoutViaSearchWindow(app, 0, "cardio-button", 0);
        addWorkoutViaSearchWindow(app, 0, "strength-button", 0);
        addWorkoutViaSearchWindow(app, 2, "plyo-button", 0);
        addWorkoutViaSearchWindow(app, 6, "recovery-button", 0);
        assert("Workouts added to Monday, Wednesday, and Sunday",
            getDayWorkoutNames(app, 0).length === 2 &&
            getDayWorkoutNames(app, 2).length === 1 &&
            getDayWorkoutNames(app, 6).length === 1);

        // Cancel deleting Monday
        getDayColumns(app)[0].querySelector(".calendar-day-trash").click();
        assert("Day trash opens 'Are you sure?' modal mentioning Monday",
            visible(app, "confirm-modal") &&
            app.document.getElementById("confirm-title").textContent === "Are you sure?" &&
            app.document.getElementById("confirm-message").textContent.includes("Monday"));

        click(app, "confirm-cancel-button");
        assert("Canceling day delete keeps Monday workouts intact",
            !visible(app, "confirm-modal") && getDayWorkoutNames(app, 0).length === 2);

        // Confirm deleting Monday
        getDayColumns(app)[0].querySelector(".calendar-day-trash").click();
        click(app, "confirm-delete-button");
        assert("Confirming day delete clears Monday only and keeps other days",
            !visible(app, "confirm-modal") &&
            getDayWorkoutNames(app, 0).length === 0 &&
            getDayWorkoutNames(app, 2).length === 1 &&
            getDayWorkoutNames(app, 6).length === 1);

        const accountsAfterDayDelete = JSON.parse(app.localStorage.getItem("winterArcAccounts") || "{}");
        assert("Day deletion is persisted to account localStorage",
            accountsAfterDayDelete.TrashUser.weekPlan.Monday.length === 0 &&
            accountsAfterDayDelete.TrashUser.weekPlan.Wednesday.length === 1);

        // Cancel restarting the week
        click(app, "clear-week-button");
        assert("Week trash opens 'Are you sure?' modal for weekly plan",
            visible(app, "confirm-modal") &&
            app.document.getElementById("confirm-title").textContent === "Are you sure?");

        click(app, "confirm-cancel-button");
        assert("Canceling week restart keeps Wednesday and Sunday workouts",
            !visible(app, "confirm-modal") &&
            getDayWorkoutNames(app, 2).length === 1 &&
            getDayWorkoutNames(app, 6).length === 1);

        // Confirm restarting the week
        click(app, "clear-week-button");
        click(app, "confirm-delete-button");
        assert("Confirming week restart clears all seven days",
            !visible(app, "confirm-modal") &&
            getDayColumns(app).every((_, idx) => getDayWorkoutNames(app, idx).length === 0));

        app.location.reload();
        await waitForFrame();
        await new Promise(resolve => setTimeout(resolve, 80));
        click(app, "my-week-button");
        assert("Cleared weekly plan stays empty after reload",
            getDayColumns(app).every((_, idx) => getDayWorkoutNames(app, idx).length === 0));

        // --- Mobile viewport tests (375x667) ---
        frame.style.width = "375px";
        frame.style.height = "667px";
        await resetApp();

        assert("Mobile home has no horizontal overflow", app.document.documentElement.scrollWidth <= 375);
        assert("Mobile account bar sits above page title without overlap",
            app.document.querySelector(".account-bar").getBoundingClientRect().bottom <=
            app.document.getElementById("page-title").getBoundingClientRect().top);
        assert("Mobile primary home buttons stack vertically",
            app.getComputedStyle(app.document.querySelector(".primary-home-buttons")).flexDirection === "column");
        assert("Mobile home buttons fit within 375px width",
            ["start-button", "random-button", "new-button", "my-week-button"].every(id => {
                const rect = app.document.getElementById(id).getBoundingClientRect();
                return rect.left >= 0 && rect.right <= 375;
            }));

        click(app, "sign-up-button");
        app.document.getElementById("sign-up-username").value = "MobileUser";
        app.document.getElementById("sign-up-username").dispatchEvent(new app.Event("input", { bubbles: true }));
        app.document.getElementById("sign-up-password").value = "pass";
        submit(app, "sign-up-form");
        assert("Mobile signed-in bar fits cleanly above title",
            app.document.documentElement.scrollWidth <= 375 &&
            app.document.querySelector(".account-bar").getBoundingClientRect().bottom <=
            app.document.getElementById("page-title").getBoundingClientRect().top);

        click(app, "new-button");
        assert("Mobile New workout form is scrollable and fits viewport",
            app.getComputedStyle(app.document.getElementById("new-workout-form")).overflowY === "auto" &&
            app.document.getElementById("new-workout-form").getBoundingClientRect().width <= 375);
        click(app, "back-button");

        click(app, "my-week-button");
        assert("Mobile calendar hides 3-column headers and stacks days vertically",
            app.getComputedStyle(app.document.querySelector(".calendar-header")).display === "none" &&
            app.getComputedStyle(app.document.querySelector(".calendar-days")).flexDirection === "column");
        assert("Mobile calendar has data-day attributes for all 7 days and no horizontal overflow",
            getDayColumns(app).map(d => d.dataset.day).join("|") === "Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday" &&
            app.document.getElementById("calendar-page").scrollWidth <= 375);

        getDayColumns(app)[0].querySelector(".calendar-add").click();
        const mobileSearchRect = app.document.getElementById("search-window").getBoundingClientRect();
        assert("Mobile search window opens as a full-width bottom sheet",
            visible(app, "search-window") &&
            mobileSearchRect.width >= 373 &&
            Math.abs(mobileSearchRect.bottom - 667) <= 2);

        click(app, "type-button");
        click(app, "cardio-button");
        assert("Back button stays layered above mobile bottom sheet",
            Number(app.getComputedStyle(app.document.getElementById("back-button")).zIndex) >
            Number(app.getComputedStyle(app.document.getElementById("search-window")).zIndex));

        app.document.querySelectorAll("#search-window .workout-card")[0].click();
        assert("Selecting workout from mobile bottom sheet adds it to Monday",
            !visible(app, "search-window") && getDayWorkoutNames(app, 0).length === 1);

        frame.style.width = "";
        frame.style.height = "";
        await resetApp();
        summary.textContent = `${passed} passed, ${failed} failed, ${passed + failed} total`;
    }

    run().catch(error => {
        addResult("Test harness ran without errors", false, error.stack || error.message);
        summary.textContent = `${passed} passed, ${failed} failed, ${passed + failed + 1} total`;
    });
})();
