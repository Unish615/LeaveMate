import FeatureCard from "./FeatureCard";
const items = [
  [
    "1",
    "Online application",
    "Pick a leave type, dates and a reason. Your manager sees it straight away.",
  ],
  [
    "2",
    "One-click approval",
    "Managers approve or reject in a click. Employees are notified instantly.",
  ],
  [
    "3",
    "Automatic balances",
    "Sick, casual and annual days update by themselves. No manual counting.",
  ],
  [
    "4",
    "HR reports",
    "See who is on leave today and how many days each employee has taken.",
  ],
];
export default function Features() {
  return (
    <>
      <section className="callout" id="how-it-works">
        <div>
          <b>From lost forms to one clear system</b>
          <span>
            Paper forms, forgotten approvals and manual counting slow everyone
            down. LeaveMate fixes all three.
          </span>
        </div>
        <a className="button button-light" href="/register">
          Create an account
        </a>
      </section>
      <section className="features section" id="features">
        <h2>Everything leave management needs</h2>
        <div className="feature-grid">
          {items.map(([icon, title, body]) => (
            <FeatureCard key={title} icon={icon} title={title}>
              {body}
            </FeatureCard>
          ))}
        </div>
      </section>
      <span id="roles" className="roles-anchor" />
    </>
  );
}
