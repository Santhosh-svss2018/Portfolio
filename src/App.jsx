import { VoiceProvider } from './context/VoiceContext.jsx';
import { useScrollState } from './hooks/useScrollState.js';
import { useToast } from './hooks/useToast.js';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import StatsBar from './components/StatsBar.jsx';
import About from './components/About.jsx';
import Skills from './components/Skills.jsx';
import Projects from './components/Projects.jsx';
import Certifications from './components/Certifications.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';
import VoiceAssistant from './components/VoiceAssistant.jsx';
import ToastContainer from './components/ToastContainer.jsx';

function PortfolioLayout() {
  const { scrollProgress, isScrolled, showBackToTop, activeSection } = useScrollState();
  const { toasts, showToast } = useToast();

  return (
    <>
      <Navbar
        scrollProgress={scrollProgress}
        isScrolled={isScrolled}
        activeSection={activeSection}
      />

      <main id="main-content">
        <Hero />
        <StatsBar />
        <About />
        <Skills />
        <Projects />
        <Certifications />
        <Contact onNotify={showToast} />
      </main>

      <Footer showBackToTop={showBackToTop} />

      <VoiceAssistant />

      <ToastContainer toasts={toasts} />
    </>
  );
}

export default function App() {
  return (
    <VoiceProvider>
      <PortfolioLayout />
    </VoiceProvider>
  );
}
