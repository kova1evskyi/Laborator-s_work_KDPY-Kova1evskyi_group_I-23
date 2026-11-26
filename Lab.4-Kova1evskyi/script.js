
document.addEventListener("DOMContentLoaded", () => {
    initReviews();
    initPricingCalculator();
    initCountdown();
    initFAQ();
    initRegistrationForm();
});

async function initReviews() {
    const reviewText = document.getElementById("reviewText");
    const reviewAuthor = document.getElementById("reviewAuthor");
    const reviewDate = document.getElementById("reviewDate");
    const reviewAvatar = document.getElementById("reviewAvatar");
    const reviewRating = document.getElementById("reviewRating");
    const reviewDots = document.getElementById("reviewDots");

    let reviews = [];
    let currentIndex = 0;
    let autoPlay;

    try {
        const response = await fetch("reviews.json");

        if (!response.ok) {
            throw new Error("Не вдалося завантажити reviews.json");
        }

        reviews = await response.json();

        if (!Array.isArray(reviews) || reviews.length === 0) {
            throw new Error("Список відгуків порожній.");
        }

        showReview();
        createDots();
        startAutoPlay();

    } catch (error) {
        reviewText.textContent =
            "Не вдалося завантажити відгуки. Перевірте reviews.json.";

        console.error("Помилка Fetch API:", error);
    }

    function showReview() {
        const review = reviews[currentIndex];

        reviewText.textContent = "«" + review.text + "»";
        reviewAuthor.textContent = review.author;
        reviewDate.textContent = review.date;
        reviewAvatar.src = review.avatar;

        reviewRating.textContent =
            "★".repeat(review.rating) +
            "☆".repeat(5 - review.rating);

        reviewRating.setAttribute(
            "aria-label",
            "Рейтинг: " + review.rating + " із 5"
        );

        reviewDots.querySelectorAll(".review-dot").forEach((dot, index) => {
            dot.classList.toggle("active", index === currentIndex);
        });
    }

    function createDots() {
        reviewDots.innerHTML = "";

        reviews.forEach((review, index) => {
            const dot = document.createElement("button");

            dot.type = "button";
            dot.className = "review-dot";
            dot.setAttribute("aria-label", "Відкрити відгук " + (index + 1));

            dot.addEventListener("click", () => {
                currentIndex = index;
                showReview();
                restartAutoPlay();
            });

            reviewDots.appendChild(dot);
        });

        showReview();
    }

    function nextReview() {
        currentIndex++;

        if (currentIndex >= reviews.length) {
            currentIndex = 0;
        }

        showReview();
    }

    function previousReview() {
        currentIndex--;

        if (currentIndex < 0) {
            currentIndex = reviews.length - 1;
        }

        showReview();
    }

    function startAutoPlay() {
        autoPlay = setInterval(nextReview, 5000);
    }

    function restartAutoPlay() {
        clearInterval(autoPlay);
        startAutoPlay();
    }

    document.getElementById("reviewNext").addEventListener("click", () => {
        nextReview();
        restartAutoPlay();
    });

    document.getElementById("reviewPrev").addEventListener("click", () => {
        previousReview();
        restartAutoPlay();
    });
}

function initPricingCalculator() {
    const planSelect = document.getElementById("planSelect");
    const billingSelect = document.getElementById("billingSelect");

    const priceOutput = document.getElementById("calculatedPrice");
    const savingOutput = document.getElementById("calculatedSaving");

    const prices = {
        pro: 199,
        elite: 349
    };

    function calculatePrice() {
        const selectedPlan = planSelect.value;
        const selectedPeriod = billingSelect.value;

        const monthlyPrice = prices[selectedPlan];

        let totalPrice;
        let saving;

        if (selectedPeriod === "year") {
            const fullPrice = monthlyPrice * 12;

            totalPrice = Math.round(fullPrice * 0.8);
            saving = fullPrice - totalPrice;

            priceOutput.textContent = totalPrice + " ₴ / рік";
            savingOutput.textContent = "Ваша економія: " + saving + " ₴";
        } else {
            totalPrice = monthlyPrice;

            priceOutput.textContent = totalPrice + " ₴ / місяць";
            savingOutput.textContent = "Оплата щомісяця";
        }
    }

    planSelect.addEventListener("change", calculatePrice);
    billingSelect.addEventListener("change", calculatePrice);

    calculatePrice();
}

function initCountdown() {
    const deadline = new Date("2026-12-31T23:59:59").getTime();

    const daysElement = document.getElementById("days");
    const hoursElement = document.getElementById("hours");
    const minutesElement = document.getElementById("minutes");
    const secondsElement = document.getElementById("seconds");

    const message = document.getElementById("countdownMessage");

    let timer;

    function updateCountdown() {
        const now = Date.now();
        const difference = deadline - now;

        if (difference <= 0) {
            daysElement.textContent = "00";
            hoursElement.textContent = "00";
            minutesElement.textContent = "00";
            secondsElement.textContent = "00";

            message.textContent = "Акція завершилася!";

            clearInterval(timer);
            return;
        }

        const days = Math.floor(
            difference / (1000 * 60 * 60 * 24)
        );

        const hours = Math.floor(
            (difference / (1000 * 60 * 60)) % 24
        );

        const minutes = Math.floor(
            (difference / (1000 * 60)) % 60
        );

        const seconds = Math.floor(
            (difference / 1000) % 60
        );

        daysElement.textContent = String(days).padStart(2, "0");
        hoursElement.textContent = String(hours).padStart(2, "0");
        minutesElement.textContent = String(minutes).padStart(2, "0");
        secondsElement.textContent = String(seconds).padStart(2, "0");
    }

    updateCountdown();
    timer = setInterval(updateCountdown, 1000);
}

function initFAQ() {
    const questions = document.querySelectorAll(".faq-question");

    questions.forEach((question) => {
        question.addEventListener("click", () => {
            const currentItem = question.closest(".faq-item");
            const isOpen = currentItem.classList.contains("open");

            document.querySelectorAll(".faq-item").forEach((item) => {
                item.classList.remove("open");

                item.querySelector(".faq-question")
                    .setAttribute("aria-expanded", "false");
            });

            if (!isOpen) {
                currentItem.classList.add("open");
                question.setAttribute("aria-expanded", "true");
            }
        });
    });
}

function initRegistrationForm() {
    const form = document.getElementById("registrationForm");

    const emailInput = document.getElementById("registerEmail");
    const termsCheck = document.getElementById("termsCheck");

    const emailError = document.getElementById("emailError");
    const termsError = document.getElementById("termsError");
    const formMessage = document.getElementById("formMessage");

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        let isValid = true;

        emailError.textContent = "";
        termsError.textContent = "";
        formMessage.textContent = "";
        formMessage.className = "form-message";

        emailInput.classList.remove("invalid");

        const email = emailInput.value.trim();

        if (!emailPattern.test(email)) {
            emailError.textContent =
                "Введіть коректну адресу електронної пошти.";

            emailInput.classList.add("invalid");
            isValid = false;
        }

        if (!termsCheck.checked) {
            termsError.textContent =
                "Потрібно погодитися з умовами використання.";

            isValid = false;
        }

        if (!isValid) {
            formMessage.textContent =
                "Перевірте правильність заповнення форми.";

            formMessage.classList.add("error");
            return;
        }

        const registrationData = {
            email: email,
            agreedToTerms: termsCheck.checked,
            date: new Date().toLocaleString("uk-UA")
        };

        const jsonData = JSON.stringify(registrationData, null, 2);

        console.log("Дані реєстрації:");
        console.log(jsonData);

        formMessage.textContent =
            "Дякуємо! Ви успішно зареєструвалися в PulseFit!";

        formMessage.classList.add("success");

        form.reset();
    });
}
