import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowDown, ArrowRight, ArrowUpRight, Github, Linkedin, Menu, X, Leaf, Waves, Footprints, CircleDot, Code2 } from "lucide-react";
import { experiences, github, linkedin, projects, rootsChapters, rootsTitle, rootsMessage, rootsEnding } from "../lib/portfolio";
import portrait from "../assets/carlos-portrait.jpg?url";
import snorkeling from "../assets/snorkeling.webp?url";
import resume from "../assets/carlos-lage-resume.pdf?url";
import mission from "../assets/missionpulse-preview.png?url";
import vantage from "../assets/vantage-full-preview.jpg?url";

const description = "Carlos Lage — computer science student at the University of Florida, building thoughtful software at the intersection of AI, data, and people.";
export const Route = createFileRoute("/portfolio")({
  head: () => ({ meta: [
    { title: "Carlos Lage — Software Engineer & Builder" },
    { name: "description", content: description },
    { property: "og:title", content: "Carlos Lage — Software Engineer & Builder" },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

function Index() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header page-width">
        <a className="wordmark" href="#" aria-label="Carlos Lage home">carlos lage<span>.</span></a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#work">Work</a><a href="#about">About</a><a href="#experience">Experience</a>
          <Link className="career-mode-nav-link" to="/">Enter Career Mode</Link>
          <a className="nav-contact" href="#contact">Let’s connect <ArrowUpRight size={15} /></a>
        </nav>
        {ready && <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen}>{menuOpen ? <X /> : <Menu />}</button>}
        {menuOpen && <nav className="mobile-nav" aria-label="Mobile navigation">{["Work", "About", "Experience", "Contact"].map(label => <a key={label} href={`#${label.toLowerCase()}`} onClick={() => setMenuOpen(false)}>{label}</a>)}<Link to="/" onClick={() => setMenuOpen(false)}>Enter Career Mode</Link></nav>}
      </header>
      <main id="main">
        <section className="hero page-width">
          <div className="hero-copy">
            <div className="eyebrow"><span className="status-dot" /> SOFTWARE ENGINEER · LIFELONG LEARNER</div>
            <h1>Curious by nature.<br />A builder <em>at heart.</em></h1>
            <p className="hero-intro">Hey, I’m Carlos. I turn curiosity into thoughtful software — and believe the best things are built with good people.</p>
            <p className="hero-location">Computer Science @ University of Florida <span>↗</span></p>
            <div className="hero-actions"><a className="button-primary" href="#work">Explore my work <ArrowDown size={17} /></a><a className="text-link" href={resume} target="_blank" rel="noreferrer">View résumé <ArrowUpRight size={17} /></a></div>
            <div className="hero-socials"><a href={github} target="_blank" rel="noreferrer"><Github size={16} /> GitHub <ArrowUpRight size={12} /></a><a href={linkedin} target="_blank" rel="noreferrer"><Linkedin size={16} /> LinkedIn <ArrowUpRight size={12} /></a></div>
          </div>
          <div className="hero-photo-wrap">
            <div className="photo-outline" />
            <img className="hero-photo" src={portrait} width={1280} height={1920} fetchPriority="high" alt="Carlos Lage outdoors on the University of Florida campus" />
            <div className="photo-note"><span className="note-star">✳</span> Always a work in progress.</div>
            <div className="photo-caption"><span>GAINESVILLE, FL</span><span>01 / A LITTLE ABOUT ME</span></div>
          </div>
        </section>
        <div className="values-strip page-width"><span>GOOD SOFTWARE. REAL IMPACT. GREAT PEOPLE.</span><span>Keep learning. Keep building. <ArrowDown size={14} /></span></div>
        <section id="work" className="section page-width">
          <div className="section-heading"><div><div className="eyebrow section-number">01 / SELECTED WORK</div><h2>Ideas, brought <em>to life.</em></h2></div><p>A few things I’ve built, explored,<br />and learned along the way.</p></div>
          <div className="projects-grid">
            {projects.map((project, index) => (
              <Dialog.Root key={project.id}>
                <article className="project-card">
                  <Dialog.Trigger asChild><button className={`project-visual visual-${project.id}`} aria-label={`Read ${project.title} project`}>
                    {project.id === "skinapse" && <div className="skinapse-art"><div className="skinapse-art-top"><span>skinapse<span className="brand-dot">.</span></span><span className="tiny-label">IMAGE → INSIGHT</span></div><div className="skin-analysis"><div className="heatmap-grid" aria-hidden="true">{Array.from({length: 96}, (_, n) => <i key={n} className={`heat-cell heat-${Math.round((Math.sin(n * 0.6) + Math.cos(n / 12)) * 1.2 + 2)}`} />)}</div><div className="analysis-copy"><span className="tiny-label">COMPUTER VISION</span><strong>A clearer picture<br />of skin health.</strong><span className="analysis-rule" /><span className="tiny-label">MEASURE. VISUALIZE. EVALUATE.</span></div></div><span className="art-caption">FEATURE EXTRACTION · CONCEPTUAL VISUALIZATION</span></div>}
                    {project.id === "missionpulse" && <img src={mission} width={420} height={240} loading="lazy" alt="MissionPulse flight telemetry dashboard with altitude and velocity charts" />}
                    {project.id === "vantage" && <img src={vantage} width={974} height={667} loading="lazy" alt="Vantage Champions League prediction interface preview" />}
                    {project.id === "plants" && <div className="plant-art"><Leaf size={68} strokeWidth={1} /><span className="tiny-label">AI FOR A GREENER WORLD</span><strong>Small signals.<br /><em>Growing possibilities.</em></strong><div className="plant-stat"><span>7 plant conditions</span><span>~91% validation accuracy</span></div></div>}
                    <span className="visual-arrow"><ArrowUpRight size={20} /></span>
                  </button></Dialog.Trigger>
                  <div className="project-meta"><span className="eyebrow">{project.category}</span><span className="project-index">0{index + 1}</span></div>
                  <Dialog.Trigger asChild><button className="project-title"><h3>{project.title}</h3><ArrowUpRight size={21} /></button></Dialog.Trigger>
                  <p className="project-description">{project.description}</p>
                  <div className="tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
                </article>
                <Dialog.Portal><Dialog.Overlay className="project-overlay" /><Dialog.Content className="project-dialog"><Dialog.Close className="dialog-close" aria-label="Close project"><X size={22} /></Dialog.Close><div className="eyebrow">{project.category}</div><Dialog.Title>{project.title}</Dialog.Title><Dialog.Description>{project.description}</Dialog.Description><h4>What I worked on</h4><p>{project.details}</p><h4>Results & learnings</h4><p>{project.outcome}</p>{project.next && <><h4>What’s next</h4><p>{project.next}</p></>}{project.url && <a className="button-primary" href={project.url} target="_blank" rel="noreferrer">Explore on GitHub <ArrowUpRight size={16} /></a>}</Dialog.Content></Dialog.Portal>
              </Dialog.Root>
            ))}
          </div>
          <a className="all-work-link" href={github} target="_blank" rel="noreferrer">There’s more where that came from. <span>Explore my GitHub <ArrowUpRight size={16} /></span></a>
        </section>
        <section id="about" className="about-section"><div className="page-width about-grid">
          <div className="about-photo-wrap"><img src={snorkeling} width={887} height={1920} loading="lazy" alt="Snorkelers exploring clear blue ocean water" /><span className="about-photo-caption">A DIFFERENT KIND OF DEEP DIVE.</span></div>
          <div className="about-copy"><div className="eyebrow section-number">02 / BEYOND THE CODE</div><h2>More than<br /><em>what I build.</em></h2><p>I’m a computer science student at the University of Florida, drawn to the space where software, data, and real-world problems meet.</p><p>But a screen is only part of the story. You’ll also find me snorkeling, on a soccer field, or out for a run — anything that keeps me moving and exploring.</p><p>I love building community and being around people who challenge me to grow. Whether it’s a team project or a new adventure, I’m here for the people as much as the process.</p><div className="interest-tags"><span><Waves size={17} /> Snorkeling</span><span><CircleDot size={17} /> Soccer</span><span><Footprints size={17} /> Running</span></div><a className="text-link roots-read" href="#my-roots">Read My Roots <ArrowDown size={16} /></a></div>
        </div></section>
        <section id="my-roots" className="section page-width roots-reading" aria-labelledby="roots-title">
          <div className="eyebrow section-number">MY ROOTS</div>
          <h2 id="roots-title">{rootsTitle}</h2>
          <div className="roots-columns">
            {rootsChapters.map(chapter => (
              <article key={chapter.place}>
                <span className="eyebrow">Chapter {chapter.number} · {chapter.place}</span>
                <h3>{chapter.title}</h3>
                <p>{chapter.intro}</p>
                {chapter.memories.map(memory => <p key={memory.label}>{memory.text}</p>)}
              </article>
            ))}
          </div>
          <blockquote>“{rootsMessage}”</blockquote>
          <p className="roots-ending">{rootsEnding}</p>
        </section>
        <section id="experience" className="section page-width experience-section"><div className="section-heading"><div><div className="eyebrow section-number">03 / THE JOURNEY SO FAR</div><h2>Learning by <em>doing.</em></h2></div><a className="text-link" href={resume} target="_blank" rel="noreferrer">The full résumé <ArrowUpRight size={17} /></a></div>
          <div className="experience-list">
            {experiences.map(item => <div className="experience-row" key={item.name}><Code2 size={21} strokeWidth={1.4} /><div><h3>{item.name}</h3><span>{item.role}</span></div><p>{item.text}</p><span className="experience-type">{item.type}</span></div>)}
          </div>
          <div className="education-note"><span>EDUCATION</span><p>University of Florida <strong>BS, Computer Science · Expected May 2029</strong></p><span className="education-gpa">4.00 GPA</span></div>
        </section>
        <section id="contact" className="contact-section page-width"><div className="eyebrow section-number">04 / WHAT’S NEXT?</div><h2>Good things start<br />with <em>a conversation.</em></h2><p>Have an engineering opportunity, an interesting idea,<br />or just want to connect? I’d love to hear from you.</p><a className="button-primary" href="mailto:clage388@gmail.com">Say hello <ArrowUpRight size={17} /></a><a className="contact-email" href="mailto:clage388@gmail.com">clage388@gmail.com</a><span className="contact-small">Curious minds and good people always welcome.</span></section>
      </main>
      <footer className="page-width site-footer"><a className="wordmark" href="#">carlos lage<span>.</span></a><span>Built with curiosity. And a little caffeine.</span><a href="#main">Back to top <ArrowRight size={15} className="back-arrow" /></a></footer>
    </>
  );
}
