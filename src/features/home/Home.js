import Hero from "./hero/Hero";
import Specials from "./specials/Specials";
import Testimonials from "./testimonials/Testimonials";
import About from "./about/About";

/** The landing page: the four sections of the Figma home frame, in order. */
export default function Home() {
  return (
    <>
      <Hero />
      <Specials />
      <Testimonials />
      <About />
    </>
  );
}
