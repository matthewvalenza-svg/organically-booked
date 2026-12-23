
const menuButton = document.getElementById("menu-button");
const navigation = document.getElementById("navigation");

menuButton.addEventListener("click", () => {
    const open = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
});

navigation.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
        navigation.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
    });
});

document.getElementById("year").textContent =
    new Date().getFullYear();

function safeUrl(value) {
    try {
        const url = new URL(value);
        return url.protocol === "https:" ? url.href : "";
    } catch {
        return "";
    }
}

async function loadContent() {
    try {
        const response = await fetch("content.json", {
            cache: "no-cache"
        });

        if (!response.ok) {
            throw new Error("Content unavailable");
        }

        const content = await response.json();

        document.getElementById("hero-description").textContent =
            content.heroDescription;

        document.getElementById("about-description").textContent =
            content.aboutDescription;

        const bookingLink =
            document.getElementById("booking-link");

        const bookingUrl = safeUrl(content.bookingUrl);

        if (bookingUrl) {
            bookingLink.href = bookingUrl;
        }

        bookingLink.textContent =
            content.bookingButtonText || "Connect With Us";

        const grid = document.getElementById("service-grid");

        if (Array.isArray(content.services) &&
            content.services.length > 0) {

            grid.replaceChildren();

            content.services.forEach(service => {

                const card = document.createElement("article");
                card.className = "service-card";

                const title = document.createElement("h3");
                title.textContent = service.name;

                const description = document.createElement("p");
                description.textContent = service.description;

                const price = document.createElement("div");
                price.className = "service-price";
                price.textContent = service.price || "";

                const button = document.createElement("a");
                button.className = "button";
                button.textContent = "Learn More";
                button.href =
                    safeUrl(service.url) || bookingUrl || "#contact";

                card.append(title, description, price, button);
                grid.appendChild(card);
            });
        }

    } catch (error) {
        console.error("Website content could not load:", error);
    }
}

loadContent();
