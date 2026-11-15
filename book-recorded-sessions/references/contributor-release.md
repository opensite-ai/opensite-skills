# Contributor releases and employer clearance

Not legal advice. Have counsel review the release once before the first session; then use it
for every guest.

## Why it is needed

- The U.S. Copyright Office assumes the interviewer and the interviewee each own the copyright in
  their own questions and responses, unless the work is joint, rights were transferred in
  writing, or it was made for hire
  ([Compendium, ch. 700, §719](https://www.copyright.gov/comp3/chap700/ch700-literary-works.pdf)).
  A guest's recorded words are theirs until they license them.
- A work prepared by an employee within the scope of employment is a work made for hire, and the
  employer is its author unless a signed agreement says otherwise
  ([Circular 30](https://www.copyright.gov/circs/circ30.pdf)). Sessions recorded on company
  time, in a company studio, with company staff, about company work may belong to the company.
- Retailers require publishing rights for all content
  ([KDP](https://kdp.amazon.com/en_US/help/topic/G200672400)).

## Release checklist (one per guest)

- Parties, session ids or date range, and the material covered (recordings, transcripts, edits).
- Uses: the book in all formats and editions, audiobook, translations, companion site, video and
  podcast episodes, short-form clips, and marketing; worldwide; no time limit.
- Edits: may edit, condense, and correct for clarity without changing meaning; quote approval
  window for credited text (for example five business days; silence counts as approval).
- Credit: approved name and title, or no credit; right to use name, voice, and likeness.
- Confidentiality: no client-identifying or confidential information; the employer reviews
  before publication.
- Guest warrants the stories are theirs to tell and contain no third party's confidential data.
- Consideration stated (even nominal), no obligation to use the material, signature and date.
- Statement that the guest is a contributor, not a co-author, if that is the intent. Joint
  authorship requires intent to merge contributions into one work
  ([Compendium, ch. 500](https://www.copyright.gov/comp3/chap500/ch500-identifying-works.pdf)).

## Employer clearance (when the employer is involved)

A short written agreement from the company that (1) licenses or assigns to the author its rights
in the session recordings and its employees' contributions for the uses above, (2) names who
reviews confidential content and how fast, and (3) states who owns the show's channel, brand,
and recordings. Decide whose asset the show is before the first episode.

## Ledger

One `04-rights/RIGHTS_LEDGER.csv` row per release (`item_type: contributor_release`), with the
signed file under `04-rights/releases/` as `evidence_path`, and `status: cleared` only when the
signature and any employer clearance are on file. Put the row id in the contributor's
`rights_id` in `CONTRIBUTORS.csv`.
