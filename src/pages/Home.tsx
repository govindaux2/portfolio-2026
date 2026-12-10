import { Nav } from '../components/Nav';
import { Hero } from '../components/Hero';

export function Home({ edition = 'set' }: { edition?: 'set' | 'archive' }) {
  return (
    <>
      <Nav />
      <main className="home-stack">
        <Hero edition={edition} />
      </main>
    </>
  );
}
