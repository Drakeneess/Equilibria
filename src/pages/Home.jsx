import "../seo-accessibility.css";
import Hero from "../components/Hero/hero";
import Navbar from "../components/Navbar/navbar";
import CEOSection from "../components/CEO/CEOSection";
import PromoBanner from "../components/PromoBanner/PromoBanner";
import Services from "../components/Services/Services";
import Footer from "../components/Footer/Footer";
import OurTechnology from "../components/OurTechnology/OurTechnology";
import Blog from "../components/Blog/Blog";
import Contact from "../components/Contact/Contact";
import usePageTitle from "../hooks/usePageTitle";
import TrustBar from "../components/TrustBar/TrustBar";

export default function Home() {
  usePageTitle("Fisioterapia y Kinesiología en La Paz | Equilibria");

  return (
    <>
      <a className="seo-skip-link" href="#main-content">Saltar al contenido principal</a>
      <Navbar />
      <main id="main-content" tabIndex={-1}>

      <div className="hero-wrapper">
        <Hero/>
      </div>
      <TrustBar />
      <CEOSection />
      <Services />
      <OurTechnology />
      <Blog />
      <Contact />
      <PromoBanner />
      </main>
      <Footer />
    </>
  );
}