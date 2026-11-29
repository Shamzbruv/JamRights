import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BookOpenText, Building2, FileStack, FolderLock, Scale, ShieldCheck } from 'lucide-react';
import LibrarySearch from '../features/library/LibrarySearch';
import { topicStyles, useLibraryRequest, requestTopics } from '../features/library/legalLibrary';

const pathways = [
  { title: 'Browse legal guides', icon: BookOpenText, to: '/categories', text: 'Find plain-language information by topic.' },
  { title: 'Start a private matter', icon: FolderLock, to: '/matters/new', text: 'Keep your notes, dates and documents to gather in one place.' },
  { title: 'Find legal help', icon: Scale, to: '/directory', text: 'Check attorneys’ practising status or find legal aid.' },
];

export default function Landing() {
  const { data, loading, failed, retry } = useLibraryRequest(requestTopics);

  return (
    <>
      <section className="jr-front-hero">
        <div className="jr-width jr-landing-hero">
          <div className="jr-hero-copy">
            <p className="jr-market"><span aria-hidden="true" /> Built for legal issues in Jamaica</p>
            <h1>Understand your rights.<br /><em>Know your next step.</em></h1>
            <p className="jr-lead">Find straightforward guides to Jamaican legal issues, get your facts in order and find out where to go for help.</p>
            <LibrarySearch expanded />
            <div className="jr-hero-shortcuts">
              <Link to="/categories?type=property">Housing</Link>
              <Link to="/categories?type=employment">Work and pay</Link>
              <Link to="/categories?type=family">Family matters</Link>
            </div>
          </div>
          <aside className="jr-pathways" aria-labelledby="pathways-heading">
            <h2 id="pathways-heading">How can we help?</h2>
            {pathways.map(({ title, icon, to, text }) => {
              const Icon = icon;
              return (
                <Link className="jr-pathway" key={to} to={to}>
                  <span className="jr-pathway-icon"><Icon size={22} aria-hidden="true" /></span>
                  <span><strong>{title}</strong><small>{text}</small></span>
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              );
            })}
          </aside>
        </div>
      </section>

      <section className="jr-width jr-home-section" aria-labelledby="topic-heading">
        <div className="jr-section-intro">
          <div><h2 id="topic-heading">Find a guide by topic</h2><p>Start with the issue closest to what you’re dealing with.</p></div>
          <Link className="jr-text-link" to="/categories">Explore all guides <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        {loading && <p role="status" className="jr-card">Loading legal topics…</p>}
        {failed && <p role="alert" className="jr-card">Legal topics couldn’t load. <button className="jr-text-link jr-link-button" onClick={retry}>Try again</button></p>}
        {data && (
          <div className="jr-topic-grid">
            {data.map((topic) => {
              const style = topicStyles[topic.slug];
              const Icon = style?.icon ?? BookOpenText;
              return (
                <Link className="jr-card jr-topic-tile" key={topic.id} to={`/categories?type=${encodeURIComponent(topic.slug)}`}>
                  <span className="jr-topic-icon" data-colour={style?.colour}><Icon size={23} aria-hidden="true" /></span>
                  <span><strong>{style?.label ?? topic.title}</strong><small>{topic.legal_issues.length} {topic.legal_issues.length === 1 ? 'guide' : 'guides'}</small></span>
                  <ArrowUpRight size={19} aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section className="jr-home-section jr-workbench">
        <div className="jr-width jr-workbench-inner">
          <div>
            <FolderLock className="jr-topic-icon" size={42} aria-hidden="true" />
            <h2>Get ready for your next conversation.</h2>
            <p>Use My Workspace to organize what you know before you speak with a lawyer, contact a court registry or ask about legal aid.</p>
            <Link className="jr-button" to="/matters/new">Start a matter <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
          <ol className="jr-prep-steps">
            <li><strong>Write down what happened</strong><span>Capture the events in your own words.</span></li>
            <li><strong>Record dates and documents</strong><span>Note the dates shown on paperwork and list any records to gather.</span></li>
            <li><strong>Return to your notes when you need them</strong><span>Sign in to update or revisit the matter you saved.</span></li>
          </ol>
        </div>
      </section>

      <section className="jr-width jr-home-section" aria-labelledby="help-heading">
        <div className="jr-section-intro">
          <div><h2 id="help-heading">Go directly to official sources</h2><p>Find the organizations that publish attorney records, legal aid contacts and court forms.</p></div>
          <Link className="jr-text-link" to="/directory">View legal help <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <div className="jr-resource-grid">
          <Link className="jr-card jr-help-tile" to="/directory#attorneys"><ShieldCheck size={25} aria-hidden="true" /><h3>Check an attorney</h3><p>General Legal Council practising attorneys register</p><ArrowUpRight size={18} aria-hidden="true" /></Link>
          <Link className="jr-card jr-help-tile" to="/directory#legal-aid"><Building2 size={25} aria-hidden="true" /><h3>Contact legal aid</h3><p>Legal Aid Council and clinic contact details</p><ArrowUpRight size={18} aria-hidden="true" /></Link>
          <Link className="jr-card jr-help-tile" to="/directory#court-forms"><FileStack size={25} aria-hidden="true" /><h3>Find court forms</h3><p>Supreme Court forms and registry contacts</p><ArrowUpRight size={18} aria-hidden="true" /></Link>
        </div>
      </section>

      <section className="jr-width jr-home-section jr-faq">
        <h2>Using JamRights</h2>
        <div>
          <details><summary>Do I need an account?</summary><p>You can read guides and find official resources without signing in. Create an account to save and return to your matters.</p></details>
          <details><summary>Who can see my saved notes?</summary><p>Your notes are available through your JamRights account. JamRights does not send your notes to attorneys or agencies.</p></details>
          <details><summary>Where do I get advice on my own situation?</summary><p>Speak with a Jamaican attorney who can review your circumstances. <Link className="jr-text-link" to="/directory">Find attorney and legal aid resources.</Link></p></details>
        </div>
      </section>
    </>
  );
}
