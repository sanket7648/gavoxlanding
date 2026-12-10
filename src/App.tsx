import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Services } from './components/Services';
import { Products } from './components/Products';
import { WhyChoose } from './components/WhyChoose';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';

export default function App() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-ink-950">
      <Navbar />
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
      <Footer />
    </div>
  );
}
