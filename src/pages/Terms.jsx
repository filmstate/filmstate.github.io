import React from 'react';
import LegalPage from '@/components/LegalPage';
import { LegalHeading } from '@/components/LegalBlocks';

export default function Terms() {
  return (
    <LegalPage
      title="Terms and conditions"
      description="The terms that govern your use of FilmState: accounts, content, acceptable use and liability."
    >
      <p>
        Welcome to FilmState. By accessing or using our website, you agree to be bound by the following
        Terms and Conditions. Please read them carefully before using the service.
      </p>

      <LegalHeading>1. General</LegalHeading>
      <p>
        These Terms and Conditions govern your use of the FilmState website and its personalized media
        recommendations. FilmState reserves the right to update or modify these terms at any time
        without prior notice. Continued use of the site after changes are posted constitutes your
        acceptance of the revised terms.
      </p>

      <LegalHeading>2. Eligibility</LegalHeading>
      <p>
        You must be at least 13 years of age to create an account. By registering, you confirm that
        you meet this requirement.
      </p>

      <LegalHeading>3. Your Account</LegalHeading>
      <p>
        You are responsible for keeping your login credentials secure and for all activity under your
        account. Your likes, saves, and Vault are personal to you.
      </p>

      <LegalHeading>4. Content and Recommendations</LegalHeading>
      <p>
        Recommendations are generated from your interactions and are provided for discovery only. We
        do not guarantee the accuracy of titles, descriptions, or other media metadata.
      </p>

      <LegalHeading>5. Intellectual Property</LegalHeading>
      <p>
        All content on the FilmState website — including images, text, logos, graphics, and interface
        designs — is the intellectual property of FilmState and is protected by copyright and applicable
        intellectual property laws.
      </p>

      <LegalHeading>6. Limitation of Liability</LegalHeading>
      <p>
        To the fullest extent permitted by law, FilmState shall not be liable for any indirect, incidental,
        special, consequential, or punitive damages arising out of your use of our site.
      </p>

      <LegalHeading>7. Governing Law</LegalHeading>
      <p>
        These Terms and Conditions are governed by and construed in accordance with applicable law.
        Any disputes arising from these terms shall be subject to the exclusive jurisdiction of the
        relevant courts.
      </p>
    </LegalPage>
  );
}