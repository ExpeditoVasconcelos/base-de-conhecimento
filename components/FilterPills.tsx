'use client'

const TECHNOLOGIES = ['Todos', 'huawei', 'ZTE', 'Tp-link', 'Intelbras', 'Opa suíte', 'IXC', 'Skils']

interface FilterPillsProps {
  active: string
  onChange: (technology: string) => void
}

export function FilterPills({ active, onChange }: FilterPillsProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {TECHNOLOGIES.map((tech) => {
        const isActive = active === tech
        return (
          <button
            key={tech}
            id={`filter-${tech.toLowerCase().replace(/\s/g, '-')}`}
            onClick={() => onChange(tech)}
            className={`px-3 py-1 text-xs font-medium rounded-full border transition-all duration-150 ${
              isActive
                ? 'bg-accent border-accent text-white'
                : 'bg-transparent border-muted text-secondary hover:border-[#484f58] hover:text-primary'
            }`}
          >
            {tech}
          </button>
        )
      })}
    </div>
  )
}
