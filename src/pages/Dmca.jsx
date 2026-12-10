import React from 'react';
import LegalPage from '@/components/LegalPage';
import { LegalHeading, LegalList } from '@/components/LegalBlocks';
import { usePageMeta } from '@/lib/pageMeta';

export default function Dmca() {
  usePageMeta({
    title: 'DMCA & takedown requests — FilmState',
    description:
      'How to send FilmState a DMCA takedown notice or counter-notice, what a complete notice must contain, and how repeat infringement is handled.',
    path: '/dmca',
  });

  return (
    <LegalPage title="DMCA & takedowns">
      <p>
        FilmState respects intellectual property rights and expects the same from anyone using the site. We
        answer complete takedown notices quickly. This page explains what we need from you and what we do
        when a notice arrives.
      </p>

      <LegalHeading>What FilmState does and does not host</LegalHeading>
      <p>
        FilmState does not host, upload, stream or store any film, video file or copyrighted artwork. Every
        poster, still, synopsis, cast credit and trailer is supplied and served by TMDB, our third-party
        film database. Trailers play from their original source. FilmState is not endorsed or certified by
        TMDB.
      </p>
      <p>
        Because of this, takedown requests for artwork, metadata or trailers are normally best directed to
        TMDB, which controls that catalogue. If a request concerns something we control &mdash; a title we
        wrote, a page we published, a user submission we stored &mdash; send it to us and we will act on it.
      </p>

      <LegalHeading>How to submit a takedown notice</LegalHeading>
      <p>To be effective, a notice must be in writing and include all of the following:</p>
      <LegalList
        items={[
          'A physical or electronic signature of the copyright owner or a person authorised to act on their behalf.',
          'Identification of the copyrighted work claimed to be infringed, or a representative list if several works are covered by one notice.',
          'The exact URL of each page on FilmState where the material is said to appear, so we can find it.',
          'Your full name, mailing address, telephone number and email address.',
          'A statement that you have a good-faith belief that the use of the material is not authorised by the copyright owner, its agent or the law.',
          'A statement, made under penalty of perjury, that the information in the notice is accurate and that you are the copyright owner or are authorised to act on the owner\u2019s behalf.',
        ]}
      />
      <p>
        Send notices through the contact page with the subject &ldquo;DMCA / takedown&rdquo;. Incomplete
        notices may be returned for the missing information, which delays removal.
      </p>

      <LegalHeading>What happens next</LegalHeading>
      <LegalList
        items={[
          'We review the notice and, where it is complete and valid, remove or disable access to the identified material.',
          'We notify the person who supplied the material, where there is one, and give them a copy of the notice.',
          'We record the notice and the action taken.',
        ]}
      />

      <LegalHeading>Counter-notice</LegalHeading>
      <p>
        If your material was removed and you believe the removal was a mistake or misidentification, you may
        send a counter-notice through the contact page. It must identify the removed material and its former
        location, state under penalty of perjury that you have a good-faith belief the material was removed
        by mistake or misidentification, and include your name, address, telephone number and email, plus
        consent to the jurisdiction of the appropriate court. If we receive a valid counter-notice we may
        restore the material unless the original complainant notifies us of legal action.
      </p>

      <LegalHeading>Repeat infringement</LegalHeading>
      <p>
        FilmState removes material and closes the accounts of users who repeatedly infringe the rights of
        others. Accounts closed for this reason are not reopened.
      </p>

      <LegalHeading>Misrepresentation</LegalHeading>
      <p>
        Please remember that the law provides penalties for knowingly making a material misrepresentation in
        a takedown notice or counter-notice. If you are unsure whether the material infringes, seek legal
        advice before submitting.
      </p>
    </LegalPage>
  );
}