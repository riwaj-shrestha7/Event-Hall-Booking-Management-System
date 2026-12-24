import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import Hero from "../components/landing/Hero";
import Features from "../components/landing/Features";

import HallGallery from "../components/landing/HallGallery";

function Home() {
  return (
    <div className="home-page">
      <Navbar />
      <Hero />
      <HallGallery />
      <Features />
      <Footer />
    </div>
  );
}

export default Home;