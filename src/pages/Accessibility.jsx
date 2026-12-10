import React from 'react';
import LegalPage from '@/components/LegalPage';
import { LegalHeading, LegalList } from '@/components/LegalBlocks';

export default function Accessibility() {
  return (
    <LegalPage
      title="Accessibility statement"
      description="How FilmState is built for screen readers, keyboards and reduced motion, and how to report an accessibility problem."
    >
      <p>
        FilmState is committed to ensuring that our website is accessible to everyone, including people
        with disabilities. We are continually working to improve the user experience and apply
        relevant accessibility standards.
      </p>

      <LegalHeading>Our Commitment</LegalHeading>
      <p>
        We aim to conform to the Web Content Accessibility Guidelines (WCAG) 2.1, Level AA. These
        guidelines explain how to make web content more accessible to people with disabilities.
        Conformance with these guidelines helps make the web more user-friendly for all people.
      </p>

      <LegalHeading>Measures Taken</LegalHeading>
      <p>As part of our ongoing accessibility efforts, we have:</p>
      <LegalList
        items={[
          'Set the language of the site to ensure correct interpretation by assistive technologies',
          'Defined clear and consistent heading structures across all pages',
          'Ensured sufficient color contrast between text and backgrounds',
          'Designed all interactive elements to be keyboard accessible',
          'Avoided reliance on motion or animation as the sole means of conveying information',
          'Ensured form fields are labeled clearly and include error descriptions',
        ]}
      />

      <LegalHeading>Known Limitations</LegalHeading>
      <p>
        While we strive to ensure full accessibility, some third-party content embedded on our site
        (such as social media embeds) may not fully conform to WCAG 2.1
        Level AA. We are working with our vendors to address these where possible.
      </p>

      <LegalHeading>Continuous Improvement</LegalHeading>
      <p>
        FilmState is actively working to increase the accessibility and usability of our website. As we
        update and improve our site, we will continue to evaluate and address accessibility issues in
        accordance with best practices and evolving standards.
      </p>
    </LegalPage>
  );
}