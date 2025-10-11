import Hero from '@/components/Hero';
import About from '@/components/About';
import Programs from '@/components/Programs';

export default function Home() {
  return (
    <main className="min-h-screen">
      <Hero />
      <About />
      <Programs />
    </main>
  );
}
