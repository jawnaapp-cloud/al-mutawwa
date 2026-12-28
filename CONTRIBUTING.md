# Contributing

Thank you for looking. Bug reports, wrong Arabic, wrong prayer times and small fixes are all useful.

## How this repository works

The app is developed in a private repository. A script exports it here after a release, removes the comments and the parts that cannot be published, and checks the result. So:

- History here is one commit per export, not our daily work.
- A pull request cannot be merged with the button. If we take it, we copy the change into the private repository by hand, and it comes back with a later export. We will credit you in the commit message unless you ask us not to.
- We do not promise answer times.

## Before you open a pull request

- Run `npm start`, open the page and try your change on a narrow and a wide window, in English and in Arabic.
- The web app has no build step and no dependencies. Please keep it that way.
- Every visible text needs an English and an Arabic version.
- Do not add Quran text, translations, tafsir, hadith, recitations, pictures, sounds or fonts unless their licence allows this use. Give the source, version and licence.
- Never edit the files in `web/quran/text/`. They are Tanzil's own files and may only be copied as they are. Report a text problem to https://tanzil.net and to us.
- Do not put real personal data in issues, tests or screenshots.

By sending a change you agree that it is published under the MIT licence of this repository.
