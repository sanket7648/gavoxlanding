import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Services } from './components/Services';
import { Products } from './components/Products';
import { WhyChoose } from './components/WhyChoose';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { PolicyPage } from './components/PolicyPage';

function LegalPage() {
  if (window.location.pathname === '/privacy-policy') {
    return (
      <PolicyPage
        title="Privacy Policy"
        documentPath="/gavox-global-privacy-policy.md"
      />
    );
  }

  if (window.location.pathname === '/terms-of-service') {
    return (
      <PolicyPage
        title="Terms of Service"
        documentPath="/gavox-global-terms-of-service.md"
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
          <About />
          <div className="relative">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-px max-w-4xl bg-gradient-to-r from-transparent via-white/15 to-transparent"
              aria-hidden="true"
            />
            <Services />
          </div>
          <Products />
          <WhyChoose />
          <Contact />
        </main>
      )}
      <Footer />
    </div>
  );
}
