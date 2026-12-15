import Container from "../components/layout/Container";
import Hero from "../components/landing/Hero";
import Features from "../components/landing/Features";
export default function Home() {
  return (
    <div className="landing-main">
      <Container>
        <Hero />
        <Features />
      </Container>
    </div>
  );
}
