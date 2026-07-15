import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import Plans from "@/components/Plans";

export default function Home() {
  return (
    <main>
      <div className="background-orb orb-one" />
      <div className="background-orb orb-two" />
      <div className="background-orb orb-three" />

      <Navbar />
      <Hero />
      <Plans />
    </main>
  );
}