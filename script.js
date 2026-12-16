const startButton = document.getElementById("start-button");
const randomButton = document.getElementById("random-button");
const newButton = document.getElementById("new-button");
const homeButtons = document.getElementById("home-buttons");
const randomWorkoutBox = document.getElementById("random-workout-box");
const newWorkoutForm = document.getElementById("new-workout-form");
const workoutNameInput = document.getElementById("workout-name");
const workoutDescriptionInput = document.getElementById("workout-description-input");
const workoutLocationSelect = document.getElementById("workout-location");
const workoutIntensitySelect = document.getElementById("workout-intensity");
const workoutDurationSelect = document.getElementById("workout-duration");
const pageTitle = document.getElementById("page-title");
const filterButtons = document.getElementById("filter-buttons");
const typeButton = document.getElementById("type-button");
const intensityButton = document.getElementById("intensity-button");
const locationButton = document.getElementById("location-button");
const typeButtons = document.getElementById("type-buttons");
const intensityButtons = document.getElementById("intensity-buttons");
const locationButtons = document.getElementById("location-buttons");
const workoutPage = document.getElementById("workout-page");
const workoutTitle = document.getElementById("workout-title");
const workoutGrid = document.getElementById("workout-grid");
const workoutDetail = document.getElementById("workout-detail");
const workoutInfo = document.getElementById("workout-info");
const workoutDescription = document.getElementById("workout-description");
const backButton = document.getElementById("back-button");
const signUpButton = document.getElementById("sign-up-button");
const signInButton = document.getElementById("sign-in-button");
const accountActions = document.getElementById("account-actions");
const signedInActions = document.getElementById("signed-in-actions");
const welcomeMessage = document.getElementById("welcome-message");
const exportAccountButton = document.getElementById("export-account-button");
const signOutButton = document.getElementById("sign-out-button");
const signUpForm = document.getElementById("sign-up-form");
const signUpUsername = document.getElementById("sign-up-username");
const signUpPassword = document.getElementById("sign-up-password");
const signUpError = document.getElementById("sign-up-error");
const signInForm = document.getElementById("sign-in-form");
const signInUsername = document.getElementById("sign-in-username");
const signInPassword = document.getElementById("sign-in-password");
const signInError = document.getElementById("sign-in-error");
const signInNotice = document.getElementById("sign-in-notice");
const openImportButton = document.getElementById("open-import-button");
const myWeekButton = document.getElementById("my-week-button");
const calendarPage = document.getElementById("calendar-page");
const clearWeekButton = document.getElementById("clear-week-button");
const searchWindow = document.getElementById("search-window");
const searchWindowContent = document.getElementById("search-window-content");
const searchWindowTitle = document.getElementById("search-window-title");
const confirmModal = document.getElementById("confirm-modal");
const confirmMessage = document.getElementById("confirm-message");
const confirmCancelButton = document.getElementById("confirm-cancel-button");
const confirmDeleteButton = document.getElementById("confirm-delete-button");
const transferModal = document.getElementById("transfer-modal");
const transferTitle = document.getElementById("transfer-title");
const transferDescription = document.getElementById("transfer-description");
const exportSection = document.getElementById("export-section");
const exportAccountData = document.getElementById("export-account-data");
const copyExportButton = document.getElementById("copy-export-button");
const downloadExportButton = document.getElementById("download-export-button");
const importSection = document.getElementById("import-section");
const importAccountFile = document.getElementById("import-account-file");
const importAccountData = document.getElementById("import-account-data");
const importAccountSubmit = document.getElementById("import-account-submit");
const transferStatus = document.getElementById("transfer-status");
const transferCloseButton = document.getElementById("transfer-close-button");

const WEEK_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function createEmptyWeekPlan() {
    const plan = {};
    WEEK_DAYS.forEach(dayName => {
        plan[dayName] = [];
    });
    return plan;
}

const calendarWorkouts = createEmptyWeekPlan();

let activeWorkoutTitle = "";
let activeWorkoutData = null;
let activeIntensityPredicate = null;
let activeLocationPredicate = null;
let pageHistory = ["home"];
let activeUsername = localStorage.getItem("winterArcActiveUser") || null;
let selectedRandomWorkout = null;
let selectedRandomColor = "#ef4444";
let pendingConfirmAction = null;

const searchWindowElements = [
    filterButtons,
    typeButtons,
    intensityButtons,
    locationButtons,
    workoutPage,
    workoutDetail
];

function createWorkoutProxy(initialData) {
    return new Proxy(initialData, {
        set(target, property, value, receiver) {
            const result = Reflect.set(target, property, value, receiver);
            refreshActivePage();
            return result;
        }
    });
}

const cardioData = createWorkoutProxy([
    { name: "Tempo Runs", type: "Cardio", location: "Track", duration: 30, intensity: 10, description: "Tempo Runs is a high intensity sprinting workout designed to train speed and endurance. First, warmup with a one mile jog followed by dynamic stretching. Then, complete a one mile tempo run (sprint the straight sections of the track and jog/walk the curves). Finally, cool down with static stretches." },
    { name: "Two Mile Jog", type: "Cardio", location: "Track", duration: 30, intensity: 5, description: "Complete a relaxed two mile jog around the track. Start with a few minutes of easy walking, then jog at a comfortable pace until you have completed eight laps. Finish with walking and light stretching to cool down." },
    { name: "Manchesters", type: "Cardio", location: "Muir Field", duration: 20, intensity: 9, description: "Complete 8 full field sprints. After each sprint, walk back halfway and jog back for the second half. Take a 30 second standing rest between sprints." },
    { name: "Everton 30s", type: "Cardio", location: "Muir Field", duration: 25, intensity: 9, description: "Complete 3 sets of this drill: sprint 30 yards and back, rest for 15 seconds, and repeat for 7 reps." },
    { name: "Elliptical", type: "Cardio", location: "Gym", duration: 30, intensity: 6, description: "Use the elliptical for 30 minutes at a steady, moderate effort." },
    { name: "Stationary Bike", type: "Cardio", location: "Gym", duration: 30, intensity: 6, description: "Ride a stationary bike for 30 minutes at a steady, moderate effort." },
    { name: "Moderate Walk", type: "Cardio", location: "Location Flexible", duration: 30, intensity: 4, description: "Take a 30 minute moderate walk at a comfortable pace that raises your heart rate while allowing you to speak comfortably." }
]);

const plyoData = createWorkoutProxy([
    { name: "Plyos BodyWeight", type: "Plyometrics", location: "Location Flexible", duration: 30, intensity: 9, description: "Complete 3 sets of 10 reps for each exercise: nordic hamstring curls, box jumps, squat jumps, split squat switch jumps, and kneel-to-squat." },
    { name: "Plyos Gym Weights", type: "Plyometrics", location: "Gym", duration: 30, intensity: 9, description: "Complete 3 sets of 10 reps for each exercise. Lift each leg quickly and slowly lower it. Perform back squats with resistance bands, use the hamstring curl machine at low weight and lift quickly while lowering slowly, complete Bulgarian split squats with speed, and finish with calf raises using free weights." }
]);

const strengthData = createWorkoutProxy([
    { name: "Leg Day", type: "Strength", location: "Gym", duration: 45, intensity: 8, description: "Complete 3 sets of 6 reps for each exercise: leg press, leg lift, hamstring curl, split squat with free weights, and calf raise with free weights." },
    { name: "Arm Day", type: "Strength", location: "Gym", duration: 45, intensity: 8, description: "Complete chest press, shoulder press, lat pulldown, row, and biceps curls using gym machines or free weights. Perform 3 sets of 8 to 12 reps for each exercise." },
    { name: "Body Weight Strength", type: "Strength", location: "Location Flexible", duration: 30, intensity: 7, description: "Hold each exercise for 1 to 5 minutes: plank, wall sit, and boat pose. Then complete 2 sets of 10 reps each of pushups, leg raises, jump squats, and dips." }
]);

const recoveryData = createWorkoutProxy([
    { name: "Light Walk", type: "Recovery", location: "Location Flexible", duration: 30, intensity: 2, description: "Take a relaxed 30 minute walk at an easy pace to promote active recovery." },
    { name: "Light Jog", type: "Recovery", location: "Location Flexible", duration: 30, intensity: 3, description: "Jog easily for 30 minutes at a conversational pace. Keep the effort light and stop for walking breaks if needed." },
    { name: "Light Cardio Machines", type: "Recovery", location: "Gym", duration: 30, intensity: 3, description: "Use cardio machines for 30 minutes at a light, easy pace. Alternating between machines is optional." },
    { name: "Soccer Juggling", type: "Recovery", location: "Muir Field", duration: 30, intensity: 3, description: "Spend 30 minutes practicing soccer juggling. Keep a relaxed pace and focus on controlled touches with the feet, thighs, and head." },
    { name: "Shots on Goal", type: "Recovery", location: "Muir Field", duration: 30, intensity: 4, description: "Spend 30 minutes taking shots on goal at a controlled pace, emphasizing technique and accuracy rather than high intensity." }
]);

const customData = createWorkoutProxy([]);

window.cardioData = cardioData;
window.plyoData = plyoData;
window.strengthData = strengthData;
window.recoveryData = recoveryData;
window.customData = customData;

function getAllWorkoutData() {
    return [...cardioData, ...plyoData, ...strengthData, ...recoveryData, ...customData];
}

const rainbowColors = [
    "#ef4444", "#f97316", "#eab308", "#22c55e",
    "#3b82f6", "#6366f1", "#a855f7"
];

for (let intensity = 1; intensity <= 10; intensity += 1) {
    const option = document.createElement("option");
    option.value = String(intensity);
    option.textContent = String(intensity);
    workoutIntensitySelect.appendChild(option);
}

for (let duration = 15; duration < 200; duration += 15) {
    const option = document.createElement("option");
    option.value = String(duration);
    option.textContent = `${duration} min`;
    workoutDurationSelect.appendChild(option);
}

function pushPage(page) {
    pageHistory.push(page);
    backButton.hidden = pageHistory.length <= 1;
}

function hideFilterViews() {
    filterButtons.hidden = true;
    typeButtons.hidden = true;
    intensityButtons.hidden = true;
    locationButtons.hidden = true;
    workoutPage.hidden = true;
    workoutDetail.hidden = true;
    randomWorkoutBox.hidden = true;
    newWorkoutForm.hidden = true;
    signUpForm.hidden = true;
    signInForm.hidden = true;
    calendarPage.hidden = true;
}

function showHome() {
    pageTitle.textContent = "Winter Arc Workouts";
    pageTitle.hidden = false;
    homeButtons.hidden = false;
    hideFilterViews();
    backButton.hidden = true;
    activeIntensityPredicate = null;
    activeLocationPredicate = null;

    if (activeUsername) {
        showSignedIn(activeUsername);
    } else {
        updateAccountBar();
    }
}

function showSort() {
    pageTitle.textContent = "Sort by:";
    pageTitle.hidden = false;
    homeButtons.hidden = true;
    filterButtons.hidden = false;
    typeButtons.hidden = true;
    intensityButtons.hidden = true;
    locationButtons.hidden = true;
    workoutPage.hidden = true;
    workoutDetail.hidden = true;
    randomWorkoutBox.hidden = true;
    newWorkoutForm.hidden = true;
    calendarPage.hidden = true;
    backButton.hidden = false;
    activeIntensityPredicate = null;
    activeLocationPredicate = null;
    updateAccountBar();
}

function showTypes() {
    pageTitle.textContent = "Sort by:";
    pageTitle.hidden = false;
    homeButtons.hidden = true;
    filterButtons.hidden = true;
    typeButtons.hidden = false;
    intensityButtons.hidden = true;
    locationButtons.hidden = true;
    workoutPage.hidden = true;
    workoutDetail.hidden = true;
    randomWorkoutBox.hidden = true;
    newWorkoutForm.hidden = true;
    activeIntensityPredicate = null;
    activeLocationPredicate = null;
}

function showIntensities() {
    pageTitle.textContent = "Sort by:";
    pageTitle.hidden = false;
    homeButtons.hidden = true;
    filterButtons.hidden = true;
    typeButtons.hidden = true;
    intensityButtons.hidden = false;
    locationButtons.hidden = true;
    workoutPage.hidden = true;
    workoutDetail.hidden = true;
    randomWorkoutBox.hidden = true;
    newWorkoutForm.hidden = true;
    activeIntensityPredicate = null;
    activeLocationPredicate = null;
}

function showLocations() {
    pageTitle.textContent = "Sort by:";
    pageTitle.hidden = false;
    homeButtons.hidden = true;
    filterButtons.hidden = true;
    typeButtons.hidden = true;
    intensityButtons.hidden = true;
    locationButtons.hidden = false;
    workoutPage.hidden = true;
    workoutDetail.hidden = true;
    randomWorkoutBox.hidden = true;
    newWorkoutForm.hidden = true;
    activeIntensityPredicate = null;
    activeLocationPredicate = null;
}

function showNewWorkoutForm() {
    pageTitle.hidden = true;
    homeButtons.hidden = true;
    hideFilterViews();
    newWorkoutForm.hidden = false;
    backButton.hidden = false;
    updateAccountBar();
}

function renderWorkoutCards(title, workoutData) {
    activeWorkoutTitle = title;
    pageTitle.hidden = true;
    homeButtons.hidden = true;
    filterButtons.hidden = true;
    typeButtons.hidden = true;
    intensityButtons.hidden = true;
    locationButtons.hidden = true;
    workoutDetail.hidden = true;
    randomWorkoutBox.hidden = true;
    workoutTitle.textContent = title;
    workoutGrid.replaceChildren();

    workoutData.forEach((workout, index) => {
        const card = document.createElement("button");
        card.className = "workout-card";
        card.style.backgroundColor = rainbowColors[index % rainbowColors.length];
        card.textContent = workout.name;
        card.addEventListener("click", () => {
            if (!searchWindow.hidden) {
                addWorkoutToCalendarDay(workout);
                closeSearchWindow();
            } else {
                renderWorkoutDetail(workout);
                pushPage("detail:" + workout.name);
            }
        });
        workoutGrid.appendChild(card);
    });

    workoutPage.hidden = false;
    backButton.hidden = false;
}

function renderWorkoutDetail(workout) {
    workoutPage.hidden = true;
    workoutDetail.hidden = false;
    randomWorkoutBox.hidden = true;
    pageTitle.hidden = true;
    workoutInfo.textContent = `${workout.name} — ${workout.type} | ${workout.location} | ${workout.duration} min | Intensity ${workout.intensity}/10`;
    workoutDescription.textContent = workout.description;
}

function renderWorkoutType(title, workoutData) {
    activeWorkoutData = workoutData;
    activeIntensityPredicate = null;
    activeLocationPredicate = null;
    renderWorkoutCards(title, workoutData);
}

function renderIntensity(title, predicate) {
    activeWorkoutData = null;
    activeIntensityPredicate = predicate;
    activeLocationPredicate = null;
    renderWorkoutCards(title, getAllWorkoutData().filter(predicate));
}

function renderLocation(title, predicate) {
    activeWorkoutData = null;
    activeIntensityPredicate = null;
    activeLocationPredicate = predicate;
    renderWorkoutCards(title, getAllWorkoutData().filter(predicate));
}

function refreshActivePage() {
    if (!workoutDetail.hidden) return;
    if (workoutPage.hidden) return;
    if (activeIntensityPredicate) {
        renderWorkoutCards(activeWorkoutTitle, getAllWorkoutData().filter(activeIntensityPredicate));
    } else if (activeLocationPredicate) {
        renderWorkoutCards(activeWorkoutTitle, getAllWorkoutData().filter(activeLocationPredicate));
    } else if (activeWorkoutData) {
        renderWorkoutCards(activeWorkoutTitle, activeWorkoutData);
    }
}

function showRandomWorkout() {
    pageTitle.hidden = true;
    homeButtons.hidden = true;
    hideFilterViews();
    backButton.hidden = false;
    updateAccountBar();

    randomWorkoutBox.hidden = false;
    randomWorkoutBox.textContent = "";
    randomWorkoutBox.style.backgroundColor = "#ef4444";
    randomWorkoutBox.disabled = true;

    const steps = rainbowColors.length * 3;
    let step = 0;
    let selectedWorkout = null;

    const animation = window.setInterval(() => {
        randomWorkoutBox.style.backgroundColor = rainbowColors[step % rainbowColors.length];
        step += 1;

        if (step >= steps) {
            window.clearInterval(animation);

            const workouts = getAllWorkoutData();
            selectedRandomWorkout = workouts[Math.floor(Math.random() * workouts.length)];
            selectedRandomColor = rainbowColors[Math.floor(Math.random() * rainbowColors.length)];
            randomWorkoutBox.style.backgroundColor = selectedRandomColor;
            randomWorkoutBox.textContent = selectedRandomWorkout.name;
            randomWorkoutBox.disabled = false;
        }
    }, 100);

    randomWorkoutBox.onclick = () => {
        if (!selectedRandomWorkout) return;
        renderWorkoutDetail(selectedRandomWorkout);
        pushPage("detail:" + selectedRandomWorkout.name);
    };
}

function getSavedAccounts() {
    try {
        const accounts = JSON.parse(localStorage.getItem("winterArcAccounts") || "{}");
        return accounts && typeof accounts === "object" && !Array.isArray(accounts) ? accounts : {};
    } catch (error) {
        return {};
    }
}

function getAccount(accounts, username) {
    if (!username || !Object.prototype.hasOwnProperty.call(accounts, username)) {
        return null;
    }
    const account = accounts[username];
    return account && typeof account === "object" ? account : null;
}

function normalizeWeekPlan(weekPlan) {
    const normalized = createEmptyWeekPlan();
    if (!weekPlan || typeof weekPlan !== "object") return normalized;

    WEEK_DAYS.forEach(dayName => {
        if (Array.isArray(weekPlan[dayName])) {
            normalized[dayName] = weekPlan[dayName]
                .filter(item => item && typeof item.name === "string")
                .map(workout => ({ ...workout }));
        }
    });
    return normalized;
}

function updateAccountBar() {
    if (!calendarPage.hidden) {
        accountActions.hidden = true;
        signedInActions.hidden = true;
        welcomeMessage.hidden = true;
        return;
    }

    const accounts = getSavedAccounts();
    if (activeUsername && getAccount(accounts, activeUsername)) {
        accountActions.hidden = true;
        signedInActions.hidden = false;
        welcomeMessage.hidden = false;
    } else {
        accountActions.hidden = false;
        signedInActions.hidden = true;
        welcomeMessage.hidden = true;
    }
}

function saveAccount(username, password) {
    const accounts = getSavedAccounts();
    const normalizedUsername = username.trim();

    if (!normalizedUsername || !password) return false;

    accounts[normalizedUsername] = {
        password,
        workouts: customData.map(workout => ({ ...workout })),
        weekPlan: normalizeWeekPlan(calendarWorkouts)
    };

    localStorage.setItem("winterArcAccounts", JSON.stringify(accounts));
    return true;
}

function saveActiveAccountWorkouts() {
    if (!activeUsername) return;

    const accounts = getSavedAccounts();
    const account = getAccount(accounts, activeUsername);
    if (!account) return;

    account.workouts = customData.map(workout => ({ ...workout }));
    account.weekPlan = normalizeWeekPlan(calendarWorkouts);
    localStorage.setItem("winterArcAccounts", JSON.stringify(accounts));
}

function showSignedIn(username) {
    const normalizedUsername = typeof username === "string" ? username.trim() : "";
    const accounts = getSavedAccounts();
    const account = getAccount(accounts, normalizedUsername);

    if (!account) {
        activeUsername = null;
        localStorage.removeItem("winterArcActiveUser");
        updateAccountBar();
        return false;
    }

    activeUsername = normalizedUsername;
    localStorage.setItem("winterArcActiveUser", normalizedUsername);

    welcomeMessage.textContent = `Welcome ${normalizedUsername}`;

    const workouts = Array.isArray(account.workouts)
        ? account.workouts.map(workout => ({ ...workout }))
        : [];
    customData.splice(0, customData.length, ...workouts);

    const restoredWeekPlan = normalizeWeekPlan(account.weekPlan);
    WEEK_DAYS.forEach(dayName => {
        calendarWorkouts[dayName] = restoredWeekPlan[dayName];
    });
    renderCalendarWorkouts();

    updateAccountBar();
    return true;
}

function signOut() {
    saveActiveAccountWorkouts();
    activeUsername = null;
    localStorage.removeItem("winterArcActiveUser");

    customData.splice(0, customData.length);
    WEEK_DAYS.forEach(dayName => {
        calendarWorkouts[dayName] = [];
    });
    renderCalendarWorkouts();

    closeSearchWindow();
    closeConfirmModal();
    closeTransferModal();
    pageHistory = ["home"];
    showHome();
}

function clearSignUpError() {
    signUpError.hidden = true;
    signUpError.textContent = "";
    signUpUsername.classList.remove("invalid");
    signUpPassword.classList.remove("invalid");
    signUpUsername.setCustomValidity("");
}

function showSignUpPage() {
    pageTitle.hidden = true;
    homeButtons.hidden = true;
    hideFilterViews();
    signUpForm.reset();
    clearSignUpError();
    signUpForm.hidden = false;
    backButton.hidden = false;
    updateAccountBar();
}

function clearSignInError() {
    signInError.hidden = true;
    signInUsername.classList.remove("invalid");
    signInPassword.classList.remove("invalid");
}

function showSignInPage(preserveNotice = false) {
    pageTitle.hidden = true;
    homeButtons.hidden = true;
    hideFilterViews();
    signInForm.reset();
    clearSignInError();
    if (!preserveNotice) {
        signInNotice.hidden = true;
        signInNotice.textContent = "";
    }
    signInForm.hidden = false;
    backButton.hidden = false;
    updateAccountBar();
}

signUpUsername.addEventListener("input", () => {
    const username = signUpUsername.value.trim();
    const accounts = getSavedAccounts();
    const isTaken = username.length > 0 && Boolean(getAccount(accounts, username));
    signUpUsername.classList.toggle("invalid", isTaken);
    signUpUsername.setCustomValidity(isTaken ? "Username is already taken" : "");
    if (isTaken) {
        signUpError.textContent = "Username is already taken";
        signUpError.hidden = false;
    } else {
        signUpError.hidden = true;
        signUpError.textContent = "";
    }
});

signUpPassword.addEventListener("input", () => {
    signUpPassword.classList.remove("invalid");
    if (!signUpUsername.validity.customError) {
        signUpError.hidden = true;
        signUpError.textContent = "";
    }
});

signInUsername.addEventListener("input", clearSignInError);
signInPassword.addEventListener("input", clearSignInError);

startButton.addEventListener("click", () => { showSort(); pushPage("sort"); });
randomButton.addEventListener("click", () => {
    showRandomWorkout();
    pushPage("Random");
});
typeButton.addEventListener("click", () => {
    if (!searchWindow.hidden) {
        searchWindowTitle.textContent = "Sort by:";
        filterButtons.hidden = true;
        typeButtons.hidden = false;
        intensityButtons.hidden = true;
        locationButtons.hidden = true;
        pushSearchWindowPage("types");
    } else {
        showTypes();
        pushPage("types");
    }
});
intensityButton.addEventListener("click", () => {
    if (!searchWindow.hidden) {
        searchWindowTitle.textContent = "Sort by:";
        filterButtons.hidden = true;
        typeButtons.hidden = true;
        intensityButtons.hidden = false;
        locationButtons.hidden = true;
        pushSearchWindowPage("intensities");
    } else {
        showIntensities();
        pushPage("intensities");
    }
});
locationButton.addEventListener("click", () => {
    if (!searchWindow.hidden) {
        searchWindowTitle.textContent = "Sort by:";
        filterButtons.hidden = true;
        typeButtons.hidden = true;
        intensityButtons.hidden = true;
        locationButtons.hidden = false;
        pushSearchWindowPage("locations");
    } else {
        showLocations();
        pushPage("locations");
    }
});

document.getElementById("cardio-button").addEventListener("click", () => {
    if (!searchWindow.hidden) {
        renderWorkoutCards("Cardio", cardioData);
        pushSearchWindowPage("Cardio");
    } else {
        renderWorkoutType("Cardio", cardioData);
        pushPage("Cardio");
    }
});
document.getElementById("plyo-button").addEventListener("click", () => {
    if (!searchWindow.hidden) {
        renderWorkoutCards("Plyo", plyoData);
        pushSearchWindowPage("Plyo");
    } else {
        renderWorkoutType("Plyo", plyoData);
        pushPage("Plyo");
    }
});
document.getElementById("strength-button").addEventListener("click", () => {
    if (!searchWindow.hidden) {
        renderWorkoutCards("Strength", strengthData);
        pushSearchWindowPage("Strength");
    } else {
        renderWorkoutType("Strength", strengthData);
        pushPage("Strength");
    }
});
document.getElementById("recovery-button").addEventListener("click", () => {
    if (!searchWindow.hidden) {
        renderWorkoutCards("Recovery", recoveryData);
        pushSearchWindowPage("Recovery");
    } else {
        renderWorkoutType("Recovery", recoveryData);
        pushPage("Recovery");
    }
});
document.getElementById("custom-button").addEventListener("click", () => {
    if (!searchWindow.hidden) {
        renderWorkoutCards("Custom", customData);
        pushSearchWindowPage("Custom");
    } else {
        renderWorkoutType("Custom", customData);
        pushPage("Custom");
    }
});

document.getElementById("low-button").addEventListener("click", () => {
    const workouts = getAllWorkoutData().filter(workout => workout.intensity <= 3);
    if (!searchWindow.hidden) { renderWorkoutCards("Low Intensity", workouts); pushSearchWindowPage("Low"); }
    else { renderIntensity("Low Intensity", workout => workout.intensity <= 3); pushPage("Low"); }
});
document.getElementById("medium-button").addEventListener("click", () => {
    const workouts = getAllWorkoutData().filter(workout => workout.intensity >= 4 && workout.intensity <= 7);
    if (!searchWindow.hidden) { renderWorkoutCards("Medium Intensity", workouts); pushSearchWindowPage("Medium"); }
    else { renderIntensity("Medium Intensity", workout => workout.intensity >= 4 && workout.intensity <= 7); pushPage("Medium"); }
});
document.getElementById("high-button").addEventListener("click", () => {
    const workouts = getAllWorkoutData().filter(workout => workout.intensity > 7);
    if (!searchWindow.hidden) { renderWorkoutCards("High Intensity", workouts); pushSearchWindowPage("High"); }
    else { renderIntensity("High Intensity", workout => workout.intensity > 7); pushPage("High"); }
});

document.getElementById("muir-field-button").addEventListener("click", () => {
    const workouts = getAllWorkoutData().filter(workout => workout.location === "Muir Field");
    if (!searchWindow.hidden) { renderWorkoutCards("Muir Field", workouts); pushSearchWindowPage("Muir Field"); }
    else { renderLocation("Muir Field", workout => workout.location === "Muir Field"); pushPage("Muir Field"); }
});
document.getElementById("gym-button").addEventListener("click", () => {
    const workouts = getAllWorkoutData().filter(workout => workout.location === "Gym");
    if (!searchWindow.hidden) { renderWorkoutCards("Gym", workouts); pushSearchWindowPage("Gym"); }
    else { renderLocation("Gym", workout => workout.location === "Gym"); pushPage("Gym"); }
});
document.getElementById("track-button").addEventListener("click", () => {
    const workouts = getAllWorkoutData().filter(workout => workout.location === "Track");
    if (!searchWindow.hidden) { renderWorkoutCards("Track", workouts); pushSearchWindowPage("Track"); }
    else { renderLocation("Track", workout => workout.location === "Track"); pushPage("Track"); }
});
document.getElementById("location-flexible-button").addEventListener("click", () => {
    const workouts = getAllWorkoutData().filter(workout => workout.location === "Location Flexible");
    if (!searchWindow.hidden) { renderWorkoutCards("Location Flexible", workouts); pushSearchWindowPage("Location Flexible"); }
    else { renderLocation("Location Flexible", workout => workout.location === "Location Flexible"); pushPage("Location Flexible"); }
});

backButton.addEventListener("click", () => {
    if (!searchWindow.hidden) {
        if (searchWindowHistory.length <= 1) {
            closeSearchWindow();
            return;
        }

        searchWindowHistory.pop();
        restoreSearchWindowPage(searchWindowHistory[searchWindowHistory.length - 1]);
        return;
    }

    if (pageHistory.length <= 1) {
        showHome();
        pageHistory = ["home"];
        return;
    }

    pageHistory.pop();
    const previousPage = pageHistory[pageHistory.length - 1];

    if (previousPage === "home") {
        showHome();
    }
    else if (previousPage === "sort") showSort();
    else if (previousPage === "types") showTypes();
    else if (previousPage === "intensities") showIntensities();
    else if (previousPage === "locations") showLocations();
    else if (previousPage === "Random") {
        if (selectedRandomWorkout) {
            pageTitle.hidden = true;
            homeButtons.hidden = true;
            hideFilterViews();
            randomWorkoutBox.hidden = false;
            randomWorkoutBox.disabled = false;
            randomWorkoutBox.textContent = selectedRandomWorkout.name;
            randomWorkoutBox.style.backgroundColor = selectedRandomColor;
            backButton.hidden = false;
        } else {
            showRandomWorkout();
        }
    }
    else if (previousPage === "New") showNewWorkoutForm();
    else if (previousPage === "Sign Up") showSignUpPage();
    else if (previousPage === "Sign In") showSignInPage();
    else if (previousPage === "My Week") showMyWeek();
    else if (previousPage.startsWith("detail:")) {
        const name = previousPage.slice(7);
        const workout = getAllWorkoutData().find(item => item.name === name);
        if (workout) renderWorkoutDetail(workout);
    } else {
        const workoutPages = { Cardio: cardioData, Plyo: plyoData, Strength: strengthData, Recovery: recoveryData, Custom: customData };
        if (workoutPages[previousPage]) renderWorkoutType(previousPage, workoutPages[previousPage]);
        else if (previousPage === "Low") renderIntensity("Low Intensity", workout => workout.intensity <= 3);
        else if (previousPage === "Medium") renderIntensity("Medium Intensity", workout => workout.intensity >= 4 && workout.intensity <= 7);
        else if (previousPage === "High") renderIntensity("High Intensity", workout => workout.intensity > 7);
        else if (previousPage === "Muir Field") renderLocation("Muir Field", workout => workout.location === "Muir Field");
        else if (previousPage === "Gym") renderLocation("Gym", workout => workout.location === "Gym");
        else if (previousPage === "Track") renderLocation("Track", workout => workout.location === "Track");
        else if (previousPage === "Location Flexible") renderLocation("Location Flexible", workout => workout.location === "Location Flexible");
    }
});

newButton.addEventListener("click", () => {
    showNewWorkoutForm();
    pushPage("New");
});

newWorkoutForm.addEventListener("submit", event => {
    event.preventDefault();

    const workout = {
        name: workoutNameInput.value.trim(),
        type: "Custom",
        location: workoutLocationSelect.value,
        duration: Number(workoutDurationSelect.value),
        intensity: Number(workoutIntensitySelect.value),
        description: workoutDescriptionInput.value.trim()
    };

    customData.push(workout);
    saveActiveAccountWorkouts();
    newWorkoutForm.reset();
    renderWorkoutDetail(workout);
    pushPage("detail:" + workout.name);
});

signUpButton.addEventListener("click", () => {
    showSignUpPage();
    pushPage("Sign Up");
});

signUpForm.addEventListener("submit", event => {
    event.preventDefault();

    const username = signUpUsername.value.trim();
    const password = signUpPassword.value;

    if (!username || !password) {
        signUpUsername.classList.toggle("invalid", !username);
        signUpPassword.classList.toggle("invalid", !password);
        signUpError.textContent = "Please enter a username and password";
        signUpError.hidden = false;
        return;
    }

    const accounts = getSavedAccounts();
    if (getAccount(accounts, username)) {
        signUpUsername.classList.add("invalid");
        signUpUsername.setCustomValidity("Username is already taken");
        signUpError.textContent = "Username is already taken";
        signUpError.hidden = false;
        return;
    }

    if (!saveAccount(username, password)) return;

    signUpForm.reset();
    clearSignUpError();
    showSignedIn(username);
    pageHistory = ["home"];
    showHome();
});

signInButton.addEventListener("click", () => {
    showSignInPage();
    pushPage("Sign In");
});

signInForm.addEventListener("submit", event => {
    event.preventDefault();

    const username = signInUsername.value.trim();
    const password = signInPassword.value;

    if (!username || !password) {
        signInError.textContent = "Wrong username or password";
        signInError.hidden = false;
        signInNotice.hidden = true;
        signInUsername.classList.toggle("invalid", !username);
        signInPassword.classList.toggle("invalid", !password);
        return;
    }

    const accounts = getSavedAccounts();
    const account = getAccount(accounts, username);

    if (account && account.password === password) {
        clearSignInError();
        signInNotice.hidden = true;
        signInForm.reset();
        showSignedIn(username);
        pageHistory = ["home"];
        showHome();
    } else {
        signInError.textContent = "Wrong username or password";
        signInError.hidden = false;
        signInNotice.hidden = true;
        signInUsername.classList.add("invalid");
        signInPassword.classList.add("invalid");
    }
});

signOutButton.addEventListener("click", signOut);

function showMyWeek() {
    pageTitle.hidden = true;
    homeButtons.hidden = true;
    hideFilterViews();
    calendarPage.hidden = false;
    backButton.hidden = false;
    updateAccountBar();
}

myWeekButton.addEventListener("click", () => {
    showMyWeek();
    pushPage("My Week");
});

// Search window functions
let searchWindowHistory = ["search"];

function positionSearchWindow(sourceDay) {
    if (window.innerWidth <= 640) {
        searchWindow.style.left = "";
        searchWindow.style.top = "";
        return;
    }

    const sourceRect = sourceDay.getBoundingClientRect();
    const windowRect = searchWindow.getBoundingClientRect();
    const margin = 16;

    const yPositions = [
        margin,
        Math.max(margin, (window.innerHeight - windowRect.height) / 2),
        Math.max(margin, window.innerHeight - windowRect.height - margin)
    ];
    const xPositions = [
        margin,
        Math.max(margin, (window.innerWidth - windowRect.width) / 2),
        Math.max(margin, window.innerWidth - windowRect.width - margin)
    ];

    const candidates = [];
    yPositions.forEach(top => {
        xPositions.forEach(left => candidates.push({ left, top }));
    });

    const position = candidates.find(candidate => {
        const left = Math.max(margin, Math.min(candidate.left, window.innerWidth - windowRect.width - margin));
        const top = Math.max(margin, Math.min(candidate.top, window.innerHeight - windowRect.height - margin));

        return left + windowRect.width <= sourceRect.left ||
            left >= sourceRect.right ||
            top + windowRect.height <= sourceRect.top ||
            top >= sourceRect.bottom;
    }) || candidates[0];

    searchWindow.style.left = `${Math.max(margin, Math.min(position.left, window.innerWidth - windowRect.width - margin))}px`;
    searchWindow.style.top = `${Math.max(margin, Math.min(position.top, window.innerHeight - windowRect.height - margin))}px`;
}

function closeSearchWindow() {
    if (searchWindow.hidden) return;

    searchWindow.hidden = true;
    searchWindowElements.forEach(element => {
        document.querySelector("main.app").appendChild(element);
        element.hidden = true;
    });
    backButton.hidden = false;
}

function openSearchWindow(sourceDay) {
    if (!searchWindow.hidden) {
        closeSearchWindow();
        return;
    }

    searchWindow.hidden = false;
    searchWindowContent.replaceChildren();

    searchWindowContent.appendChild(filterButtons);
    searchWindowContent.appendChild(typeButtons);
    searchWindowContent.appendChild(intensityButtons);
    searchWindowContent.appendChild(locationButtons);
    searchWindowContent.appendChild(workoutPage);
    searchWindowContent.appendChild(workoutDetail);

    searchWindowHistory = ["search"];
    showSearchWindowInitial();

    positionSearchWindow(sourceDay);
}

function showSearchWindowInitial() {
    searchWindowTitle.textContent = "Sort by:";
    filterButtons.hidden = false;
    typeButtons.hidden = true;
    intensityButtons.hidden = true;
    locationButtons.hidden = true;
    workoutPage.hidden = true;
    workoutDetail.hidden = true;
    backButton.hidden = true;
}

function pushSearchWindowPage(page) {
    searchWindowHistory.push(page);
    backButton.hidden = false;
}

function restoreSearchWindowPage(page) {
    if (page === "search") {
        showSearchWindowInitial();
        return;
    }

    if (page === "types") {
        filterButtons.hidden = true;
        typeButtons.hidden = false;
        intensityButtons.hidden = true;
        locationButtons.hidden = true;
        workoutPage.hidden = true;
        workoutDetail.hidden = true;
    } else if (page === "intensities") {
        filterButtons.hidden = true;
        typeButtons.hidden = true;
        intensityButtons.hidden = false;
        locationButtons.hidden = true;
        workoutPage.hidden = true;
        workoutDetail.hidden = true;
    } else if (page === "locations") {
        filterButtons.hidden = true;
        typeButtons.hidden = true;
        intensityButtons.hidden = true;
        locationButtons.hidden = false;
        workoutPage.hidden = true;
        workoutDetail.hidden = true;
    } else {
        const workoutPages = { Cardio: cardioData, Plyo: plyoData, Strength: strengthData, Recovery: recoveryData, Custom: customData };
        if (workoutPages[page]) renderWorkoutCards(page, workoutPages[page]);
        else if (page === "Low") renderWorkoutCards("Low Intensity", getAllWorkoutData().filter(workout => workout.intensity <= 3));
        else if (page === "Medium") renderWorkoutCards("Medium Intensity", getAllWorkoutData().filter(workout => workout.intensity >= 4 && workout.intensity <= 7));
        else if (page === "High") renderWorkoutCards("High Intensity", getAllWorkoutData().filter(workout => workout.intensity > 7));
        else if (page === "Muir Field") renderWorkoutCards("Muir Field", getAllWorkoutData().filter(workout => workout.location === "Muir Field"));
        else if (page === "Gym") renderWorkoutCards("Gym", getAllWorkoutData().filter(workout => workout.location === "Gym"));
        else if (page === "Track") renderWorkoutCards("Track", getAllWorkoutData().filter(workout => workout.location === "Track"));
        else if (page === "Location Flexible") renderWorkoutCards("Location Flexible", getAllWorkoutData().filter(workout => workout.location === "Location Flexible"));
    }

    backButton.hidden = false;
}

let searchWindowSourceDay = null;

const calendarAddButtons = document.querySelectorAll(".calendar-add");
calendarAddButtons.forEach(button => {
    button.addEventListener("click", () => {
        searchWindowSourceDay = button.closest(".calendar-day");
        openSearchWindow(searchWindowSourceDay);
    });
});

window.addEventListener("resize", () => {
    if (!searchWindow.hidden && searchWindowSourceDay) {
        positionSearchWindow(searchWindowSourceDay);
    }
});

document.addEventListener("click", event => {
    if (searchWindow.hidden) return;
    if (searchWindow.contains(event.target)) return;
    if (event.target.closest(".calendar-add")) return;
    if (event.target.closest("#back-button")) return;

    closeSearchWindow();
});

function getSourceDayName(sourceDay) {
    if (!sourceDay) return null;
    const row = sourceDay.closest(".calendar-row");
    if (!row) return null;

    const dayColumns = Array.from(row.querySelectorAll(".calendar-day"));
    const columnIndex = dayColumns.indexOf(sourceDay);
    if (columnIndex < 0) return null;

    const headers = Array.from(row.querySelectorAll(".calendar-header div"));
    return headers[columnIndex]?.textContent || null;
}

function addWorkoutToCalendarDay(workout) {
    const dayName = getSourceDayName(searchWindowSourceDay);
    if (!dayName) return;

    const workoutsForDay = calendarWorkouts[dayName];
    if (workoutsForDay.some(item => item.name === workout.name)) return;

    workoutsForDay.push({ ...workout });
    renderCalendarWorkouts();
    saveActiveAccountWorkouts();
}

function renderCalendarWorkouts() {
    document.querySelectorAll(".calendar-day").forEach(dayColumn => {
        const dayName = getSourceDayName(dayColumn);
        dayColumn.querySelectorAll(".calendar-workout-list").forEach(list => list.remove());

        const workoutsForDay = calendarWorkouts[dayName] || [];
        if (workoutsForDay.length === 0) return;

        const list = document.createElement("div");
        list.className = "calendar-workout-list";

        workoutsForDay.forEach((workout, index) => {
            const box = document.createElement("button");
            box.className = "calendar-workout";
            box.textContent = workout.name;
            box.style.backgroundColor = rainbowColors[index % rainbowColors.length];
            list.appendChild(box);
        });

        dayColumn.appendChild(list);
    });
}

function hasAnyWeekWorkouts() {
    return WEEK_DAYS.some(dayName => calendarWorkouts[dayName].length > 0);
}

function clearCalendarDay(dayName) {
    if (!dayName || !Object.prototype.hasOwnProperty.call(calendarWorkouts, dayName)) return;
    calendarWorkouts[dayName] = [];
    renderCalendarWorkouts();
    saveActiveAccountWorkouts();
}

function clearCalendarWeek() {
    WEEK_DAYS.forEach(dayName => {
        calendarWorkouts[dayName] = [];
    });
    renderCalendarWorkouts();
    saveActiveAccountWorkouts();
}

function openConfirmModal(message, onConfirm) {
    confirmMessage.textContent = message;
    pendingConfirmAction = onConfirm;
    confirmModal.hidden = false;
    confirmCancelButton.focus();
}

function closeConfirmModal() {
    confirmModal.hidden = true;
    pendingConfirmAction = null;
}

confirmCancelButton.addEventListener("click", closeConfirmModal);

confirmDeleteButton.addEventListener("click", () => {
    const action = pendingConfirmAction;
    closeConfirmModal();
    if (typeof action === "function") {
        action();
    }
});

confirmModal.addEventListener("click", event => {
    if (event.target === confirmModal) {
        closeConfirmModal();
    }
});

document.querySelectorAll(".calendar-day-trash").forEach(button => {
    button.addEventListener("click", () => {
        const dayName = getSourceDayName(button.closest(".calendar-day"));
        if (!dayName || calendarWorkouts[dayName].length === 0) return;

        closeSearchWindow();
        openConfirmModal(
            `Are you sure you want to delete all workouts for ${dayName}?`,
            () => clearCalendarDay(dayName)
        );
    });
});

clearWeekButton.addEventListener("click", () => {
    if (!hasAnyWeekWorkouts()) return;

    closeSearchWindow();
    openConfirmModal(
        "Are you sure you want to restart your entire weekly plan? This will delete all workouts for the week.",
        clearCalendarWeek
    );
});

function setTransferStatus(message, isError = false) {
    transferStatus.textContent = message;
    transferStatus.classList.toggle("error", isError);
    transferStatus.hidden = !message;
}

function closeTransferModal() {
    transferModal.hidden = true;
    setTransferStatus("");
}

function buildAccountExportPayload() {
    if (!activeUsername) return null;
    const accounts = getSavedAccounts();
    const account = getAccount(accounts, activeUsername);
    if (!account) return null;

    return {
        app: "WinterArcWorkouts",
        version: 1,
        username: activeUsername,
        password: account.password,
        workouts: customData.map(workout => ({ ...workout })),
        weekPlan: normalizeWeekPlan(calendarWorkouts)
    };
}

function openExportModal() {
    const payload = buildAccountExportPayload();
    if (!payload) return;

    transferTitle.textContent = "Export Account";
    transferDescription.textContent = "Copy this JSON or download the file to transfer your account, custom workouts, and weekly plan to another device.";
    exportAccountData.value = JSON.stringify(payload, null, 2);
    exportSection.hidden = false;
    importSection.hidden = true;
    setTransferStatus("");
    transferModal.hidden = false;
}

function openImportModal() {
    transferTitle.textContent = "Import Account";
    transferDescription.textContent = "Upload an exported .json file or paste exported account JSON from another device.";
    importAccountFile.value = "";
    importAccountData.value = "";
    exportSection.hidden = true;
    importSection.hidden = false;
    setTransferStatus("");
    transferModal.hidden = false;
}

function importAccountFromJson(rawText) {
    let parsed;
    try {
        parsed = JSON.parse(rawText);
    } catch (error) {
        setTransferStatus("Invalid JSON data. Please paste valid exported account JSON.", true);
        return false;
    }

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        setTransferStatus("Invalid account file format.", true);
        return false;
    }

    const username = typeof parsed.username === "string" ? parsed.username.trim() : "";
    const password = typeof parsed.password === "string" ? parsed.password : "";

    if (!username || !password) {
        setTransferStatus("Account data must include a username and password.", true);
        return false;
    }

    const accounts = getSavedAccounts();
    const workouts = Array.isArray(parsed.workouts)
        ? parsed.workouts
            .filter(item => item && typeof item.name === "string")
            .map(workout => ({ ...workout }))
        : [];
    const weekPlan = normalizeWeekPlan(parsed.weekPlan);

    accounts[username] = {
        password,
        workouts,
        weekPlan
    };
    localStorage.setItem("winterArcAccounts", JSON.stringify(accounts));

    closeTransferModal();
    if (signInForm.hidden) {
        showSignInPage(true);
        pushPage("Sign In");
    } else {
        clearSignInError();
    }
    signInUsername.value = username;
    signInPassword.value = "";
    signInNotice.textContent = `Account "${username}" imported! Enter your password to sign in.`;
    signInNotice.hidden = false;
    return true;
}

exportAccountButton.addEventListener("click", openExportModal);
openImportButton.addEventListener("click", openImportModal);
transferCloseButton.addEventListener("click", closeTransferModal);

transferModal.addEventListener("click", event => {
    if (event.target === transferModal) {
        closeTransferModal();
    }
});

copyExportButton.addEventListener("click", async () => {
    try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            await navigator.clipboard.writeText(exportAccountData.value);
        } else {
            exportAccountData.select();
            document.execCommand("copy");
        }
        setTransferStatus("Copied account JSON to clipboard!");
    } catch (error) {
        exportAccountData.select();
        setTransferStatus("Select and copy the JSON above.", true);
    }
});

downloadExportButton.addEventListener("click", () => {
    const payload = buildAccountExportPayload();
    if (!payload) return;

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const safeName = activeUsername.replace(/[^a-z0-9_-]/gi, "_");
    link.href = url;
    link.download = `${safeName || "account"}-winter-arc.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setTransferStatus("Downloaded account JSON file!");
});

importAccountFile.addEventListener("change", () => {
    const file = importAccountFile.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
        importAccountData.value = typeof reader.result === "string" ? reader.result : "";
        setTransferStatus("File loaded. Click Import Account to continue.");
    };
    reader.onerror = () => {
        setTransferStatus("Could not read selected file.", true);
    };
    reader.readAsText(file);
});

importAccountSubmit.addEventListener("click", () => {
    importAccountFromJson(importAccountData.value);
});

document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (!confirmModal.hidden) {
        closeConfirmModal();
    } else if (!transferModal.hidden) {
        closeTransferModal();
    } else if (!searchWindow.hidden) {
        closeSearchWindow();
    }
});

// Initialize signed-in view synchronously if applicable
if (activeUsername) {
    showSignedIn(activeUsername);
} else {
    updateAccountBar();
}
