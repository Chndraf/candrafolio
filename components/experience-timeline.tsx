import {
  experienceCategories, local, monthLabel,
  type Experience, type Locale, type SiteCopy,
} from '@/lib/portfolio'

const uncategorized = { value: 'other', id: 'Lainnya', en: 'Other experience' } as const
const categories = [...experienceCategories, uncategorized]

export function ExperienceTimeline({ experiences, locale, copy }: {
  experiences: Experience[]
  locale: Locale
  copy: SiteCopy
}) {
  const groups = categories.map(category => ({
    ...category,
    entries: experiences.filter(item => {
      if (category.value !== 'other') return item.category === category.value
      return !experienceCategories.some(({ value }) => value === item.category)
    }).sort((a, b) => b.start.localeCompare(a.start)),
  })).filter(group => group.entries.length > 0)

  return <section className="workshop" id="experience" aria-labelledby="experience-title">
    <div className="career">
      <div className="career-intro">
        <h2 className="section-title" id="experience-title">{copy.route}</h2>
        <p>{copy.routeIntro}</p>
      </div>
      <div className="career-timeline">
        {groups.map((group, groupIndex) => <section className="career-group" key={group.value}
          aria-labelledby={`experience-${group.value}-title`}>
          <h3 id={`experience-${group.value}-title`}>{group[locale]}</h3>
          <ol className="track">
            {group.entries.map((item, index) => <li key={item._id} data-experience={item._id}>
              {index < group.entries.length - 1 && <svg className="route-segment" viewBox="0 0 100 100"
                preserveAspectRatio="none" aria-hidden="true">
                <path d="M15 0 C15 49 85 51 85 100" vectorEffect="non-scaling-stroke" />
                <path className="route-ink" d="M15 0 C15 49 85 51 85 100" vectorEffect="non-scaling-stroke" />
              </svg>}
              <details name="career-route" open={groupIndex === 0 && index === 0}>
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
        </section>)}
      </div>
    </div>
  </section>
}
