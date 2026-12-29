import { Suspense, lazy, useCallback, useRef, useState } from 'react';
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

const IntroScene = lazy(() => import('./animations/IntroScene.jsx'));
const AssemblyScene = lazy(() => import('./animations/AssemblyScene.jsx'));

const PORTFOLIO_HASHES = new Set([
  '#home',
  '#about',
  '#skills',
  '#projects',
  '#certificates',
  '#contact',
]);

function getInitialRouteMode() {
  if (typeof window === 'undefined') return 'assembly';
  const { pathname, hash, search } = window.location;
  const params = new URLSearchParams(search);

  // Preserve Milestone 1 static PC preview route
  if (params.get('preview') === 'static') return 'static';

  // Optional direct bypass into portfolio via query param or section hash
  if (
    params.get('skipIntro') === '1' ||
    params.get('portfolio') === '1' ||
    PORTFOLIO_HASHES.has(hash)
  ) {
    return 'portfolio';
  }

  // Root URL ('/') and '/pc-preview' alias both launch the cinematic PC assembly intro by default
  if (
    pathname === '/pc-preview' ||
    pathname === '/pc-preview/' ||
    hash === '#pc-preview' ||
    params.get('preview') === 'pc' ||
    pathname === '/'
  ) {
    return 'assembly';
  }

  return 'assembly';
}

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
  const [routeMode, setRouteMode] = useState(getInitialRouteMode);
  const enteredRef = useRef(false);

  // Seamless, single-shot no-reload handoff from the 3D monitor straight into the live React portfolio
  const handleEnterPortfolio = useCallback(() => {
    if (enteredRef.current) return;
    enteredRef.current = true;
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      window.history.replaceState(null, '', '/');
    }
    setRouteMode('portfolio');
  }, []);

  if (routeMode === 'static') {
    return (
      <Suspense fallback={null}>
        <IntroScene />
      </Suspense>
    );
  }

  if (routeMode === 'assembly') {
    return (
      <Suspense fallback={null}>
        <AssemblyScene autoEnterPortfolio onComplete={handleEnterPortfolio} />
      </Suspense>
    );
  }

  return (
    <VoiceProvider>
      <PortfolioLayout />
    </VoiceProvider>
  );
}
