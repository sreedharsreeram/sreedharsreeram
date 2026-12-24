import { Colophon, sections } from '@/components/Chrome';
import { Contributions } from '@/components/Contributions';
import { Intro } from '@/components/Intro';
import { MochiCard } from '@/components/MochiCard';
import { ZoomLink } from '@/components/ZoomLink';
import { person } from '@/content/site';
import { getMochi } from '@/lib/mochi';

// Hides the page before it's first painted, so it doesn't flash in ahead of the intro. Shows it
// again after four seconds whatever happens, so a failed script can't leave the page blank.
const hideBeforeIntro = `try{var d=document.documentElement;if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('intro-pending');setTimeout(function(){d.classList.remove('intro-pending')},4000)}}catch(e){}`;

/**
 * Mochi's card, a line about the work, then the parts of the site.
 * If Mochi can't be fetched, the name and tagline stand in for him.
 */
export default async function Home() {
  const mochi = await getMochi();

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: hideBeforeIntro }} />
      <main className="page">
        <header className="home">
          {mochi ? (
            <>
              <h1 className="sr-only">{person.name}</h1>
              <MochiCard mochi={mochi} />
            </>
          ) : (
            <>
              <h1 className="home-name">{person.name}</h1>
              <p className="home-epithet">Researcher, photographer.</p>
            </>
          )}
          <p className="home-lede">
            I work on memory and context for AI agents at{' '}
            <a href="https://supermemory.ai" target="_blank" rel="noopener noreferrer">
              Supermemory
            </a>{' '}
            and study computer science at Arizona State University. I also take photographs, read,
            and write long explanations of how things work, usually by following one question all
            the way down.
          </p>
          <nav aria-label="Site">
            <ul className="home-index">
              {sections.map((section) => (
                <li key={section.href}>
                  <ZoomLink href={section.href} className="home-link">
                    <span data-zoom-target>{section.label}</span>
                  </ZoomLink>
                </li>
              ))}
            </ul>
          </nav>
        </header>

        <Contributions username={person.github} />

        <Colophon />
      </main>
      <Intro />
    </>
  );
}
