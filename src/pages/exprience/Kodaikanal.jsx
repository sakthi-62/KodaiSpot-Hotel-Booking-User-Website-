import React, { useEffect, useMemo, useRef, useState } from "react";
import "./Kodaikanal.css";
import kodaiPlaces from "./kodaiPlaces";
import Footer from "../../components/footer/CustomFooter";
import CustomNavbar from "../../components/navbar/CustomNavbar";

/* ---------- Content (from Tamil Nadu Tourism – Kodaikanal) ---------- */

const HERO_IMG =
  "https://images.unsplash.com/photo-1448375240586-882707db888b?w=2000&q=85";

const categories = [
  "All Places",
  "Lakes",
  "Viewpoints",
  "Forests",
  "Waterfalls",
  "Rocks & Caves",
  "Parks",
  "Temples & Churches",
  "Museums & Science",
  "Villages",
];

const facts = [
  { to: 2133, suffix: " m", label: "Above sea level (about 7,000 ft)" },
  { to: 1845, suffix: "", label: "Established as a hill retreat" },
  { to: 12, suffix: " yrs", label: "Between Kurinji blooms" },
  { to: 4, suffix: "", label: "Signature activities" },
];

const history = [
  {
    year: "Sangam era",
    text: "The earliest references to this hill region appear in Sangam literature.",
  },
  {
    year: "1845",
    text: "British officials and Christian missionaries establish Kodaikanal as a destination.",
  },
  {
    year: "Colonial days",
    text: "It becomes a summer retreat and vacation spot for the ruling power.",
  },
  {
    year: "Today",
    text: "One of the most sought-after hill stations in Tamil Nadu and India.",
  },
];

const activities = [
  {
    icon: "⛵",
    title: "Boating",
    text: "Glide across the star-shaped lake with the hills reflected on the water.",
  },
  {
    icon: "🚲",
    title: "Cycling",
    text: "Pedal around the lake road and through cool, pine-scented lanes.",
  },
  {
    icon: "🐎",
    title: "Horse riding",
    text: "Take a slow ride along the lakeside and meadow paths.",
  },
  {
    icon: "🥾",
    title: "Trekking",
    text: "Follow forest trails to viewpoints, waterfalls and quiet villages.",
  },
];

const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const bestMonths = ["Apr", "May", "Jun"];

const reach = {
  Road: {
    icon: "🚌",
    items: [
      ["Kodaikanal Bus Stand", "Inside the town itself"],
      [
        "Frequent buses",
        "Madurai Aarappalayam, Batlagundu, Palani, Oddanchatram, Kodai Road and Dindigul",
      ],
    ],
  },
  Air: {
    icon: "✈️",
    items: [
      ["Madurai International Airport", "About 115 km away"],
      ["Coimbatore International Airport", "About 170 km away"],
    ],
  },
  Rail: {
    icon: "🚆",
    items: [
      ["Palani Railway Station", "64 km away"],
      ["Kodai Road Station", "80 km away"],
      ["Regular trains", "From Madurai, Tiruchirappalli and Coimbatore"],
    ],
  },
};

/* ---------- Small helpers ---------- */

function Counter({ to, suffix = "", duration = 1800 }) {
  const ref = useRef(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) {
      setValue(to);
      return;
    }

    let frame;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 4);
          setValue(Math.round(to * eased));
          if (p < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to, duration]);

  return (
    <span ref={ref}>
      {value.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

function SplitWords({ text, start = 0 }) {
  return text.split(" ").map((word, i) => (
    <span className="kodai-word" key={`${word}-${i}`}>
      <span style={{ "--d": `${start + i * 0.12}s` }}>{word}&nbsp;</span>
    </span>
  ));
}

/* ---------- Page ---------- */

function Kodaikanal() {
  const pageRef = useRef(null);
  const [category, setCategory] = useState("All Places");
  const [search, setSearch] = useState("");
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [reachTab, setReachTab] = useState("Road");
  const [showTop, setShowTop] = useState(false);

  const [savedIds, setSavedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("kodai_saved_places") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("kodai_saved_places", JSON.stringify(savedIds));
    } catch {
      /* storage unavailable */
    }
  }, [savedIds]);

  /* Scroll progress + parallax value (one rAF-throttled listener) */
  useEffect(() => {
    let ticking = false;

    const update = () => {
      const el = document.documentElement;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      el.style.setProperty("--sy", String(y));
      el.style.setProperty("--progress", max > 0 ? String(y / max) : "0");
      setShowTop(y > 700);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.documentElement.style.removeProperty("--sy");
      document.documentElement.style.removeProperty("--progress");
    };
  }, []);

  /* Reveal-on-scroll for static sections */
  useEffect(() => {
    const nodes = document.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.18, rootMargin: "0px 0px -40px 0px" },
    );
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, []);

  /* Modal: Esc to close + lock scroll */
  useEffect(() => {
    if (!selectedPlace) return;

    const closeOnEscape = (event) => {
      if (event.key === "Escape") setSelectedPlace(null);
    };

    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
    };
  }, [selectedPlace]);

  const filteredPlaces = useMemo(() => {
    const query = search.trim().toLowerCase();

    return kodaiPlaces.filter((place) => {
      const text = [
        place.name,
        place.location,
        place.category,
        place.description,
        ...(place.highlights || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        (category === "All Places" || place.category === category) &&
        (!query || text.includes(query)) &&
        (!showSavedOnly || savedIds.includes(place.id))
      );
    });
  }, [category, search, showSavedOnly, savedIds]);

  const toggleSaved = (id) =>
    setSavedIds((old) =>
      old.includes(id) ? old.filter((i) => i !== id) : [...old, id],
    );

  const openMap = (place) => {
    const destination =
      place.map || `${place.name}, ${place.location}, Kodaikanal`;
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const clearFilters = () => {
    setCategory("All Places");
    setSearch("");
    setShowSavedOnly(false);
  };

  /* Card tilt follows the pointer */
  const tilt = (e) => {
    const card = e.currentTarget;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.setProperty("--rx", `${(-y * 6).toFixed(2)}deg`);
    card.style.setProperty("--ry", `${(x * 8).toFixed(2)}deg`);
  };
  const untilt = (e) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  /* Fixed particle positions so renders stay stable */
  const motes = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        left: `${(i * 53) % 100}%`,
        size: 3 + ((i * 7) % 5),
        delay: `${(i * 0.9) % 9}s`,
        dur: `${10 + ((i * 3) % 9)}s`,
      })),
    [],
  );

  const reachData = reach[reachTab];

  return (
    <>
      <CustomNavbar />

      <div className="kodai-progress" aria-hidden="true" />

      <main className="kodai-page" ref={pageRef}>
        {/* HERO */}
        <section className="kodai-hero" id="top">
          <div
            className="kodai-hero-bg"
            style={{ backgroundImage: `url(${HERO_IMG})` }}
          />
          <div className="kodai-hero-shade" />

          <div className="kodai-mist kodai-mist-1" />
          <div className="kodai-mist kodai-mist-2" />
          <div className="kodai-mist kodai-mist-3" />

          <div className="kodai-motes" aria-hidden="true">
            {motes.map((m, i) => (
              <i
                key={i}
                style={{
                  left: m.left,
                  width: m.size,
                  height: m.size,
                  animationDelay: m.delay,
                  animationDuration: m.dur,
                }}
              />
            ))}
          </div>

          <div className="kodai-hero-content">
            <span
              className="kodai-eyebrow kodai-rise"
              style={{ "--d": "0.1s" }}
            >
              The Princess of Hills
            </span>

            <h1>
              <SplitWords text="Find your escape" start={0.3} />
              <br />
              <em>
                <SplitWords text="in Kodaikanal." start={0.75} />
              </em>
            </h1>

            <p className="kodai-rise" style={{ "--d": "1.3s" }}>
              Cool mountain air, a star-shaped lake, waterfalls and forest
              trails, 7,000 feet above the plains of Tamil Nadu.
            </p>

            <div
              className="kodai-hero-actions kodai-rise"
              style={{ "--d": "1.55s" }}
            >
              <a href="#destinations" className="kodai-btn kodai-btn-gold">
                Explore destinations <span>↗</span>
              </a>
              <a href="#about" className="kodai-text-link">
                Read the story ↓
              </a>
            </div>
          </div>

          <a
            className="kodai-scroll-cue"
            href="#facts"
            aria-label="Scroll down"
          >
            <span />
            Scroll
          </a>
        </section>

        {/* ANIMATED FACTS */}
        <section className="kodai-facts" id="facts">
          {facts.map((f, i) => (
            <div
              key={f.label}
              data-reveal
              className="kodai-fact"
              style={{ "--i": i }}
            >
              <strong>
                <Counter to={f.to} suffix={f.suffix} />
              </strong>
              <small>{f.label}</small>
            </div>
          ))}
        </section>

        {/* ABOUT + HISTORY */}
        <section className="kodai-about" id="about">
          <div className="kodai-about-image" data-reveal>
            <img
              src="https://images.unsplash.com/photo-1448375240586-882707db888b?w=1200&q=85"
              alt="Green forest landscape in the Palani Hills"
              loading="lazy"
            />
            <div className="kodai-image-caption">
              <strong>Slow down. Breathe deep.</strong>
              <small>Palani Hills, Western Ghats</small>
            </div>
          </div>

          <div className="kodai-about-copy" data-reveal>
            <span className="kodai-section-label">
              A hill station with history
            </span>

            <h2>
              Cool air, all year <em>round.</em>
            </h2>

            <p>
              Kodaikanal is one of the most sought-after hill stations in Tamil
              Nadu and all of India. Verdant hills, cascading waterfalls,
              picturesque lakes and pristine countryside keep travellers coming
              back.
            </p>

            <ol className="kodai-timeline">
              {history.map((h, i) => (
                <li key={h.year} style={{ "--i": i }}>
                  <b>{h.year}</b>
                  <span>{h.text}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ACTIVITIES */}
        <section className="kodai-activities">
          <header className="kodai-block-head" data-reveal>
            <span className="kodai-section-label">Things to do</span>
            <h2>
              More than <em>sightseeing.</em>
            </h2>
          </header>

          <div className="kodai-activity-grid">
            {activities.map((a, i) => (
              <article
                className="kodai-activity"
                key={a.title}
                data-reveal
                style={{ "--i": i }}
              >
                <span className="kodai-activity-icon">{a.icon}</span>
                <h3>{a.title}</h3>
                <p>{a.text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* KURINJI SPOTLIGHT */}
        <section className="kodai-kurinji" data-reveal>
          <div className="kodai-kurinji-ring" aria-hidden="true">
            <svg viewBox="0 0 200 200">
              <circle className="ring-bg" cx="100" cy="100" r="86" />
              <circle className="ring-fg" cx="100" cy="100" r="86" />
            </svg>
            <div>
              <strong>12</strong>
              <span>years</span>
            </div>
          </div>

          <div className="kodai-kurinji-copy">
            <span className="kodai-section-label">Once in a lifetime</span>
            <h2>
              The flower that blooms <em>once in 12 years.</em>
            </h2>
            <p>
              The Kurinji paints the hillsides in purple-blue only once every
              twelve years, one of the most unique sights in the region. If your
              visit lines up with a bloom, you will not forget it.
            </p>
          </div>
        </section>

        {/* DESTINATIONS */}
        <section className="kodai-destinations" id="destinations">
          <header className="kodai-destination-heading" data-reveal>
            <div>
              <span className="kodai-section-label">Places to visit</span>
              <h2>
                Explore the <em>extraordinary.</em>
              </h2>
              <p>
                From iconic landmarks to quiet corners, find a place that feels
                like yours.
              </p>
            </div>

            <div className="kodai-heading-side">
              <strong key={filteredPlaces.length}>
                {String(filteredPlaces.length).padStart(2, "0")}
              </strong>
              <span>places found</span>
            </div>
          </header>

          <div className="kodai-tools">
            <label className="kodai-search">
              <span>⌕</span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search places, activities or locations"
                aria-label="Search destinations"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </label>

            <button
              type="button"
              className={`kodai-saved-filter ${showSavedOnly ? "active" : ""}`}
              onClick={() => setShowSavedOnly((v) => !v)}
              aria-pressed={showSavedOnly}
            >
              ♡ Saved places <b>{savedIds.length}</b>
            </button>
          </div>

          <div className="kodai-filters">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                className={category === item ? "active" : ""}
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="kodai-results">
            <span>
              Showing <b>{filteredPlaces.length}</b> destinations
            </span>
            {(search || category !== "All Places" || showSavedOnly) && (
              <button type="button" onClick={clearFilters}>
                Clear all filters ×
              </button>
            )}
          </div>

          {filteredPlaces.length ? (
            <div className="kodai-grid" key={`${category}-${showSavedOnly}`}>
              {filteredPlaces.map((place, index) => {
                const saved = savedIds.includes(place.id);

                return (
                  <article
                    className="kodai-card"
                    key={place.id}
                    style={{ "--i": Math.min(index, 12) }}
                    onMouseMove={tilt}
                    onMouseLeave={untilt}
                  >
                    <button
                      type="button"
                      className={`kodai-save ${saved ? "saved" : ""}`}
                      aria-label={
                        saved ? `Unsave ${place.name}` : `Save ${place.name}`
                      }
                      aria-pressed={saved}
                      onClick={() => toggleSaved(place.id)}
                    >
                      {saved ? "♥" : "♡"}
                    </button>

                    <button
                      type="button"
                      className="kodai-card-image"
                      onClick={() => setSelectedPlace(place)}
                      aria-label={`Explore ${place.name}`}
                    >
                      <img src={place.image} alt={place.name} loading="lazy" />
                      <span className="kodai-card-category">
                        {place.category}
                      </span>
                    </button>

                    <div className="kodai-card-body">
                      <small className="kodai-location">
                        ⌖ {place.location}
                      </small>
                      <h3>{place.name}</h3>
                      <p>{place.description}</p>

                      <div className="kodai-card-actions">
                        <button
                          type="button"
                          onClick={() => setSelectedPlace(place)}
                        >
                          Explore place <b>↗</b>
                        </button>
                        <button type="button" onClick={() => openMap(place)}>
                          Map ↗
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="kodai-empty">
              <span>⌕</span>
              <h3>No places found</h3>
              <p>
                Try another search or remove some filters to continue exploring.
              </p>
              <button
                className="kodai-btn kodai-btn-dark"
                type="button"
                onClick={clearFilters}
              >
                Show all destinations
              </button>
            </div>
          )}
        </section>

        {/* BEST TIME */}
        <section className="kodai-season" data-reveal>
          <div>
            <span className="kodai-section-label">When to go</span>
            <h2>
              Best time to visit: <em>April to June.</em>
            </h2>
            <p>
              Kodaikanal is cool and pleasant round the year, but the weather is
              at its best between April and June.
            </p>
          </div>

          <div className="kodai-months" role="list">
            {months.map((m, i) => (
              <div
                role="listitem"
                key={m}
                className={bestMonths.includes(m) ? "best" : ""}
                style={{ "--i": i }}
              >
                <span />
                <small>{m}</small>
              </div>
            ))}
          </div>
        </section>

        {/* HOW TO REACH */}
        <section className="kodai-reach" data-reveal>
          <header className="kodai-block-head">
            <span className="kodai-section-label">Getting there</span>
            <h2>
              How to <em>reach.</em>
            </h2>
          </header>

          <div className="kodai-reach-tabs" role="tablist">
            {Object.keys(reach).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={reachTab === tab}
                className={reachTab === tab ? "active" : ""}
                onClick={() => setReachTab(tab)}
              >
                <span>{reach[tab].icon}</span> {tab}
              </button>
            ))}
          </div>

          <ul className="kodai-reach-list" key={reachTab}>
            {reachData.items.map(([title, text], i) => (
              <li key={title} style={{ "--i": i }}>
                <strong>{title}</strong>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* QUOTE */}
        <section className="kodai-quote">
          <div
            className="kodai-quote-bg"
            style={{ backgroundImage: `url(${HERO_IMG})` }}
          />
          <div className="kodai-quote-shade" />

          <div className="kodai-quote-content" data-reveal>
            <h2>
              Some places stay
              <br />
              <em>with you forever.</em>
            </h2>
            <p>
              Let the hills surprise you. Your Kodaikanal story starts here.
            </p>
            <a href="#destinations" className="kodai-btn kodai-btn-gold">
              Plan your escape <span>↗</span>
            </a>
          </div>
        </section>

        {/* MAP */}
        <section className="kodai-map-section" id="map">
          <div data-reveal>
            <span className="kodai-section-label">Find your way</span>
            <h2>
              The hills, <em>at your fingertips.</em>
            </h2>
            <p>
              Get a feel for the region and open Google Maps when you're ready
              to set off.
            </p>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Tourist+places+in+Kodaikanal"
              target="_blank"
              rel="noopener noreferrer"
              className="kodai-btn kodai-btn-dark"
            >
              Open Google Maps <span>↗</span>
            </a>
          </div>

          <div className="kodai-map-frame" data-reveal>
            <iframe
              title="Map of Kodaikanal, Tamil Nadu"
              src="https://maps.google.com/maps?q=Kodaikanal%20Tamil%20Nadu&t=&z=12&ie=UTF8&iwloc=&output=embed"
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="kodai-final-cta" id="contact" data-reveal>
          <h2>
            Come for the views.
            <br />
            <em>Stay for the feeling.</em>
          </h2>
          <p>
            Discover the places, make the memories and fall in love with the
            hills.
          </p>
          <a href="#destinations" className="kodai-btn kodai-btn-gold">
            Explore Kodaikanal <span>↗</span>
          </a>
        </section>

        <a
          href="#top"
          className={`kodai-top ${showTop ? "show" : ""}`}
          aria-label="Back to top"
        >
          ↑
        </a>
      </main>

      {/* MODAL */}
      {selectedPlace && (
        <div
          className="kodai-modal-overlay"
          onMouseDown={() => setSelectedPlace(null)}
        >
          <section
            className="kodai-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="kodai-modal-title"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="kodai-modal-close"
              onClick={() => setSelectedPlace(null)}
              aria-label="Close"
            >
              ×
            </button>

            <div className="kodai-modal-image">
              <img src={selectedPlace.image} alt={selectedPlace.name} />
              <span>{selectedPlace.category}</span>
            </div>

            <div className="kodai-modal-content">
              <span className="kodai-section-label">
                {selectedPlace.location}, Kodaikanal
              </span>

              <h2 id="kodai-modal-title">{selectedPlace.name}</h2>
              <p>{selectedPlace.description}</p>

              {selectedPlace.highlights?.length > 0 && (
                <>
                  <h3>Make time for</h3>
                  <div className="kodai-tags">
                    {selectedPlace.highlights.map((item, i) => (
                      <span key={item} style={{ "--i": i }}>
                        {item}
                      </span>
                    ))}
                  </div>
                </>
              )}

              <div className="kodai-modal-actions">
                <button
                  type="button"
                  className="kodai-btn kodai-btn-dark"
                  onClick={() => openMap(selectedPlace)}
                >
                  Get directions <span>↗</span>
                </button>

                <button
                  type="button"
                  className="kodai-modal-save"
                  onClick={() => toggleSaved(selectedPlace.id)}
                >
                  {savedIds.includes(selectedPlace.id)
                    ? "♥ Saved"
                    : "♡ Save place"}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      <Footer />
    </>
  );
}

export default Kodaikanal;
