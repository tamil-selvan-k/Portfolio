import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowDownRight, ArrowRight, ArrowUp, Check, ChevronRight, ExternalLink,
  Github, Globe2, GraduationCap, Linkedin, Menu, Moon, Sun,
  Terminal, X
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion, useScroll } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { useHeroExitedViewport } from "@/hooks/use-hero-exited-viewport";

type Theme = "dark" | "light";

const navigation = [
  { label: "Now", id: "now" },
  { label: "About", id: "about" },
  { label: "Experience", id: "experience" },
  { label: "Work", id: "work" },
  { label: "Toolkit", id: "toolkit" },
  { label: "Approach", id: "approach" },
  { label: "Contact", id: "contact" },
];

type Project = {
  number: string;
  name: string;
  category: string;
  summary: string;
  details: string[];
  stack: string[];
  image: string;
  imageAlt: string;
  repo: string;
  live?: string;
};

const projects: Project[] = [
  {
    number: "01",
    name: "Placement Readiness Platform",
    category: "AI · Voice · Product design",
    summary: "A voice-first mock interview experience designed to help students practise, understand gaps, and prepare with direction.",
    details: [
      "Designed the end-to-end interview flow, including adaptive technical follow-ups and a clear separation between communication and technical assessment.",
      "Structured the real-time voice workflow around streaming transcription, LLM-generated questions, and low-latency turn handling.",
      "Planned post-interview analysis to turn observed evidence into actionable feedback and personalised learning paths."
    ],
    stack: ["React", "Node.js", "PostgreSQL", "Redis", "Groq"],
    image: "/screenshots/placement-readiness-platform.png",
    imageAlt: "AI placement readiness platform showing its interview and assessment interface",
    repo: "https://github.com/tamil-selvan-k/communication-readiness-platform"
  },
  {
    number: "02",
    name: "DocGen",
    category: "Developer tools · SaaS",
    summary: "Documentation automation that follows repository changes instead of leaving documentation behind.",
    details: [
      "Connected GitHub OAuth and GitHub App permissions with repository-level access controls and webhook processing.",
      "Designed an asynchronous pipeline for code analysis, validation, documentation updates, and pull-request creation.",
      "Used Redis and BullMQ to separate background work from the user-facing workflow."
    ],
    stack: ["React", "TypeScript", "Node.js", "PostgreSQL", "Redis", "BullMQ"],
    image: "/screenshots/docgen.png",
    imageAlt: "DocGen dashboard for GitHub-driven code documentation automation",
    repo: "https://github.com/tamil-selvan-k/DocGen",
    live: "https://docgen-6.vercel.app/"
  },
  {
    number: "03",
    name: "GateZentry",
    category: "Backend systems · API infrastructure",
    summary: "An API access-control gateway built around predictable rate enforcement and operational visibility.",
    details: [
      "Implemented Token Bucket rate limiting with atomic Redis Lua scripts to keep concurrent requests consistent.",
      "Separated repository, service, and controller responsibilities for a maintainable backend.",
      "Added k6 load scenarios to exercise behaviour under concurrent traffic."
    ],
    stack: ["TypeScript", "Node.js", "Express", "Redis", "Prisma", "React"],
    image: "/screenshots/api-rate-limiter.png",
    imageAlt: "GateZentry API gateway dashboard for rate limiting and access control",
    repo: "https://github.com/tamil-selvan-k/API-Gateway-Rate-Limiter",
    live: "https://gatezentry.vercel.app/"
  },
  {
    number: "04",
    name: "Tekh-bot",
    category: "AI · Learning assistant",
    summary: "A technical learning assistant that combines retrieval, search, and language-model orchestration.",
    details: [
      "Used fuzzy matching and Levenshtein distance to improve query resolution.",
      "Built a Flask API layer for retrieval, web search, and LLM orchestration."
    ],
    stack: ["JavaScript", "Python", "Flask"],
    image: "/screenshots/tekh-bot.png",
    imageAlt: "Tekh-bot technical learning assistant with retrieval and search",
    repo: "https://github.com/tamil-selvan-k/Tekh-bot",
    live: "https://tamil-selvan-k.github.io/Tekh-bot/client"
  }
];

const skillGroups = [
  { title: "Frontend", note: "Interfaces & experience", skills: ["React", "Next.js", "TypeScript", "JavaScript", "HTML", "CSS", "Tailwind CSS"] },
  { title: "Backend", note: "Services & APIs", skills: ["Node.js", "Express", "REST APIs", "Authentication", "Worker threads"] },
  { title: "Data & messaging", note: "Persistence & async work", skills: ["PostgreSQL", "MongoDB", "Redis", "BullMQ", "MySQL"] },
  { title: "Infrastructure", note: "Build, ship & observe", skills: ["AWS", "Amplify", "EC2", "CI/CD", "Docker basics", "Linux", "Git"] }
];

const experiences = [
  {
    company: "SODAK Technology",
    role: "Software Development Engineer Intern",
    period: "Aug 2026 — Present",
    kind: "Internship",
    description: "Owned and shipped SODAK's education and training management platform, now serving 1000s of users daily. Also contributing to the company's AI-powered placement-readiness platform.",
    points: [
      "Owned end-to-end delivery of the education and training management site at sodakedutech.in, taking core workflows from implementation through production release.",
      "Built and shipped PostgreSQL-backed application workflows with Next.js for day-to-day use by 1000s of people.",
      "Contributing to the AI placement-readiness platform, shaping the end-to-end interview flow and assessment experience."
    ],
    tags: ["Next.js", "PostgreSQL", "AWS Amplify", "CI/CD", "Agile"]
  },
  {
    company: "Klickkit",
    role: "Full Stack Developer Intern",
    period: "Jun 2026 — Aug 2026",
    kind: "Internship",
    description: "Worked on product development and performance improvements across the application.",
    points: [
      "Implemented lazy loading and rendering optimisations, reducing reported page-load time by 25%.",
      "Worked with React, Node.js, and Express across frontend and backend tasks.",
      "Contributed to database improvements and cloud deployment work."
    ],
    tags: ["React", "Nuxt.js", "Node.js", "Express", "Performance"]
  }
];

const approach = [
  { index: "01", title: "Understand the workflow", copy: "Start with the user, the constraints, and the failure cases—not the framework." },
  { index: "02", title: "Make system behaviour explicit", copy: "Define boundaries, data ownership, concurrency expectations, and what happens when dependencies fail." },
  { index: "03", title: "Verify the result", copy: "Use tests, realistic scenarios, and observable signals to check that a change works beyond the happy path." }
];

function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: reducedMotion ? 0 : 0.65, delay: reducedMotion ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function SectionHeading({ number, eyebrow, title, description }: { number: string; eyebrow: string; title: string; description?: string }) {
  return (
    <div className="section-heading">
      <div className="section-kicker"><span>{number}</span><i />{eyebrow}</div>
      <h2>{title}</h2>
      {description ? <p>{description}</p> : null}
    </div>
  );
}

function Portfolio() {
  const reducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const heroHasExited = useHeroExitedViewport(heroRef);
  const { scrollYProgress } = useScroll();
  const { toast } = useToast();
  const [portraitStatus, setPortraitStatus] = useState<"loading" | "loaded" | "error">("loading");
  const portraitRef = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const image = portraitRef.current;
    if (image?.complete) setPortraitStatus(image.naturalWidth > 0 ? "loaded" : "error");
  }, []);
  const [theme, setTheme] = useState<Theme>("dark");
  const [introOpen, setIntroOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("now");
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const BACKEND = import.meta.env.VITE_BACKEND_URL?.replace(/\/$/, "");

  const finishIntro = () => {
    if (typeof window !== "undefined") window.sessionStorage.setItem("portfolio-intro-seen", "true");
    setIntroOpen(false);
  };

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("portfolio-theme");
    const initialTheme: Theme = savedTheme === "light" ? "light" : "dark";
    setTheme(initialTheme);
    document.documentElement.style.colorScheme = initialTheme;
    const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (themeColor) themeColor.content = initialTheme === "dark" ? "#101717" : "#f7f5f0";

    const shouldShowIntro =
      !window.sessionStorage.getItem("portfolio-intro-seen") &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (shouldShowIntro) setIntroOpen(true);
  }, []);

  useEffect(() => {
    document.documentElement.style.colorScheme = theme;
    document.documentElement.classList.toggle("dark", theme === "dark");
    const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (themeColor) themeColor.content = theme === "dark" ? "#101717" : "#f7f5f0";
  }, [theme]);

  useEffect(() => {
    if (!introOpen) return;
    const timeout = window.setTimeout(() => { window.sessionStorage.setItem("portfolio-intro-seen", "true"); setIntroOpen(false); }, 2600);
    return () => window.clearTimeout(timeout);
  }, [introOpen]);

  useEffect(() => {
    const nodes = navigation.map((item) => document.getElementById(item.id)).filter(Boolean) as HTMLElement[];
    const observers = nodes.map((node) => {
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) setActiveSection(node.id);
      }, { rootMargin: "-36% 0px -54% 0px", threshold: 0 });
      observer.observe(node);
      return observer;
    });
    return () => {
      observers.forEach((observer) => observer.disconnect());
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!BACKEND) {
      toast({ title: "Contact form unavailable", description: "Please use the email or LinkedIn links instead.", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch(BACKEND + "/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      if (!response.ok) {
        let message = "Request failed with status " + response.status;
        try {
          const data: unknown = await response.json();
          if (typeof data === "object" && data !== null && "message" in data && typeof data.message === "string") message = data.message;
        } catch {
          // Keep the HTTP status message when the response is not JSON.
        }
        throw new Error(message);
      }
      setFormData({ name: "", email: "", subject: "", message: "" });
      toast({ title: "Message sent", description: "Your message has been sent successfully." });
    } catch (error) {
      toast({
        title: "Message not sent",
        description: error instanceof Error ? error.message : "Please email directly instead.",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="portfolio-shell" data-theme={theme}>
      <motion.div className="reading-progress" style={{ scaleX: scrollYProgress }} />
      <AnimatePresence>
        {introOpen ? (
          <motion.div
            className="boot-screen"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.55 } }}
            aria-label="Portfolio introduction"
          >
            <div className="boot-window">
              <div className="boot-topline"><span /><span /><span /><small>tamil@portfolio:~</small></div>
              <div className="boot-content">
                <div className="boot-mark"><Terminal size={18} /> SYSTEM / 001</div>
                <h2>Building useful things.<br /><em>One system at a time.</em></h2>
                <p><Check size={14} /> frontend systems ready</p>
                <p><Check size={14} /> backend services online</p>
                <p><Check size={14} /> product thinking loaded</p>
                <div className="boot-bottom"><span>INITIALISING PORTFOLIO</span><span className="boot-cursor" /></div>
                <button className="text-button" onClick={finishIntro}>Skip intro <ArrowRight size={14} /></button>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <header className="site-header">
        <div className="header-inner">
          <a className="wordmark" href="#top" aria-label="Tamil Selvan home">TS<span>.</span></a>
          <nav className="desktop-nav" aria-label="Main navigation">
            {navigation.map((item) => (
              <a key={item.id} className={activeSection === item.id ? "active" : ""} href={"#" + item.id}>
                {item.label}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            <button className="theme-toggle" type="button" onClick={() => {
              const nextTheme: Theme = theme === "dark" ? "light" : "dark";
              window.localStorage.setItem("portfolio-theme", nextTheme);
              setTheme(nextTheme);
            }} aria-label={"Switch to " + (theme === "dark" ? "light" : "dark") + " mode"} title="Switch color theme">
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <a className="header-contact" href="#contact">Let's talk <ArrowUpRightIcon /></a>
            <button className="menu-toggle" type="button" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label={mobileMenuOpen ? "Close menu" : "Open menu"} aria-expanded={mobileMenuOpen}>
              {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {mobileMenuOpen ? (
            <motion.nav className="mobile-nav" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} aria-label="Mobile navigation">
              {navigation.map((item) => (
                <a key={item.id} href={"#" + item.id} onClick={() => setMobileMenuOpen(false)}>{item.label}<ChevronRight size={15} /></a>
              ))}
            </motion.nav>
          ) : null}
        </AnimatePresence>
      </header>

      <main id="top">
        <section ref={heroRef} className="hero-section">
          <div className="hero-gridline" />
          <div className="page-container hero-layout">
            <div className="hero-copy">
              <Reveal>
                <div className="availability"><span className="status-dot" /> OPEN TO SOFTWARE ENGINEERING OPPORTUNITIES</div>
              </Reveal>
              <Reveal delay={0.08}>
                <p className="hero-pretitle">SOFTWARE ENGINEER · FULL-STACK DEVELOPMENT</p>
                <h1>Hi, I'm<br /><span>Tamil Selvan.</span></h1>
                <p className="hero-lede">I build dependable software for <span>real workflows.</span></p>
                <p className="hero-description">I enjoy working across product interfaces, backend services, data systems, and the engineering decisions that connect them.</p>
              </Reveal>
              <Reveal delay={0.16}>
                <div className="hero-links">
                  <a className="primary-link" href="#work">Explore selected work <ArrowDownRight size={17} /></a>
                  <a className="secondary-link" href="#contact">Get in touch <ArrowUpRightIcon /></a>
                  <a
                    className="secondary-link"
                    href="https://drive.google.com/uc?export=download&id=1sGXtHb8jXvJ05WihHjgy4EZMPHNErusC"
                    download="TamilSelvan_Resume.pdf"
                    onClick={(event) => {
                      event.preventDefault();
                      window.location.assign("https://drive.google.com/uc?export=download&id=1sGXtHb8jXvJ05WihHjgy4EZMPHNErusC");
                    }}
                  >
                    Download résumé <ArrowDownRight size={14} />
                  </a>
                </div>
              </Reveal>
              <Reveal delay={0.22}>
                <div className="hero-facts">
                  <div><strong>9.03</strong><span>CGPA / B.Tech IT</span></div>
                  <div><strong>2,000+</strong><span>Problems solved</span></div>
                  <div><strong>{String(projects.length).padStart(2, "0")}</strong><span>Selected projects</span></div>
                </div>
              </Reveal>
            </div>
            <div className="hero-visual">
              <div className="portrait-stage">
                <div className="portrait-orbit" aria-hidden="true" />
                <span className="portrait-accent-dot" aria-hidden="true" />
                <motion.div className="portrait-frame" whileHover={reducedMotion ? undefined : { y: -5, scale: 1.015 }} transition={{ type: "spring", stiffness: 180, damping: 20 }}>
                  <div className="portrait-image-slot" aria-busy={portraitStatus === "loading"}>
                    {portraitStatus !== "loaded" && (
                      <div className="portrait-loader" role="status">
                        <div className="portrait-terminal">
                          <span className="portrait-command">$ imv tamil-dev.webp</span>
                          <span className="portrait-terminal-progress">
                            {portraitStatus === "loading" ? (
                              <span className="portrait-braille-spinner" aria-label="Portrait image loading" />
                            ) : <span>image unavailable</span>}
                          </span>
                        </div>
                      </div>
                    )}
                    <img ref={portraitRef} src="/tamil_img.webp" alt="Tamil Selvan K, software engineer in Chennai, India" width="640" height="640" decoding="async"
                      className={portraitStatus === "loaded" ? "portrait-loaded" : "portrait-pending"}
                      onLoad={() => setPortraitStatus("loaded")} onError={() => setPortraitStatus("error")} />
                  </div>
                </motion.div>
                <div className="portrait-meta portrait-meta-top"><span>PROFILE / 01</span><span>CHENNAI, INDIA</span></div>
                <div className="portrait-meta portrait-meta-bottom"><span className="portrait-meta-dot" /><span>FULL-STACK · SYSTEMS</span></div>
              </div>
              <div className="visual-note"><span className="note-line" /> PRODUCT ENGINEERING · BACKEND SYSTEMS</div>
            </div>
          </div>
          <div className="hero-bottom page-container"><span>SCROLL TO EXPLORE</span><span className="scroll-line" /><span>01 — 08</span></div>
        </section>

        <section id="now" className="now-section section-block">
          <div className="page-container now-layout">
            <Reveal><div className="section-kicker"><span>00</span><i />NOW / CURRENT FOCUS</div></Reveal>
            <Reveal className="now-main" delay={0.08}>
              <h2>Learning deeply.<br /><em>Building deliberately.</em></h2>
              <p>Currently focused on backend engineering, system design, and building products where reliability and a thoughtful user experience matter equally.</p>
            </Reveal>
            <Reveal className="now-side" delay={0.15}>
              <div className="now-item"><span>01</span><div><b>Backend & systems</b><p>APIs, data modelling, caching, queues, and concurrency.</p></div></div>
              <div className="now-item"><span>02</span><div><b>Product engineering</b><p>Taking features from a clear problem through implementation and verification.</p></div></div>
              <div className="now-item"><span>03</span><div><b>Problem solving</b><p>Practising algorithms and strengthening engineering fundamentals.</p></div></div>
            </Reveal>
          </div>
        </section>

        <section id="about" className="section-block">
          <div className="page-container">
            <Reveal><SectionHeading number="01" eyebrow="A LITTLE ABOUT ME" title="Engineering with context." description="A little about what I value, how I learn, and the work I enjoy taking on." /></Reveal>
            <div className="about-layout">
              <Reveal className="about-story">
                <p className="about-lead">I'm an Information Technology undergraduate who enjoys understanding how software behaves beyond the screen.</p>
                <p>My work spans full-stack product development and backend-focused projects. I care about readable code, clear boundaries, data consistency, performance, and designing for the failure cases—not only the happy path.</p>
                <p>Building and contributing to real repositories has taught me to navigate existing systems, understand trade-offs, and verify changes carefully. I am most interested in engineering work where product decisions and system behaviour meet.</p>
                <a className="inline-link" href="https://www.linkedin.com/in/tamilselvan2007" target="_blank" rel="noreferrer">More about my journey on LinkedIn <ArrowUpRightIcon /></a>
              </Reveal>
              <Reveal className="about-aside" delay={0.1}>
                <div className="aside-label">A FEW DETAILS</div>
                <div className="detail-row"><span>Currently</span><b>B.Tech Information Technology</b></div>
                <div className="detail-row"><span>Based in</span><b>Chennai, India</b></div>
                <div className="detail-row"><span>Interested in</span><b>Backend · Systems · Product</b></div>
                <div className="aside-quote">“Make it work. Understand why. Make it dependable.”</div>
              </Reveal>
            </div>
          </div>
        </section>

        <section id="experience" className="section-block section-tinted">
          <div className="page-container">
            <Reveal><SectionHeading number="02" eyebrow="WHERE I'VE WORKED" title="Experience." description="Contributing to products, improving workflows, and learning through delivery." /></Reveal>
            <div className="experience-list">
              {experiences.map((item, index) => (
                <Reveal key={item.company} delay={index * 0.08}>
                  <article className="experience-card">
                    <div className="experience-rail" aria-hidden="true"><span className="experience-index">0{index + 1}</span><span className="experience-node" /><span className="experience-date">{item.period}</span></div>
                    <div className="experience-panel">
                      <div className="experience-header"><div><p className="company-name">{item.company}</p><h3>{item.role}</h3></div><span className="role-kind">{item.kind}</span></div>
                      <p className="experience-summary">{item.description}</p>
                      <ul className="experience-points">
                        {item.points.map((point, pointIndex) => (
                          <li key={point}>
                            {point}
                            {item.company === "SODAK Technology" && pointIndex === 0 ? (
                              <> <a href="https://sodakedutech.in/" target="_blank" rel="noreferrer" aria-label="Visit the education and training management platform I built at SODAK Technology">sodakedutech.in <ExternalLink size={11} /></a></>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                      <div className="tag-row experience-tags">{item.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="work" className="section-block">
          <div className="page-container">
            <Reveal><SectionHeading number="03" eyebrow="SELECTED WORK" title="Work with a purpose." description="A selection of systems and products I've designed, developed, or contributed to. Each one taught me something about building software that holds up." /></Reveal>
            <div className="project-list">
              {projects.map((project, index) => (
                <Reveal key={project.number} delay={index * 0.055}>
                  <article className="project-card">
                    <div className="project-image-wrap">
                      <img src={project.image} alt={project.imageAlt} loading="lazy" decoding="async" sizes="(max-width: 760px) 100vw, 50vw" />
                      <span className="project-number">{project.number} / 04</span>
                    </div>
                    <div className="project-content">
                      <div className="project-overline">{project.category}</div>
                      <h3>{project.name}</h3>
                      <p className="project-summary">{project.summary}</p>
                      <ul className="project-details">{project.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
                      <div className="tag-row project-tags">{project.stack.map((tag) => <span key={tag}>{tag}</span>)}</div>
                      <div className="project-actions">
                        {project.live ? <a href={project.live} target="_blank" rel="noreferrer">Live project <ExternalLink size={14} /></a> : null}
                        <a href={project.repo} target="_blank" rel="noreferrer">Source code <Github size={14} /></a>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
            <Reveal className="more-work"><span>MORE EXPERIMENTS & CONTRIBUTIONS</span><a href="https://github.com/tamil-selvan-k?tab=repositories" target="_blank" rel="noreferrer">Explore GitHub repositories <ArrowUpRightIcon /></a></Reveal>
          </div>
        </section>

        <section id="toolkit" className="section-block section-tinted">
          <div className="page-container">
            <Reveal><SectionHeading number="04" eyebrow="HOW I BUILD" title="Tools are useful. Fundamentals matter more." description="The technologies I work with, grouped by the kind of problem they help me solve." /></Reveal>
            <div className="toolkit-grid">
              {skillGroups.map((group, index) => (
                <Reveal key={group.title} delay={index * 0.07}>
                  <article className="toolkit-card">
                    <div className="toolkit-heading"><span>0{index + 1}</span><h3>{group.title}</h3></div>
                    <p>{group.note}</p>
                    <div className="tag-row">{group.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
                  </article>
                </Reveal>
              ))}
            </div>
            <Reveal className="profiles-strip">
              <div><span className="section-kicker"><span>↗</span><i />PRACTICE</span><h3>Consistent problem solving.</h3><p>Competitive programming profiles and practice history.</p></div>
              <div className="profile-links">
                <a href="https://leetcode.com/u/tamil_123" target="_blank" rel="noreferrer">LeetCode <ExternalLink size={13} /></a>
                <a href="https://atcoder.jp/users/tamildev" target="_blank" rel="noreferrer">AtCoder <ExternalLink size={13} /></a>
                <a href="https://codeforces.com/profile/Tamil_Selvan_K" target="_blank" rel="noreferrer">Codeforces <ExternalLink size={13} /></a>
                <a href="https://www.geeksforgeeks.org/profile/tamil2007" target="_blank" rel="noreferrer">GeeksforGeeks <ExternalLink size={13} /></a>
                <a href="https://www.hackerrank.com/profile/tamilselvan7" target="_blank" rel="noreferrer">HackerRank <ExternalLink size={13} /></a>
              </div>
            </Reveal>
          </div>
        </section>

        <section id="approach" className="section-block">
          <div className="page-container">
            <Reveal><SectionHeading number="05" eyebrow="MY ENGINEERING POV" title="A good implementation starts before the code." description="A few principles that guide the way I approach unfamiliar systems and product problems." /></Reveal>
            <div className="approach-grid">
              {approach.map((item, index) => (
                <Reveal key={item.index} delay={index * 0.08}>
                  <article className="approach-card">
                    <span>{item.index}</span><h3>{item.title}</h3><p>{item.copy}</p>
                  </article>
                </Reveal>
              ))}
            </div>
            <Reveal className="credentials-row">
              <div className="credential-group">
                <div className="section-kicker"><span>06</span><i />RECOGNITION</div>
                <h3>Certifications & achievements.</h3>
                <div className="credential-item">
                  <b>Redis Associate Developer</b>
                  <span>Redis · Professional certification</span>
                  <a href="https://credentials.redis.io/cfbeb5b8-fd2f-4ed4-839c-e19e7e61c4c2#acc.YJUo0jKl" target="_blank" rel="noreferrer">View verified credential <ExternalLink size={12} /></a>
                </div>
                <div className="credential-item">
                  <b>Oracle Cloud Infrastructure 2025</b>
                  <span>Foundations Associate · Oracle</span>
                  <a href="https://drive.google.com/file/d/1hUkYj1vBJDdp-ZuJ3ESf_zteUcsLhEt9/view?usp=drive_link" target="_blank" rel="noreferrer">View certificate <ExternalLink size={12} /></a>
                </div>
                <div className="credential-item">
                  <b>Top 50 Mentors — GSSoC 2026</b>
                  <span>Recognised among the programme's Top 50 mentors · Mentor & Ambassador</span>
                  <div className="credential-links">
                    <a href="https://gssoc.girlscript.org/profile/f2576802-5ac9-4e33-a0fd-384647dcb92e" target="_blank" rel="noreferrer">Mentor profile <ExternalLink size={12} /></a>
                    <a href="https://gssoc.girlscript.org/verify/GSSOC26-MEN-46-ILLF" target="_blank" rel="noreferrer">Verify recognition <ExternalLink size={12} /></a>
                  </div>
                </div>
                <div className="credential-item"><b>1st Place — Coding Competition</b><span>University-level · 1,000+ participants</span></div>
                <div className="credential-item"><b>OSCI Campus Lead</b><span>Open Source Connect India</span></div>
              </div>
              <div className="education-panel">
                <GraduationCap size={22} />
                <div className="section-kicker"><span>EDUCATION</span><i /></div>
                <h3>B.Tech — Information Technology</h3>
                <p>St. Joseph's Institute of Technology, Chennai</p>
                <div className="education-stats"><div><strong>9.03</strong><span>CGPA</span></div><div><strong>2024—28</strong><span>Duration</span></div></div>
              </div>
            </Reveal>
          </div>
        </section>

        <section id="contact" className="contact-section section-block">
          <div className="page-container">
            <Reveal><SectionHeading number="07" eyebrow="LET'S CONNECT" title="Have a good problem? Let's talk." description="Open to software engineering opportunities, useful collaborations, and conversations about building dependable products." /></Reveal>
            <div className="contact-layout">
              <Reveal className="contact-direct">
                <p>Reach out directly or send a note using the form. I’m happy to discuss engineering challenges, project ideas, and opportunities to contribute.</p>
                <div className="contact-email">Open to good engineering conversations <ArrowUpRightIcon /></div>
                <div className="contact-socials">
                  <a href="https://www.linkedin.com/in/tamilselvan2007" target="_blank" rel="noreferrer"><Linkedin size={16} /> LinkedIn <ExternalLink size={13} /></a>
                  <a href="https://github.com/tamil-selvan-k" target="_blank" rel="noreferrer"><Github size={16} /> GitHub <ExternalLink size={13} /></a>
                </div>
                <div className="contact-location"><Globe2 size={15} /> Chennai, Tamil Nadu, India</div>
              </Reveal>
              <Reveal className="contact-form-wrap" delay={0.12}>
                <form className="contact-form" onSubmit={handleSubmit}>
                  <label>Name<input required name="name" value={formData.name} onChange={(event) => setFormData({ ...formData, name: event.target.value })} placeholder="Your name" autoComplete="name" /></label>
                  <label>Email<input required type="email" name="email" value={formData.email} onChange={(event) => setFormData({ ...formData, email: event.target.value })} placeholder="you@example.com" autoComplete="email" /></label>
                  <label>Subject<input required name="subject" value={formData.subject} onChange={(event) => setFormData({ ...formData, subject: event.target.value })} placeholder="What would you like to discuss?" /></label>
                  <label>Message<textarea required name="message" rows={4} value={formData.message} onChange={(event) => setFormData({ ...formData, message: event.target.value })} placeholder="Write your message..." /></label>
                  <button className="primary-link submit-button" type="submit" disabled={submitting}>{submitting ? "Sending..." : "Send message"} <ArrowUpRightIcon /></button>
                </form>
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="page-container footer-inner">
          <a className="wordmark" href="#top">TS<span>.</span></a>
          <p>Designed with care. Built with curiosity.</p>
          <span>© {new Date().getFullYear()} Tamil Selvan K</span>
          <a href="#top" className="back-top">Back to top <ArrowUp size={14} /></a>
        </div>
      </footer>

      <AnimatePresence>
        {heroHasExited ? (
          <motion.button
            className="floating-top"
            type="button"
            aria-label="Back to top"
            title="Scroll progress — click to return to top"
            initial={reducedMotion ? false : { opacity: 0, scale: 0.85, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: 8 }}
            transition={{ duration: reducedMotion ? 0 : 0.2, ease: "easeOut" }}
            onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" })}
          >
            <svg className="top-progress-ring" viewBox="0 0 48 48" aria-hidden="true">
              <circle className="top-progress-track" cx="24" cy="24" r="21" />
              <motion.circle className="top-progress-value" cx="24" cy="24" r="21" style={{ pathLength: scrollYProgress }} />
            </svg>
            <ArrowUp size={17} />
          </motion.button>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function ArrowUpRightIcon() {
  return <ArrowUp size={14} className="arrow-up-right" />;
}

export default Portfolio;
