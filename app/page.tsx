import Experience from "@/components/Experience";
import { Hero, Nav, Readout } from "@/components/Hero";
import SunDial from "@/components/SunDial";
import Story from "@/components/Story";
import Features from "@/components/Features";
import Specs from "@/components/Specs";
import Preorder from "@/components/Preorder";

export default function Home() {
  return (
    <>
      <Experience />
      <Nav />
      <main className="page">
        <Hero />
        <section id="day" data-section="dial" className="day">
          <div className="day-head">
            <h2 className="h2">Drag the day.</h2>
            <p className="lead">Lueur follows the sun where you live. Move it yourself and watch the room change with it.</p>
          </div>
          <SunDial />
          <Readout className="day-readout" />
        </section>
        <Story />
        <Features />
        <Specs />
        <Preorder />
        <footer className="footer">
          <span className="footer-mark">Lueur</span>
          <p>Lueur is a concept product, designed and built by Eljas as a portfolio project.</p>
          <span>© 2026</span>
        </footer>
      </main>
    </>
  );
}
