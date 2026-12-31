import {
  experienceCategories, local, monthLabel,
  type Experience, type Locale, type SiteCopy,
} from '@/lib/portfolio'

const categoryOrder = new Map<string, number>(experienceCategories.map(({ value }, index) => [value, index]))
const priority = ({ category }: Experience) => categoryOrder.get(category ?? '') ?? experienceCategories.length

export function ExperienceTimeline({ experiences, locale, copy }: {
  experiences: Experience[]
  locale: Locale
  copy: SiteCopy
}) {
  const ordered = [...experiences].sort((a, b) =>
    priority(a) - priority(b) || b.start.localeCompare(a.start))

  return <section className="workshop" id="experience" aria-labelledby="experience-title">
    <div className="career">
      <div className="career-intro">
        <h2 className="section-title" id="experience-title">{copy.route}</h2>
        <p>{copy.routeIntro}</p>
      </div>
      <ol className="track">
        {ordered.map((item, index) => <li key={item._id} data-experience={item._id}>
          {index < ordered.length - 1 && <svg className="route-segment" viewBox="0 0 100 100"
            preserveAspectRatio="none" aria-hidden="true">
            <path d="M15 0 C15 49 85 51 85 100" vectorEffect="non-scaling-stroke" />
            <path className="route-ink" d="M15 0 C15 49 85 51 85 100" vectorEffect="non-scaling-stroke" />
          </svg>}
          <details name="career-route" open={index === 0}>
            <summary>
              <span className="route-stop" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <span className="route-date">
                <time dateTime={item.start}>{monthLabel(item.start, locale)}</time> – {item.end
                  ? <time dateTime={item.end}>{monthLabel(item.end, locale)}</time> : copy.present}
              </span>
              <strong>{item.organization}</strong>
              <span className="route-meta">{local(item.role, locale)}</span>
            </summary>
            <p>{local(item.description, locale)}</p>
          </details>
        </li>)}
      </ol>
    </div>
  </section>
}
