import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Services } from './components/Services';
import { HowWeWork } from './components/HowWeWork';
import { Products } from './components/Products';
import { TechnologyExpertise } from './components/TechnologyExpertise';
import { WhyChoose } from './components/WhyChoose';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { PolicyPage } from './components/PolicyPage';

function LegalPage() {
  if (window.location.pathname === '/privacy-policy') {
    return (
      <PolicyPage
        title="Privacy Policy"
        documentPath="/privacy-policy.md"
      />
    );
  }

  if (window.location.pathname === '/terms-of-service') {
    return (
      <PolicyPage
        title="Terms of Service"
        documentPath="/terms-of-service.md"
      />
    );
  }

  return null;
}

export default function App() {
  const isLegalPage =
    window.location.pathname === '/privacy-policy' ||
    window.location.pathname === '/terms-of-service';

  return (
    <div className="relative min-h-screen overflow-x-clip bg-ink-950">
      <Navbar />
      {isLegalPage ? (
        <LegalPage />
      ) : (
        <main>
          <Hero />
          <Services />
          <HowWeWork />
          <Products />
          <About />
          <TechnologyExpertise />
          <WhyChoose />
          <Contact />
        </main>
      )}
      <Footer />
    </div>
  );
}
