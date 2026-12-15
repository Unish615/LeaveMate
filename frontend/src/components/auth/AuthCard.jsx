import Card from '../ui/Card'
export default function AuthCard({ eyebrow, title, description, children }) { return <Card className="auth-card"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p className="auth-description">{description}</p>{children}</Card> }
