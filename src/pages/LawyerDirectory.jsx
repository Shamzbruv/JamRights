import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Building2, Handshake, Scale } from 'lucide-react';
import { useAuth } from '../context/AuthProvider';

const resources = [
  {
    id: 'attorneys',
    title: 'General Legal Council',
    purpose: 'Check an attorney’s practising status',
    description: 'Search the Council’s current practising attorneys register by name or attorney number.',
    href: 'https://www.generallegalcouncil.org/attorneys/practising-attorneys/',
    action: 'Open the attorney register',
    icon: Scale,
  },
  {
    id: 'legal-aid',
    title: 'Legal Aid Council',
    purpose: 'Ask about legal aid',
    description: 'Find contact details for the Council and legal aid clinics in Kingston and Montego Bay. Ask which services you may qualify for.',
    href: 'https://legalaidcouncil.moj.gov.jm/contact-us',
    action: 'View legal aid contacts',
    icon: Handshake,
  },
  {
    id: 'court-forms',
    title: 'Supreme Court of Jamaica',
    purpose: 'Find court forms and registry information',
    description: 'Use the court’s website to locate published forms or confirm the appropriate registry for a court notice.',
    href: 'https://supremecourt.gov.jm/supreme-court-forms',
    action: 'View court forms',
    secondary: { href: 'https://www.supremecourt.gov.jm/contact-us', label: 'Court registry contacts' },
    icon: Building2,
  },
];

export default function LawyerDirectory() {
  const { user } = useAuth();
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [hash]);
  return (
    <div className="jr-width jr-workspace">
      <Link className="jr-back" to={user ? "/workspace" : "/"}>{user ? '← My workspace' : '← JamRights'}</Link>
      <header className="jr-page-header">
        <h1>Find legal help in Jamaica</h1>
        <p>Go directly to the institutions that publish attorney records, legal aid contacts and court forms.</p>
      </header>
      <div className="jr-resource-grid">
        {resources.map(({ id, title, purpose, description, href, action, secondary, icon }) => {
          const Icon = icon;
          return (
            <article className="jr-card jr-resource-card" key={id} id={id}>
              <Icon size={25} aria-hidden="true" />
              <p className="jr-kicker">{title}</p>
              <h2>{purpose}</h2>
              <p>{description}</p>
              <a className="jr-text-link" href={href}>{action} <ArrowUpRight size={16} aria-hidden="true" /></a>
              {secondary && <a className="jr-text-link" href={secondary.href}>{secondary.label} <ArrowUpRight size={16} aria-hidden="true" /></a>}
            </article>
          );
        })}
      </div>
      <div className="jr-card jr-emergency">
        <h2>Emergency numbers in Jamaica</h2>
        <p>If you need immediate assistance, call <a className="jr-text-link" href="tel:119">119 for police</a> or <a className="jr-text-link" href="tel:110">110 for fire or ambulance</a>.</p>
        <div className="jr-actions">
          <a className="jr-text-link" href="https://jcf.gov.jm/contact/">Jamaica Constabulary Force <ArrowUpRight size={16} aria-hidden="true" /></a>
          <a className="jr-text-link" href="https://ncdip.moh.gov.jm/injuries-contribute-to-non-communicable-disease/accidental/">Ministry of Health &amp; Wellness <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
      </div>
    </div>
  );
}
