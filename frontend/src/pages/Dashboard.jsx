import { useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import Container from '../components/layout/Container'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
export default function Dashboard() { const {user,logout} = useAuth(); const navigate = useNavigate(); async function signOut(){ await logout(); navigate('/') } return <Container className="dashboard"><div className="dashboard-heading"><div><div className="eyebrow">YOUR LEAVEMATE</div><h1>Welcome, {user?.full_name?.split(' ')[0] || 'there'}.</h1><p>Here’s your space to plan a little time away.</p></div><Button variant="secondary" onClick={signOut}>Sign out</Button></div><div className="dashboard-grid"><Card><span className="eyebrow">ACCOUNT</span><h2>{user?.full_name}</h2><p>{user?.email}</p><div className="profile-meta"><span>{user?.role || 'Employee'}</span><span>{user?.department || 'General'}</span></div></Card><Card className="welcome-card"><span className="feature-icon">✳</span><h2>Your next chapter starts here.</h2><p>Leave balances and requests will appear here as you connect to your team.</p></Card></div></Container> }
