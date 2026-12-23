import { services } from "@/lib/content";

export default function Services() {
  return (
    <section className="services section" id="services" aria-labelledby="services-title">
      <div className="services-head">
        <span className="label">Services</span>
        <h2 id="services-title" className="display" data-split>
          What I can <em>build</em> for you
        </h2>
        <p data-reveal>
          For teams with too much manual work, data they never use, or a site nobody remembers.
        </p>
      </div>
      <ol className="services-list">
        {services.map((s, i) => (
          <li className="service" key={s.title} tabIndex={0} data-reveal>
            <span className="service-num">0{i + 1}</span>
            <h3>{s.title}</h3>
            <div className="service-body">
              <div>
                <p>{s.body}</p>
                <span>{s.tools}</span>
              </div>
            </div>
            <span className="service-plus" aria-hidden="true" />
          </li>
        ))}
      </ol>
    </section>
  );
}
