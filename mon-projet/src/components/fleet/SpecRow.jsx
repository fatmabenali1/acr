function SpecRow({ icon: Icon, label, value }) {
  return (
    <div className="fleet-spec-row">
      <Icon size={17} aria-hidden="true" />
      <div>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    </div>
  )
}

export default SpecRow
