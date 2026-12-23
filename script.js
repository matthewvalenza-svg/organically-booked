
const $ = id => document.getElementById(id);

const menuButton = $("menu-button");
const navigation = $("navigation");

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

$("year").textContent = new Date().getFullYear();

function text(id, value) {
    const element = $(id);

    if (element && typeof value === "string") {
        element.textContent = value;
    }
}

function optionalText(id, value) {
    const element = $(id);

    if (!element) return;

    element.textContent = value || "";
    element.hidden = !value;
}

function safeUrl(value) {
    try {
        const url = new URL(value);

        return url.protocol === "https:"
            ? url.href
            : "";
    } catch {
        return "";
    }
}

function imageUrl(value) {
    if (!value) return "";

    try {
        const url = new URL(value, document.baseURI);

        if (
            url.protocol === "https:" &&
            url.origin === window.location.origin
        ) {
            return url.href;
        }
    } catch {}

    return "";
}

function create(tag, value, className) {
    const element = document.createElement(tag);

    if (value) element.textContent = value;
    if (className) element.className = className;

    return element;
}

function list(value) {
    return Array.isArray(value) ? value : [];
}

function externalLink(label, url, className) {
    const link = create("a", label, className);

    link.href = safeUrl(url) || "#contact";

    if (safeUrl(url)) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
    }

    return link;
}

function setImage(id, path, onSuccess) {
    const img = $(id);
    const url = imageUrl(path);

    if (!img || !url) return;

    img.onload = () => {
        img.hidden = false;

        if (onSuccess) onSuccess();
    };

    img.onerror = () => {
        img.hidden = true;
    };

    img.src = url;

    if (img.complete && img.naturalWidth > 0) {
        img.hidden = false;

        if (onSuccess) onSuccess();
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

        const data = await response.json();

        // Search settings

        document.title =
            data.seoTitle || "Organically Booked";

        $("seo-description").content =
            data.seoDescription || "";

        // Homepage

        text("hero-eyebrow", data.heroEyebrow);
        text("hero-title", data.heroTitle);
        text("hero-accent", data.heroAccent);
        text("hero-description", data.heroDescription);
        text("hero-button", data.heroButtonText);

        setImage(
            "hero-image",
            data.heroImage,
            () => {
                $("hero-image").classList.toggle(
                    "custom-photo",
                    !data.heroImage.includes("logo.webp.jpg")
                );
            }
        );

        const instagram = safeUrl(data.instagram);

        $("hero-instagram").hidden = !instagram;

        if (instagram) {
            $("hero-instagram").href = instagram;
        }

        // Announcements

        if (data.announcementEnabled &&
            data.announcementText) {

            $("announcement").hidden = false;

            text(
                "announcement-link",
                data.announcementText
            );

            const url = safeUrl(data.announcementUrl);

            if (url) {
                $("announcement-link").href = url;
            }
        }

        // Brand values

        const values = list(data.brandValues);

        $("brand-values").replaceChildren();

        values.forEach(value => {
            $("brand-values").append(
                create("span", "✦ " + value)
            );
        });

        $("values-section").hidden = !values.length;

        // Founder and business information

        text("about-title", data.aboutTitle);
        text("about-description", data.aboutDescription);

        optionalText("founder-name", data.founderName);
        optionalText("founder-title", data.founderTitle);

        setImage(
            "founder-image",
            data.founderImage,
            () => {
                $("founder-placeholder").hidden = true;
            }
        );

        // Services

        text("services-title", data.servicesTitle);
        text(
            "services-description",
            data.servicesDescription
        );

        const services = list(data.services);
        const grid = $("service-grid");

        if (services.length) {
            grid.replaceChildren();

            services.forEach(service => {
                const card = create(
                    "article",
                    "",
                    "service-card"
                );

                const photo = imageUrl(service.image);

                if (photo) {
                    const img = create("img");

                    img.src = photo;
                    img.alt = service.name || "Service";
                    img.className = "service-image";
                    img.loading = "lazy";

                    img.onerror = () => {
                        img.hidden = true;
                    };

                    card.append(img);
                }

                card.append(
                    create("h3", service.name),
                    create("p", service.description)
                );

                if (service.price) {
                    card.append(
                        create(
                            "div",
                            service.price,
                            "service-price"
                        )
                    );
                }

                card.append(
                    externalLink(
                        service.buttonText || "Learn More",
                        safeUrl(service.url) ||
                        safeUrl(data.bookingUrl),
                        "button"
                    )
                );

                grid.append(card);
            });
        }

        // Testimonials

        const reviews = list(data.testimonials);

        text(
            "testimonials-title",
            data.testimonialsTitle
        );

        $("testimonials").hidden = !reviews.length;
        $("reviews-nav").hidden = !reviews.length;

        $("testimonials-grid").replaceChildren();

        reviews.forEach(review => {
            const card = create(
                "article",
                "",
                "review-card"
            );

            card.append(
                create(
                    "blockquote",
                    "“" + (review.quote || "") + "”"
                ),
                create("strong", review.name),
                create("small", review.business)
            );

            $("testimonials-grid").append(card);
        });

        // Frequently asked questions

        const faqs = list(data.faqs);

        text("faq-title", data.faqTitle);

        $("faq").hidden = !faqs.length;
        $("faq-nav").hidden = !faqs.length;

        $("faq-list").replaceChildren();

        faqs.forEach(faq => {
            const details = create("details");

            details.append(
                create("summary", faq.question),
                create("p", faq.answer)
            );

            $("faq-list").append(details);
        });

        // Contact and booking

        text("contact-title", data.contactTitle);

        text(
            "contact-description",
            data.contactDescription
        );

        text(
            "booking-link",
            data.bookingButtonText || "Connect With Us"
        );

        const booking = safeUrl(data.bookingUrl);

        if (booking) {
            $("booking-link").href = booking;
        } else if (data.email &&
                   /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {

            $("booking-link").href =
                "mailto:" + data.email;

        } else {
            $("booking-link").hidden = true;
        }

        if (
            data.email &&
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)
        ) {
            $("email-link").href =
                "mailto:" + data.email;

            optionalText("email-link", data.email);
        }

        if (data.phone) {
            $("phone-link").href =
                "tel:" + data.phone.replace(/[^\d+]/g, "");

            optionalText("phone-link", data.phone);
        }

        optionalText("location", data.location);

        // Social media

        const socials = [
            ["Instagram", data.instagram],
            ["Facebook", data.facebook],
            ["LinkedIn", data.linkedin],
            ["TikTok", data.tiktok]
        ];

        $("social-links").replaceChildren();

        socials.forEach(([label, url]) => {
            if (safeUrl(url)) {
                $("social-links").append(
                    externalLink(label, url)
                );
            }
        });

        // Footer

        text("footer-business", data.businessName);
        text("footer-text", data.footerText);

    } catch (error) {
        console.error(
            "Website content could not load:",
            error
        );
    }
}

loadContent();
