// App.tsx
// The whole site is one page made of sections, top to bottom.
// To reorder sections, just reorder these lines.
// To remove one, delete its line (and its nav link in siteData.ts).

import NavBar from "./Components/NavBar";
import Hero from "./Components/Hero";
import Services from "./Components/Services";
import Projects from "./Components/Projects";
import Insured from "./Components/Insured";
import GoogleSection from "./Components/GoogleSection";
import About from "./Components/About";
import ServiceArea from "./Components/ServiceArea";
import Contact from "./Components/Contact";

function App() {
  return (
    <>
      <NavBar />
      <main>
        <Hero />
        <Services />
        <Projects />
        <Insured />
        <GoogleSection />
        <About />
        <ServiceArea />
        <Contact />
      </main>
    </>
  );
}

export default App;
