export function effectiveStatus(card, edit) {
  return edit?.confirmed ? "REVIEWED" : card.status;
}
export function makeBrief(review, edits = {}, checks = {}) {
  const rows = review.requirements.map(c => ({...c, edit: edits[c.id], current: edits[c.id]?.value?.trim() || c.value}));
  const confirmed = rows.filter(c => c.status === "CONFIRMED" && !c.edit?.value && !c.edit?.confirmed);
  const reviewed = rows.filter(c => c.edit?.confirmed && c.edit.value?.trim());
  const pending = rows.filter(c => !reviewed.includes(c) && !confirmed.includes(c));
  const questions = review.questions.filter(q => !rows.filter(c => c.field===q.field && c.status!=="CONFIRMED").every(c=>c.edit?.confirmed && c.edit.value?.trim()));
  const scope = confirmed.map(c=>`- [${checks[c.id] ? "x" : " "}] ${c.field}: ${c.current}`);
  const manual = reviewed.map(c=>`- [${checks[c.id] ? "x" : " "}] ${c.field}: ${c.current} (reviewer input, not original evidence)`);
  return [
    "DRAFT PROJECT BRIEF — verify with the client",
    "\nSOURCE-LINKED CONFIRMED SCOPE", ...(scope.length ? scope : ["- No confirmed scope yet."]),
    "\nREVIEWER-ADDED DECISIONS", ...(manual.length ? manual : ["- None."]),
    "\nOPEN DECISIONS", ...(pending.length ? pending.map(c=>`- ${c.field}: TBD${c.edit?.value ? " (proposed: "+c.edit.value+")" : c.quote ? " (source: "+c.quote+")" : ""}`) : ["- None detected."]),
    "\nCLIENT QUESTIONS", ...(questions.length ? questions.map(q=>`- [${q.priority}] ${q.question}`) : ["- No outstanding detected questions; review for omissions."]),
    "\nORIGINAL REQUEST", review.original,
    "\nImportant: extraction is rule based and may miss details. This is not a client-approved contract."
  ].join("\n");
}
export function highlightParts(source, card) {
  if (!card || card.sourceStart == null || card.sourceEnd == null || source.slice(card.sourceStart,card.sourceEnd)!==card.quote) return [source,"",""];
  return [source.slice(0,card.sourceStart),source.slice(card.sourceStart,card.sourceEnd),source.slice(card.sourceEnd)];
}
