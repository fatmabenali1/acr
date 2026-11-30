import { fleetGroups } from '../../data/fleet.js'

function FleetFilter({ activeGroup, onChange, counts }) {
  const filters = ['All', ...fleetGroups]

  return (
    <div className="fleet-filter-row">
      <div className="fleet-filter-tabs" role="group" aria-label="Filter vehicles by category">
        {filters.map((group) => (
          <button
            key={group}
            className={`fleet-filter-tab ${activeGroup === group ? 'fleet-filter-tab-active' : ''}`}
            type="button"
            aria-pressed={activeGroup === group}
            onClick={() => onChange(group)}
          >
            {group}
          </button>
        ))}
      </div>
      <p className="fleet-result-count" aria-live="polite">
        {counts} {counts === 1 ? 'vehicle' : 'vehicles'}
      </p>
    </div>
  )
}

export default FleetFilter
