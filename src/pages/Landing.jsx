import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, FolderLock, Scale } from 'lucide-react';

export default function Landing() {
  return (
    <>
      <header className="jr-width jr-public-header">
        <Link to="/" className="jr-brand"><span><Scale size={20} aria-hidden="true" /></span> JamRights</Link>
        <Link to="/login" className="jr-button jr-button--outline">Sign in</Link>
      </header>
      <div className="jr-width">
        <section className="jr-landing-hero">
          <div>
            <p className="jr-kicker">Legal navigation for Jamaica</p>
            <h1>Know where <em>to start.</em></h1>
            <p className="jr-lead">When a legal issue comes up, put the facts, key dates and evidence notes in one place. Then find the Jamaican legal resources you need to take the next step.</p>
            <div className="jr-actions">
              <Link to="/matters/new" className="jr-button">Start a matter <ArrowRight size={18} /></Link>
              <Link to="/directory" className="jr-button jr-button--outline">Find legal help</Link>
            </div>
          </div>
          <div className="jr-hero-art" aria-hidden="true">
            <img src="/images/luxury_scales_hero_1773957882487.png" alt="" fetchPriority="high" width="640" height="640" />
          </div>
        </section>
        <section className="jr-landing-guides" aria-label="How JamRights helps">
          <article><FolderLock aria-hidden="true" /><h2>Keep your records together</h2><p>Save your account of what happened, the dates on your notices and a list of evidence to gather.</p></article>
          <article><BookOpen aria-hidden="true" /><h2>Explore a legal topic</h2><p>Get oriented on topics such as housing, work and pay, and family matters.</p></article>
          <article><Scale aria-hidden="true" /><h2>Ask the right people</h2><p>Find official court resources, legal aid contacts and the General Legal Council’s register.</p></article>
        </section>
        <Link className="jr-text-link jr-landing-end" to="/directory">Browse Jamaican legal resources <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
    </>
  );
}
