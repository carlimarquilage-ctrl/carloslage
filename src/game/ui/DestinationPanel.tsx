import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, ArrowUpRight, Award, BookOpen, Code2, ExternalLink, GraduationCap, Lock, Mail, MapPin, Trophy, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { achievementGroups, experiences, github, linkedin, projects, rootsChapters, rootsMessage } from "@/lib/portfolio";
import resume from "@/assets/carlos-lage-resume.pdf.asset.json";
import { destinationById, type DestinationId } from "../data/destinations";
import { useCareerStore } from "../store";

function ProfileContent() {
  const skills = [...new Set(projects.flatMap((project) => project.tags))];
  return (
    <>
      <div className="profile-card">
        <div className="profile-shirt">10</div>
        <div><span>PLAYER PROFILE</span><h3>Carlos Lage</h3><p>Software engineer in the making. Curious by nature, a builder at heart.</p></div>
      </div>
      <div className="profile-stats"><div><strong>4.00</strong><span>UF GPA</span></div><div><strong>2029</strong><span>EXPECTED GRADUATION</span></div><div><strong>AI + SWE</strong><span>FOCUS</span></div></div>
      <div className="panel-section"><h3><GraduationCap size={18} /> Education</h3><p>BS in Computer Science at the University of Florida, expected May 2029. Associate of Arts completed before beginning at UF.</p></div>
      <div className="panel-section"><h3><Code2 size={18} /> Technical toolkit</h3><div className="career-tags">{skills.map((skill) => <span key={skill}>{skill}</span>)}</div></div>
      <div className="panel-section"><h3>Beyond the screen</h3><p>Soccer, running, snorkeling, and building community with people who challenge me to grow.</p></div>
    </>
  );
}

function ProjectsContent() {
  return <div className="panel-projects">{projects.map((project, index) => (
    <details key={project.id} open={index === 0}>
      <summary><span>0{index + 1}</span><strong>{project.title}</strong><ArrowRight size={17} /></summary>
      <div className="project-station-content"><span className="panel-overline">{project.category}</span><p>{project.description}</p><p>{project.details}</p><p>{project.outcome}</p>{project.next && <p>{project.next}</p>}<div className="career-tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>{project.url && <a href={project.url} target="_blank" rel="noreferrer">View project on GitHub <ArrowUpRight size={15} /></a>}</div>
    </details>
  ))}</div>;
}

function CareerContent() {
  return <div className="career-timeline">{experiences.map((experience, index) => <div className="career-timeline-row" key={experience.name}><span>{String(index + 1).padStart(2, "0")}</span><div><small>{experience.type}</small><h3>{experience.name}</h3><strong>{experience.role}</strong><p>{experience.text}</p></div></div>)}</div>;
}

function AchievementsContent() {
  return <><p className="panel-intro">Verified milestones from the journey so far. No invented awards, no empty stats.</p><div className="achievement-groups">{achievementGroups.map((group) => <section key={group.title}><h3><Trophy size={17} />{group.title}</h3>{group.items.map((item) => <div className="achievement-item" key={item.name}><Award size={18} /><div><strong>{item.name}</strong><p>{item.detail}</p></div></div>)}</section>)}<div className="locked-achievement"><Lock size={20} /><div><strong>Future achievement</strong><p>Locked — the next chapter is still being written.</p></div></div></div></>;
}

function RootsContent() {
  return <><div className="roots-route"><span>CUBA</span><ArrowRight size={16} /><span>MIAMI</span><ArrowRight size={16} /><span>GAINESVILLE</span></div><div className="roots-chapters">{rootsChapters.map((chapter) => <section key={chapter.number}><span>{chapter.number}</span><div><small>{chapter.place}</small><h3>{chapter.title}</h3><p>{chapter.text}</p></div></section>)}</div><blockquote>{rootsMessage}</blockquote><p className="panel-note"><MapPin size={15} /> The immersive three-chapter environment is planned for Phase 3; its content is structured for future photographs and memories.</p></>;
}

function PitchContent() {
  return <><p className="panel-intro">The things that keep me moving, exploring, and connected beyond the code.</p><div className="interest-cards"><section><span>01</span><h3>Soccer</h3><p>From varsity soccer to a lifelong love of the beautiful game.</p></section><section><span>02</span><h3>Running</h3><p>Making room for momentum, reflection, and the next challenge.</p></section><section><span>03</span><h3>Snorkeling</h3><p>A different kind of deep dive — curious, active, and always exploring.</p></section></div><div className="panel-section"><h3>Community matters</h3><p>I love being around people who help me grow. Whether it’s a team project or a new adventure, I’m here for the people as much as the process.</p></div></>;
}

function ContactContent() {
  return <><p className="panel-intro">Have an engineering opportunity, an interesting idea, or just want to connect? I’d love to hear from you.</p><a className="contact-primary" href="mailto:clage388@gmail.com"><Mail size={19} />clage388@gmail.com<ArrowUpRight size={18} /></a><div className="contact-links"><a href={resume.url} target="_blank" rel="noreferrer">View résumé <ExternalLink size={16} /></a><a href={github} target="_blank" rel="noreferrer">GitHub <ExternalLink size={16} /></a><a href={linkedin} target="_blank" rel="noreferrer">LinkedIn <ExternalLink size={16} /></a></div></>;
}

export function DestinationPanel({ id }: { id: DestinationId | null }) {
  const closeDestination = useCareerStore((state) => state.closeDestination);
  if (!id) return null;
  const destination = destinationById[id];
  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) closeDestination(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="destination-overlay" />
        <Dialog.Content className="destination-panel">
          <div className="destination-panel-top"><span>{destination.number} / {destination.venue}</span><Dialog.Close aria-label="Close destination"><X size={20} /></Dialog.Close></div>
          <Dialog.Title>{destination.name}</Dialog.Title>
          <Dialog.Description>Explore this chapter of Carlos’s engineering journey.</Dialog.Description>
          <div className="destination-panel-body">
            {id === "profile" && <ProfileContent />}
            {id === "projects" && <ProjectsContent />}
            {id === "career" && <CareerContent />}
            {id === "achievements" && <AchievementsContent />}
            {id === "roots" && <RootsContent />}
            {id === "pitch" && <PitchContent />}
            {id === "contact" && <ContactContent />}
          </div>
          <div className="destination-panel-footer"><Link to="/"><BookOpen size={16} />Quick Portfolio</Link><Dialog.Close>Back to the world <ArrowRight size={16} /></Dialog.Close></div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
