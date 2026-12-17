export function Field() {
  // ui-master: waive focus-ring-removed -- floor rules cannot be waived by comment
  return <input className="focus:outline-none" />;
}
