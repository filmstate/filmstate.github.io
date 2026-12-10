import React from 'react';
import { Link } from 'react-router-dom';
import LegalPage from '@/components/LegalPage';
import ContactForm from '@/components/ContactForm';
import { LegalHeading } from '@/components/LegalBlocks';
import { usePageMeta } from '@/lib/pageMeta';

export default function Contact() {
  usePageMeta({
    title: 'Contact FilmState — Corrections, DMCA & Support',
    description:
      'Get in touch with FilmState about a content correction, a takedown request, a bug, or your account and data.',
    path: '/contact',
  });

  return (
    <LegalPage title="Contact">
      <p>
        One form for everything: corrections to a film's details, a takedown request, something broken on
        the site, or a question about your account. Tell us which it is and it reaches the right place.
      </p>

      <div className="pt-4">
        <ContactForm />
      </div>

      <LegalHeading>Before you write</LegalHeading>
      <p>
        Most questions are already answered on the <Link to="/faq" className="text-zinc-200 underline underline-offset-4">FAQ page</Link>.
        Rights holders should read the <Link to="/dmca" className="text-zinc-200 underline underline-offset-4">DMCA page</Link> first &mdash;
        a notice needs specific details to be acted on.
      </p>
      <p>
        We reply to the address you give us, usually within two working days. We do not use your address for
        anything else; the <Link to="/privacy" className="text-zinc-200 underline underline-offset-4">privacy policy</Link> explains how
        messages are stored.
      </p>
    </LegalPage>
  );
}