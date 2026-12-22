import { earlierExperience, experience, profile } from "@/lib/content";
import Magnetic from "./Magnetic";

export default function About() {
  return (
    <section className="about section" id="about" aria-labelledby="about-title">
      <div className="about-grid">
        <span className="label">(About)</span>
        <div className="about-copy">
          <h2 id="about-title" className="display" data-split>
            I build things <em>people use.</em>
          </h2>
          <div className="about-cols">
            <p data-reveal>
              I studied Artificial Intelligence at Cairo University. At the Egyptian Food Bank I build forecasts, automations
              and dashboards for staff.
            </p>
            <p data-reveal>
              I&apos;m looking for AI and machine learning work, full-time or freelance.
            </p>
          </div>
          <Magnetic>
            <a className="pill" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
              <span>Full story on LinkedIn ↗</span>
            </a>
          </Magnetic>
        </div>
      </div>

      <div className="experience">
        <span className="label">(Experience)</span>
        <div>
          <ul>
            {experience.map((e) => (
              <li key={e.company} data-reveal>
                <span className="exp-period">{e.period}</span>
                <h3>{e.company}</h3>
                <span className="exp-role">{e.role}</span>
                <p>{e.note}</p>
              </li>
            ))}
          </ul>
          <p className="exp-earlier" data-reveal>
            {earlierExperience}
          </p>
        </div>
      </div>
    </section>
  );
}
