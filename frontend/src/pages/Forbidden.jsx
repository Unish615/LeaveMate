import { Link } from 'react-router-dom'
import Container from '../components/layout/Container'

export default function Forbidden() {
  return <div className="not-found"><Container><div className="eyebrow">ACCESS RESTRICTED</div><h1>403</h1><h2>This account has no assigned application role.</h2><p>Contact HR if you believe this is a mistake.</p><Link className="button button-primary" to="/">Return home</Link></Container></div>
}
