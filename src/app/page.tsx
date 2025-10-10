import Hero from '@/components/Hero';
import About from '@/components/About';
import Programs from '@/components/Programs';
import Enrollgements from '@/components/Enrollgements';

export default function Home() {
  return (
    <main className="min-h-screen">
      <Hero />
      <About />
      <Programs />
      <Enrollgements />
    </main>
  );
}
