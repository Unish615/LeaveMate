import { Link, useNavigate } from 'react-router-dom'
import Container from '../components/layout/Container'
const sections = [
  ['Acceptance of terms', 'By creating an account or logging in to LeaveMate, you agree to follow these terms. If you do not agree, please do not use the system.'],
  ['Who can use LeaveMate', 'LeaveMate is for employees, managers and HR staff of the company. Your role is assigned by HR and decides which pages and actions you can use.'],
  ['Your account', 'You are responsible for keeping your email and password safe. Do not share your login with anyone. Tell HR at once if you think your account has been used by someone else.'],
  ['Leave requests', 'Leave requests must be true and sent with the correct leave type, dates and reason. A request is only final once your manager approves it. Approved leave is taken from your leave balance automatically.'],
  ['Manager and HR duties', 'Managers should review pending requests fairly and on time. HR may add or edit employee details, manage leave types and deactivate accounts when someone leaves the company.'],
  ['Privacy and data', 'LeaveMate stores your name, email, role, department and leave records. This data is used only to manage leave and is visible only to people who need it for their role.'],
  ['Acceptable use', 'Do not try to access other users’ data, change records you are not allowed to change, or use the system for anything other than leave management.'],
  ['Changes to these terms', 'These terms may be updated from time to time. Continuing to use LeaveMate after a change means you accept the new terms.'],
]
export default function Terms() {
  const navigate = useNavigate()
  return <main className="terms-page"><Container><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><b>Terms and Conditions</b></div><article className="terms-card"><h1>Terms and Conditions</h1><p className="terms-updated">Last updated: December 12, 2026</p><hr/>{sections.map(([title, body], index)=><section key={title}><h2>{index+1}. {title}</h2><p>{body}</p></section>)}<div className="terms-actions"><button className="button button-primary" onClick={()=>navigate(-1)}>I agree</button><button className="button button-outline" onClick={()=>navigate(-1)}>Back</button></div></article></Container></main>
}
