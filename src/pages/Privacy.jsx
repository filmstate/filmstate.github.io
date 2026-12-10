import React from 'react';
import LegalPage from '@/components/LegalPage';
import { LegalHeading, LegalList } from '@/components/LegalBlocks';

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy policy"
      description="How FilmState collects, uses and protects your information, and the choices you have over your data."
    >
      <p>
        FilmState ("we", "us", or "our") operates the FilmState personalized media website. This Privacy Policy
        explains how we collect, use, disclose, and safeguard your information when you use our
        website. By using our site, you agree to the terms described here.
      </p>

      <LegalHeading>Information We Collect</LegalHeading>
      <p>We collect information you provide directly to us, including:</p>
      <LegalList
        items={[
          'Name and email address',
          'Account credentials if you create an account',
          'Your likes, saves, and other interactions with content',
          'Communications you send us, including support requests',
        ]}
      />
      <p>
        We also collect certain information automatically when you visit our site, such as your IP
        address, browser type, referring URLs, pages viewed, and device identifiers, through cookies
        and similar tracking technologies.
      </p>

      <LegalHeading>How We Use Your Information</LegalHeading>
      <LegalList
        items={[
          'To personalize your recommendations based on your taste',
          'To communicate with you about your account',
          'To send marketing communications, if you have opted in',
          'To improve our website, products, and services',
          'To prevent abuse and protect against criminal activity',
          'To comply with legal obligations',
        ]}
      />

      <LegalHeading>Sharing Your Information</LegalHeading>
      <p>
        We do not sell your personal data. We may share your information with trusted third parties
        solely to operate our business, including hosting, email service providers, and
        analytics providers. All third parties are contractually obligated to
        keep your information confidential.
      </p>

      <LegalHeading>Cookies</LegalHeading>
      <p>
        We use cookies to maintain your session, remember your preferences, and understand how visitors use
        our site. You can disable cookies in your browser settings, but some features of the site may
        not function correctly as a result.
      </p>

      <LegalHeading>Data Retention</LegalHeading>
      <p>
        We retain your personal data for as long as necessary to fulfill the purposes for which it was
        collected. You can delete your saved items at any time from your Vault.
      </p>

      <LegalHeading>Your Rights</LegalHeading>
      <p>
        Depending on your location, you may have the right to access, correct, delete, or restrict the
        processing of your personal data. To exercise any of these rights, contact us at
        hello@filmstate.app.
      </p>

      <LegalHeading>Security</LegalHeading>
      <p>
        We implement appropriate technical and organizational measures to protect your personal
        information against unauthorized access, alteration, disclosure, or destruction.
      </p>
    </LegalPage>
  );
}