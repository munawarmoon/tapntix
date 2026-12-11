/** Shared page header for About / Contact / FAQ / Terms. */
export default function InfoHead({ kicker, line1, line2, lead, children }) {
  return (
    <header className="info__head container">
      <p className="info__kicker">{kicker}</p>
      <h1 className="info__title">
        <span>{line1}</span>
        <span className="info__mark">{line2}</span>
      </h1>
      {lead && <p className="info__lead">{lead}</p>}
      {children}
    </header>
  );
}
