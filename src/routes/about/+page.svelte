<script lang="ts">
  import Head from '$lib/components/Head.svelte';
  import Shell from '$lib/components/ui/Shell.svelte';

  /*
    Three rounded-lg Tailwind sections become one prose column at a reading
    measure. There is nothing here to browse or filter — it is a page you read
    top to bottom — so it has no shelf, no spine, and no cards.
  */
</script>

<Head title="about | anuvrtti" description="What anuvrtti is, and the texts, dictionaries and programs it is built from." />

<Shell measure>
  <header class="head">
    <h1>about</h1>
    <p>What this is, and what it is built out of.</p>
  </header>

  <section class="entry">
    <h2>अनुवृत्ति · anuvrtti</h2>
    <span class="label">what the site is</span>
    <p>
      A graded Sanskrit reader indexed to the Aṣṭādhyāyī. Readings are ordered by difficulty,
      classical and Vedic; every word carries its grammatical analysis and the sūtras that derive
      it. The site has five parts: <a href="/reader">read</a> has the readings in order,
      <a href="/workbook">workbook</a> has the Bālabodhinī lesson by lesson,
      <a href="/usage">usage</a> lists the forms found in the readings,
      <a href="/ref">sūtra</a> has the whole of the Aṣṭādhyāyī, and
      <a href="/grammar">grammar</a> has a grammar rewritten from Kāle's.
    </p>
    <p class="note">
      The last two answer different questions. Pāṇini states the rules by which the forms are made.
      Kāle describes the forms and their use, in an order that suits a learner.
    </p>
  </section>

  <section class="entry">
    <h2>బాలబోధిని · Bālabodhini</h2>
    <span class="label">primary source for the reading track</span>
    <p>
      A digitisation of the first two parts of the Telugu-medium Sanskrit primer
      <em>బాలబోధిని</em> (<em>Bālabodhini</em>) by Kāśī Kṛṣṇācārya: lessons 1–38 are Part One,
      39–78 Part Two.
    </p>

    <dl>
      <dt>author</dt>
      <dd>కాశీ కృష్ణాచార్య · Kāśī Kṛṣṇācārya</dd>

      <dt>published</dt>
      <dd>1956 (Part Two)</dd>

      <dt>language</dt>
      <dd>Telugu, with Sanskrit in Telugu script</dd>

      <dt>pages</dt>
      <dd>124 (Part Two)</dd>

      <dt>copyright</dt>
      <dd>out of copyright — public domain</dd>

      <dt>digitised by</dt>
      <dd>Digital Library of India · IIIT Hyderabad</dd>

      <dt>source</dt>
      <dd>
        Part Two:
        <a
          href="https://archive.org/details/in.ernet.dli.2015.371072"
          target="_blank"
          rel="noopener noreferrer"
        >
          archive.org/details/in.ernet.dli.2015.371072
        </a>
        (catalogued there as Part One)
      </dd>
    </dl>

    <p class="note">
      The structured lesson data on this site — vocabulary, reading sentences, exercises and
      paradigms — was extracted from the digitised scan. English translations and glosses were
      added editorially, to support learners without Telugu.
    </p>
  </section>

  <section class="entry">
    <h2>अष्टाध्यायी · Aṣṭādhyāyī</h2>
    <span class="label">grammar reference and commentary</span>
    <p>
      The sūtra text and commentary are drawn from Śrīśa Chandra Vasu's 1891 translation of
      Pāṇini's Aṣṭādhyāyī, via
      <a href="https://ashtadhyayi.com" target="_blank" rel="noopener noreferrer">ashtadhyayi.com</a>.
      The layered commentary is an original editorial work.
    </p>
  </section>

  <section class="entry">
    <h2>व्याकरण · A Higher Sanskrit Grammar</h2>
    <span class="label">the grammar door</span>
    <p>
      Moreśvara Rāmacandra Kāle's <em>A Higher Sanskrit Grammar</em>, 1894 — 988 sections across
      26 chapters, from the alphabet through sandhi, declension, compounds, the feminine bases and
      the verb. Each section is a page here, cross-referenced to the sūtras it discusses: 656 of
      Kāle's citations resolve to an Aṣṭādhyāyī rule, and every sūtra page links back to the
      sections that treat it.
    </p>

    <dl>
      <dt>author</dt>
      <dd>मोरेश्वर रामचन्द्र काले · M. R. Kāle</dd>

      <dt>published</dt>
      <dd>1894</dd>

      <dt>copyright</dt>
      <dd>out of copyright — public domain</dd>

      <dt>page scans</dt>
      <dd>
        <a href="https://dukrnkarane.udapaana.in" target="_blank" rel="noopener noreferrer">
          dukrnkarane.udapaana.in
        </a>
      </dd>
    </dl>
  </section>

  <section class="entry">
    <h2>the tools underneath</h2>
    <span class="label">open-source software this depends on</span>
    <dl>
      <dt>vidyut-prakriya</dt>
      <dd>
        derives forms from a root, step by step, with the sūtra applied at each step;
        <a href="/conjugate">conjugate</a> and <a href="/ref/prakriya">derivation</a> use it, and
        the paradigms in <a href="/usage">usage</a> are checked against it
      </dd>

      <dt>vidyut-cheda, vidyut-kosha</dt>
      <dd>
        split a whole text into words and list every analysis of each; this is the first draft of the
        <a href="/texts">texts</a>, which an editor then checks (MIT licence)
      </dd>

      <dt>shlesha</dt>
      <dd>changes Sanskrit from one script to another, for every script the site offers</dd>

      <dt>SvelteKit</dt>
      <dd>the application, deployed on Cloudflare Pages</dd>
    </dl>
  </section>

  <section class="entry" id="credits">
    <h2>texts and dictionary</h2>
    <span class="label">credits and licences</span>
    <dl>
      <dt>Monier-Williams</dt>
      <dd>
        the meanings shown for words in the reader's whole texts are the first senses of
        Monier-Williams, <i>A Sanskrit-English Dictionary</i> (1899), as digitised by the
        <a href="https://www.sanskrit-lexicon.uni-koeln.de/" target="_blank" rel="noopener noreferrer"
          >Cologne Digital Sanskrit Dictionaries</a
        > (csl-orig), under
        <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer"
          >CC BY-SA 4.0</a
        >. They are abridged and lightly cleaned; that adaptation, and the glosses written for
        these texts, are shared under the same licence. Each word links to its full entry.
      </dd>

      <dt>Hume's Upaniṣads</dt>
      <dd>
        the translation shown under each verse of the Kaṭha Upaniṣad is R. E. Hume's, from
        <i>The Thirteen Principal Upanishads</i> (Oxford University Press, 1921), read from the
        <a href="https://archive.org/details/thirteenprincipa00hume" target="_blank" rel="noopener noreferrer"
          >scan on archive.org</a
        > and checked against its page images; public domain. His bracketed speakers ("[Death:]")
        are kept; his footnotes are not shown. Each of these translations is modernised here, in plain
        present-day English that keeps the translator's sense; his own wording can be opened under
        each verse.
      </dd>

      <dt>Wortham's Bhartṛhari</dt>
      <dd>
        the translation under each verse of the Nītiśataka is adapted from B. Hale Wortham,
        <i>The Śatakas of Bhartrihari</i> (Trübner, 1886), read from the
        <a href="https://archive.org/details/satakasofbhartri00bharuoft" target="_blank" rel="noopener noreferrer"
          >scan on archive.org</a
        >; public domain. Wortham translated Telang's Bombay edition, which differs from ours in a
        few verses; our 39 has no counterpart in his book.
      </dd>

      <dt>Tawney's Kathāsaritsāgara</dt>
      <dd>
        the translation under each śloka of the Vetāla tales is adapted from C. H. Tawney,
        <i>The Kathá Sarit Ságara</i>, vol. 2 (Calcutta, 1884), chapter LXXV, read from the
        <a href="https://archive.org/details/kathsaritsga02somauoft" target="_blank" rel="noopener noreferrer"
          >scan on archive.org</a
        >; public domain. Tawney writes prose without verse numbers; his sentences are set under the
        ślokas they translate.
      </dd>

      <dt>Śrīdhara's Bhāgavata</dt>
      <dd>
        the translation under the Bhāgavata's verses, whole and condensed, is the site's own: made from the
        Sanskrit, kept close to it, with words it supplies in brackets. It was read with Śrīdhara Svāmin's commentary,
        the <i>Bhāvārthadīpikā</i>, in the Nirnaya Sagar edition (Bombay, 1940), from
        <a href="https://archive.org/details/shrimad-bhagavata-maha-purana-bhavartha-dipika-by-shridhar-swami-by-vyasa-edited"
          target="_blank" rel="noopener noreferrer">its scan on archive.org</a
        >; a note marked Ś. under a verse gives his reading.
      </dd>

      <dt>The Rāmāyaṇa's two commentaries</dt>
      <dd>
        the translation under the Rāmāyaṇa's verses, whole and condensed, is the site's own: made from the
        Sanskrit, kept close to it, with words it supplies in brackets. It was read with Rāma's commentary, the <i>Tilaka</i> (Nirnaya Sagar,
        Bombay, 1888), and with Govindarāja's, the <i>Bhūṣaṇa</i>, edited by T. R. Krishnacharya and T. R.
        Vyasacharya (Nirnaya Sagar, Bombay, 1911–13), from the scans on archive.org (<a
          href="https://archive.org/details/ramayanaofvalmik01valm"
          target="_blank" rel="noopener noreferrer">Tilaka</a
        >,
        <a href="https://archive.org/details/Valmiki.Ramayana.with.the.Commentary.by.Sri.Govindaraja.Sanskrit"
          target="_blank" rel="noopener noreferrer">Govindarāja</a
        >). A note marked T. under a verse gives the first's reading, and one marked G. the second's. The last book, the Uttarakāṇḍa, was read with the <i>Tilaka</i> alone.
      </dd>

      <dt>Nīlakaṇṭha's Mahābhārata</dt>
      <dd>
        the translation under the verses of the Ādi, Sabhā, Vana, Virāṭa, Udyoga, Bhīṣma, Droṇa, Karṇa, Śalya, Sauptika and Strī parvans is the site's own: made from the Sanskrit,
        kept close to it, with words it supplies in brackets. It was read with Nīlakaṇṭha's commentary,
        the <i>Bhāratabhāvadīpa</i>, edited by Ramchandrashastri Kinjawadekar (Chitrashala Press, Poona,
        1929), from <a href="https://archive.org/details/wg482" target="_blank" rel="noopener noreferrer"
          >its scan on archive.org</a
        >; a note marked N. under a verse gives his reading. The words of the other parvans were read
        with it too.
      </dd>

      <dt>Ryder's Pañcatantra</dt>
      <dd>
        the translation under the Pañcatantra is adapted from Arthur W. Ryder,
        <i>The Panchatantra</i> (University of Chicago Press, 1925), read from the
        <a href="https://archive.org/details/panchatantra035159mbp" target="_blank" rel="noopener noreferrer"
          >scan on archive.org</a
        >; public domain. Ryder translated a different recension, Pūrṇabhadra's: a passage of
        ours has his English only where he tells the same thing, and a verse only where his stanza
        is the same verse. Elsewhere there is none. Six pages the scan lacks are read from
        a second copy of the same edition.
      </dd>

      <dt>Ganguli's Mahābhārata</dt>
      <dd>
        the translation under the condensed Mahābhārata's verses is adapted from Kisari Mohan Ganguli,
        <i>The Mahabharata of Krishna-Dwaipayana Vyasa</i> (Calcutta, 1883–96), from the proofread
        <a href="https://www.gutenberg.org/ebooks/15474" target="_blank" rel="noopener noreferrer"
          >Project Gutenberg text</a
        >; public domain. Ganguli translated the Calcutta edition, and our text is the Southern;
        the few verses he has no sentence for are left without one.
      </dd>

      <dt>GRETIL, through Ambuda</dt>
      <dd>
        the texts themselves (the Kaṭha Upaniṣad, the Pañcatantra in Jha's edition, the Vetāla
        tales, Bhartṛhari's Nītiśataka) were entered for the
        <a href="https://gretil.sub.uni-goettingen.de/" target="_blank" rel="noopener noreferrer"
          >Göttingen Register of Electronic Texts in Indian Languages</a
        >, CC BY-NC-SA 4.0 per their headers, and are read from
        <a href="https://github.com/ambuda-org/gretil" target="_blank" rel="noopener noreferrer"
          >Ambuda's corrected edition</a
        > of that corpus. A copy of every source is kept in this project's repository.
      </dd>

      <dt>SARIT</dt>
      <dd>
        the Mahābhārata in the Kumbhakonam edition (the Southern recension), from the
        <a href="https://github.com/sarit/SARIT-corpus" target="_blank" rel="noopener noreferrer"
          >SARIT corpus</a
        >, CC BY-SA 3.0
      </dd>
    </dl>
  </section>

  <section class="entry">
    <h2>the source</h2>
    <span class="label">corrections welcome</span>
    <p>
      An open-source project. The readings, the commentary and the glossary are hand-authored and
      certainly contain errors; the code and the corpus are both on
      <a href="https://github.com/udapaana/anuvrtti" target="_blank" rel="noopener noreferrer"
        >GitHub</a
      >, and any page can be corrected from the site itself with a GitHub account.
    </p>
  </section>
</Shell>

<style>
  .head {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .head h1 {
    margin: 0;
    font-size: 30px;
    font-weight: 600;
  }
  .head p {
    margin: 0;
    font-size: 16px;
    color: var(--muted);
    font-style: italic;
  }

  .entry {
    display: flex;
    flex-direction: column;
    gap: 10px;
    border-top: 1px solid var(--rule);
    padding-top: 20px;
  }
  .entry h2 {
    margin: 0;
    font-size: 19px;
    font-weight: 600;
  }
  .entry p {
    margin: 0;
    font-size: 16px;
    line-height: 1.65;
    color: var(--ink-2);
  }
  .entry a {
    color: var(--accent-ref);
    overflow-wrap: anywhere;
  }

  dl {
    display: grid;
    grid-template-columns: fit-content(38%) minmax(0, 1fr);
    gap: 6px 20px;
    margin: 4px 0;
    font-size: 15px;
  }
  dt {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--faint);
    padding-top: 3px;
  }
  dd {
    margin: 0;
    color: var(--ink-2);
  }

  .note {
    border-top: 1px solid var(--rule);
    padding-top: 12px;
    font-size: 14px !important;
    color: var(--muted) !important;
  }
</style>
