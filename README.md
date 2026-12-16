# आगमडम्बरः · Āgamaḍambara

A reading website for Bhaṭṭa Jayanta's *Āgamaḍambara*: one page per chapter (prologue and four acts), with the
Sanskrit versions (chāyā) beside the Prakrit speeches in italics.

Features: English translation under each passage (toggle), chapter sidebar and previous/next links (← → keys also work), show/hide chāyā, text size, dark mode,
permalinks to numbered verses (`act-1.html#v5`), mobile layout, print stylesheet. No framework and no build
step is needed to host it.

## Publish on GitHub Pages
1. Create a repository on GitHub and push these files to the `main` branch, with `index.html` at the top level.
2. In the repository go to **Settings → Pages → Build and deployment**, choose **Deploy from a branch**,
   branch `main`, folder `/ (root)`, and save.
3. After a minute the site is at `https://<your-username>.github.io/<repository-name>/`.

## Editing the text
The text is in `data/agamadambara.json` (chapters → blocks of type `prose`, `dir` for speaker labels and stage
directions, or `verse`). A passage may have a `tr` list holding its English. A Sanskrit version is any part of a line inside `( )`; it is shown in italics.
After editing, regenerate the pages (needs Python 3 only):

    python3 build.py

and commit the updated `.html` files.

## English translation
Each passage carries its English in a `tr` field inside `data/agamadambara.json` (`en`: paragraphs, `notes`:
translator's notes). The **English** button hides or shows all of it; the choice is remembered. The original
passage-wise translation file is kept as `data/translation-source.md` for reference.
To correct a translation, edit the `tr` entry of that block and run `python3 build.py`.

## Files
- `index.html`, `prologue.html`, `act-1.html` … `act-4.html`: generated pages
- `assets/`: stylesheet, script, self-hosted fonts (Tiro Devanagari Sanskrit, Noto Serif Devanagari, Eczar,
  Cormorant Garamond; SIL Open Font License)
- `build.py`, `data/agamadambara.json`: generator and source text

The transcription was read from a scan and checked against a second independent reading. A few doubtful
readings remain; compare with the printed edition before citing.
