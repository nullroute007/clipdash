import useTheme from "./hooks/useTheme";
import Background from "./components/Background";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Marquee from "./components/Marquee";
import Features from "./components/Features";
import HowItWorks from "./components/HowItWorks";
import FAQ from "./components/FAQ";
import Footer from "./components/Footer";

export default function App() {
  const [theme, toggle] = useTheme();
  return (
    <>
      <Background />
      <Navbar theme={theme} toggle={toggle} />
      <main>
        <Hero />
        <Marquee />
        <Features />
        <HowItWorks />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}