import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  Bot,
  Check,
  Clock,
  Home,
  Mail,
  MapPin,
  Menu,
  MessageSquareText,
  Phone,
  Ruler,
  Send,
  ShieldCheck,
  Sparkles,
  UserRound,
  X
} from "lucide-react";
import heroImage from "./assets/maxx-hero.jpg";
import sanderImage from "./assets/maxx-sander.jpg";
import jigsawImage from "./assets/maxx-jigsaw.jpg";
import chiselImage from "./assets/maxx-chisel.jpg";
import toolsImage from "./assets/maxx-tools.jpg";
import "./styles.css";

const apiBase = import.meta.env.VITE_API_BASE_URL || "";

const navItems = ["Services", "Work", "Process", "Chat"];

const services = [
  {
    title: "Custom carpentry",
    copy: "Built-ins, detailed timber work, trims, feature walls, and storage shaped around the home.",
    stat: "01"
  },
  {
    title: "Outdoor structures",
    copy: "Decking, pergolas, privacy screens, and outdoor timber upgrades made for daily use.",
    stat: "02"
  },
  {
    title: "Renovation carpentry",
    copy: "Kitchen, laundry, wardrobes, doors, skirting, architraves, repairs, and fit-out support.",
    stat: "03"
  }
];

const gallery = [
  {
    title: "Planed timber finishes",
    image: heroImage,
    alt: "Carpenter planing timber on a workbench"
  },
  {
    title: "Clean sanding and shaping",
    image: sanderImage,
    alt: "Hands using a sander on timber"
  },
  {
    title: "Cutting and site prep",
    image: jigsawImage,
    alt: "Carpenter using a jigsaw outdoors"
  },
  {
    title: "Chisel detail work",
    image: chiselImage,
    alt: "Carpenter chiselling timber by hand"
  }
];

const process = [
  ["Scope", "The assistant captures the suburb, project type, photos, sizes, and timing so the callback starts in the right place."],
  ["Measure", "MAXX confirms dimensions, materials, finish preferences, access, and site constraints before quote finalisation."],
  ["Build", "Work is scheduled, timber is prepared, and the finished details are checked before handover."]
];

const starterPrompts = [
  "I need a quote for a timber deck",
  "Can you build custom wardrobes?",
  "I need doors and skirting repaired"
];

const quickServices = ["Decking", "Pergolas", "Fit-outs", "Storage", "Repairs", "Renovations"];

const initialMessages = [
  {
    role: "assistant",
    content:
      "Hi, I’m the MAXX Carpentry assistant. Tell me what you need built or repaired, and I’ll collect the right details for a quote."
  }
];

function Logo({ compact = false }) {
  return (
    <a className={compact ? "logo compact" : "logo"} href="#top" aria-label="MAXX Carpentry home">
      <svg viewBox="0 0 72 72" aria-hidden="true">
        <path className="logo-slab" d="M8 54V18l28-10 28 10v36L36 64 8 54Z" />
        <path className="logo-beam" d="M18 47 36 18l18 29h-9l-9-16-9 16h-9Z" />
        <path className="logo-cut" d="M23 52h26l-4 7H27l-4-7Z" />
      </svg>
      <span>
        <strong>MAXX</strong>
        <em>Carpentry</em>
      </span>
    </a>
  );
}

function Reveal({ children, className = "", direction = "up" }) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) node.classList.add("is-visible");
      },
      { threshold: 0.18 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal reveal-${direction} ${className}`}>
      {children}
    </div>
  );
}

function ScrollMotion({ children, className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = node.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const depth = Math.max(-1, Math.min(1, (window.innerHeight / 2 - center) / window.innerHeight));
      node.style.setProperty("--depth", depth.toFixed(3));
      node.style.setProperty("--parallax", `${(-depth * 54).toFixed(2)}px`);
      node.style.setProperty("--lift", `${(-depth * 24).toFixed(2)}px`);
      node.style.setProperty("--tilt", `${(depth * 2.4).toFixed(2)}deg`);
    };
    const requestUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) node.classList.add("motion-visible");
      },
      { threshold: 0.22 }
    );

    update();
    observer.observe(node);
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, []);

  return (
    <div ref={ref} className={`scroll-motion ${className}`}>
      {children}
    </div>
  );
}

function Chatbot({ isOpen, onOpen, onClose }) {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [lead, setLead] = useState({
    name: "",
    contact: "",
    suburb: "",
    service: "",
    timeline: ""
  });
  const transcriptRef = useRef(null);

  const leadCompleteness = useMemo(() => {
    const filled = Object.values(lead).filter(Boolean).length;
    return Math.round((filled / Object.keys(lead).length) * 100);
  }, [lead]);

  async function sendMessage(text = input) {
    const cleanText = text.trim();
    if (!cleanText || isSending) return;

    const nextMessages = [...messages, { role: "user", content: cleanText }];
    setMessages(nextMessages);
    setInput("");
    setIsSending(true);

    try {
      const response = await fetch(`${apiBase}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: cleanText, history: messages, lead })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to send message.");
      setMessages([...nextMessages, { role: "assistant", content: data.reply }]);
    } catch {
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          content: "I couldn’t reach the assistant service. Please check the local server and try again."
        }
      ]);
    } finally {
      setIsSending(false);
      window.setTimeout(() => {
        transcriptRef.current?.scrollTo({ top: transcriptRef.current.scrollHeight, behavior: "smooth" });
      }, 80);
    }
  }

  function updateLead(field, value) {
    setLead((current) => ({ ...current, [field]: value }));
  }

  return (
    <>
      <button
        className={isOpen ? "chat-launcher hidden" : "chat-launcher"}
        type="button"
        onClick={onOpen}
        aria-label="Open MAXX chatbot"
      >
        <Bot size={22} />
        <span>Ask MAXX</span>
      </button>

      <aside className={isOpen ? "floating-chat open" : "floating-chat"} aria-hidden={!isOpen} aria-label="MAXX chatbot">
        <div className="floating-chat-card">
          <div className="floating-chat-top">
            <div>
              <p className="eyebrow">MAXX assistant</p>
              <h3>Quote helper</h3>
            </div>
            <button type="button" onClick={onClose} aria-label="Close chatbot">
              <X size={20} />
            </button>
          </div>

          <div className="lead-panel">
            <div className="lead-topline">
              <span>Lead details</span>
              <strong>{leadCompleteness}%</strong>
            </div>
            <div className="progress-track">
              <div style={{ width: `${leadCompleteness}%` }} />
            </div>
            <div className="service-grid" aria-label="Services">
              {quickServices.map((service) => (
                <button
                  type="button"
                  key={service}
                  className={lead.service === service ? "service-chip active" : "service-chip"}
                  onClick={() => updateLead("service", service)}
                >
                  {service}
                </button>
              ))}
            </div>
            <div className="lead-fields">
              <label>
                <UserRound size={16} />
                <input value={lead.name} onChange={(event) => updateLead("name", event.target.value)} placeholder="Name" />
              </label>
              <label>
                <Phone size={16} />
                <input
                  value={lead.contact}
                  onChange={(event) => updateLead("contact", event.target.value)}
                  placeholder="Phone or email"
                />
              </label>
              <label>
                <MapPin size={16} />
                <input
                  value={lead.suburb}
                  onChange={(event) => updateLead("suburb", event.target.value)}
                  placeholder="Suburb"
                />
              </label>
              <label>
                <Clock size={16} />
                <input
                  value={lead.timeline}
                  onChange={(event) => updateLead("timeline", event.target.value)}
                  placeholder="Timeline"
                />
              </label>
            </div>
          </div>

          <div className="chat-panel">
            <div className="transcript" ref={transcriptRef}>
              {messages.map((message, index) => (
                <article key={`${message.role}-${index}`} className={`message ${message.role}`}>
                  <div className="avatar">{message.role === "assistant" ? <Bot size={18} /> : <UserRound size={18} />}</div>
                  <p>{message.content}</p>
                </article>
              ))}
              {isSending && (
                <article className="message assistant">
                  <div className="avatar">
                    <Bot size={18} />
                  </div>
                  <p>Typing...</p>
                </article>
              )}
            </div>

            <div className="prompt-row" aria-label="Suggested prompts">
              {starterPrompts.map((prompt) => (
                <button type="button" key={prompt} onClick={() => sendMessage(prompt)}>
                  {prompt}
                </button>
              ))}
            </div>

            <form
              className="composer"
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage();
              }}
            >
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Type the customer’s question..."
                aria-label="Chat message"
              />
              <button type="submit" disabled={isSending || !input.trim()} aria-label="Send message" title="Send message">
                <Send size={20} />
              </button>
            </form>
          </div>
        </div>
      </aside>
    </>
  );
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  function openChat(event) {
    event?.preventDefault();
    setMenuOpen(false);
    setChatOpen(true);
  }

  return (
    <main id="top">
      <header className="site-header">
        <Logo />
        <nav className={menuOpen ? "site-nav open" : "site-nav"} aria-label="Primary navigation">
          {navItems.map((item) => (
            <a key={item} href={`#${item.toLowerCase()}`} onClick={item === "Chat" ? openChat : () => setMenuOpen(false)}>
              {item}
            </a>
          ))}
        </nav>
        <button className="header-cta" type="button" onClick={openChat}>
          <MessageSquareText size={17} />
          Quote
        </button>
        <button
          className="menu-button"
          type="button"
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen((current) => !current)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      <section className="hero">
        <ScrollMotion className="hero-media">
          <img src={heroImage} alt="Carpenter planing timber in a workshop" />
        </ScrollMotion>
        <div className="hero-shade" />
        <div className="hero-content">
          <Reveal className="hero-copy" direction="left">
            <div className="hero-pill">
              <ShieldCheck size={16} />
              Brighter custom carpentry for homes and renovations
            </div>
            <h1>MAXX Carpentry brings clean timber detail to your space.</h1>
            <p>
              Decks, pergolas, fit-outs, storage, trims, doors, repairs, and renovation carpentry with quote support
              built into the site.
            </p>
            <div className="hero-actions">
              <button className="primary-action" type="button" onClick={openChat}>
                Start a quote
                <ArrowRight size={18} />
              </button>
              <a className="secondary-action" href="#work">
                View work
              </a>
            </div>
          </Reveal>

          <Reveal className="hero-metrics" direction="right">
            <span>
              <strong>Custom</strong>
              detail carpentry
            </span>
            <span>
              <strong>24/7</strong>
              chatbot scoping
            </span>
            <span>
              <strong>Mobile</strong>
              first experience
            </span>
          </Reveal>
        </div>
      </section>

      <section id="services" className="services-section">
        <Reveal className="section-heading" direction="left">
          <p className="eyebrow">Services</p>
          <h2>Practical timber work, finished with care.</h2>
        </Reveal>
        <div className="service-list">
          {services.map((service) => (
            <ScrollMotion className="service-depth" key={service.title}>
              <Reveal className="service-card" direction={Number(service.stat) % 2 === 0 ? "right" : "left"}>
                <span>{service.stat}</span>
                <h3>{service.title}</h3>
                <p>{service.copy}</p>
              </Reveal>
            </ScrollMotion>
          ))}
        </div>
      </section>

      <section className="image-story">
        <ScrollMotion className="story-image tall">
          <img src={sanderImage} alt="Carpenter sanding timber on a workbench" loading="lazy" />
        </ScrollMotion>
        <Reveal className="story-copy" direction="right">
          <p className="eyebrow">Built around detail</p>
          <h2>From rough timber to a finished edge.</h2>
          <p>
            The site now uses real carpentry images as the main visual system, with scroll movement, soft reveal masks,
            and layered transitions inspired by the reference site.
          </p>
        </Reveal>
      </section>

      <section id="work" className="work-section">
        <Reveal className="section-heading" direction="left">
          <p className="eyebrow">Work</p>
          <h2>Hands-on imagery, no fake 3D needed.</h2>
          <p>These images can become real MAXX project photos later. For now, they give the website a grounded trade feel.</p>
        </Reveal>
        <div className="project-grid">
          {gallery.map((project) => (
            <ScrollMotion className="project-depth" key={project.title}>
              <Reveal className="project-card" direction={gallery.indexOf(project) % 2 === 0 ? "left" : "right"}>
                <img src={project.image} alt={project.alt} loading="lazy" />
                <h3>{project.title}</h3>
              </Reveal>
            </ScrollMotion>
          ))}
        </div>
      </section>

      <section id="process" className="process-section">
        <Reveal className="section-heading" direction="left">
          <p className="eyebrow">Process</p>
          <h2>Simple steps from first message to final fit.</h2>
        </Reveal>
        <div className="process-layout">
          <ScrollMotion className="process-photo">
            <img src={toolsImage} alt="Carpentry tools laid out on a workbench" loading="lazy" />
          </ScrollMotion>
          <div className="process-rail">
            {process.map(([title, copy], index) => (
              <ScrollMotion className="process-depth" key={title}>
                <Reveal className="process-step" direction={index % 2 === 0 ? "right" : "left"}>
                  <span>{index + 1}</span>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </Reveal>
              </ScrollMotion>
            ))}
          </div>
        </div>
      </section>

      <section className="trust-band" aria-label="Project qualities">
        <div>
          <Home size={22} />
          Residential detail
        </div>
        <div>
          <Ruler size={22} />
          Measured quoting
        </div>
        <div>
          <Check size={22} />
          Tidy handover
        </div>
      </section>

      <section id="chat" className="assistant-cta-section">
        <ScrollMotion className="assistant-card">
          <img src={toolsImage} alt="Landscape view of carpentry tools on a timber workbench" loading="lazy" />
          <Reveal className="assistant-copy" direction="left">
            <p className="eyebrow">Instant scoping</p>
            <h2>Need a quote? The assistant is waiting in the corner.</h2>
            <button className="primary-action" type="button" onClick={openChat}>
              Open chatbot
              <MessageSquareText size={18} />
            </button>
          </Reveal>
        </ScrollMotion>
      </section>

      <Chatbot isOpen={chatOpen} onOpen={() => setChatOpen(true)} onClose={() => setChatOpen(false)} />

      <footer className="site-footer">
        <Logo compact />
        <div>
          <a href="mailto:quotes@maxxcarpentry.example">
            <Mail size={16} />
            quotes@maxxcarpentry.example
          </a>
          <a href="tel:+61000000000">
            <Phone size={16} />
            +61 000 000 000
          </a>
        </div>
      </footer>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
