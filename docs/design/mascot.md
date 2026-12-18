# The character: the record of the tests (UL-31, UL-33)

**The design is in `spec.md`, sections 6.9 and 7.1. This file is not a spec.** It is the
evidence that went to the owner for three decisions: her colours (Q32), the eyes of her
phone size (Q36), and where the quote stands (Q35). It also keeps what was tried and not
chosen.

The owner asked for a picture to be worked into the site's design as block art, "instantly
recognizable", the character alone. The picture is the owner's and is not in this repo: it
is another artist's signed drawing of a character that belongs to someone else. What is in
the repo is what was made from it.

## 1. What a test is here, and what it is not

Each viewer was a fresh subagent given one screenshot and nothing else: no source, no name,
no description. Each answered the same numbered questions for its round. 37 viewers in seven
rounds.

- **The viewers are instances of one AI model.** They are not people and not independent of
  one another.
- **Each was started in this repo, and saw something of it.** In rounds 1 to 3 the context
  held file names such as `mascot-l-hair.txt` and `mascot-l-yellow.txt`. From round 4 the
  files were committed first and the screenshots had neutral names; the context then held
  commit subjects that speak of "the character", "her" and "the quote", in rounds 5 and 6
  of "smaller eyes in the phone-size form", and in round 7 of the quote "either side of
  her". Most viewers said so themselves. None was ever shown her name or the picture.
- **Viewers 33 and 34 saw the whole page**, whose footer names her. They said they were
  "fairly sure" from the drawing alone; they do not count as a recognition test.
- A person who does not know the series cannot name her whatever the art does.
- **The owner's own eyes on the screenshots are the real test.**

## 2. Her colours (UL-31, rounds 1 to 3)

The picture is pink. D3 gave the site near-black, off-white, two greys and one accent,
coral. Four colourings of the same art were drawn. The owner chose her own colours (Q32).

| Colouring | What it is | Against D3 |
|---|---|---|
| **her own (recommended)** | hair `#f48494`, its shadow and the neck `#dd8792`, tracksuit `#f5b5b9`, mouth `#e5b09f`, shaded face `#c1aea4`, cubes `#a3d9e0` and `#eed36c`, lines `#3ebbee`; the lower face, eyes, highlight and stripe in the site's off-white | eight colours the palette does not have, used in her and nowhere else. The accent is not used in her, so the cursor stays the home page's one accent (3.3) |
| site | the hair is the site's coral, the tracksuit two tones of it; the cubes and the lines keep their colours | five new colours, and coral over a large area |
| d3 | the palette as it stands: coral hair, greys for the rest, the lines as slits | no new colour; coral over a large area, against "sparingly" |
| grey | the same without the accent | inside D3 entirely |

The three that were not chosen are in the screenshots of commit `a701e0f`
(`docs/design/screenshots/mascot/mascot.home.*.{site,d3,grey}.png`).

| # | Shown | Colouring | Named her? | How sure, in their words |
|---|---|---|---|---|
| 1 | page, 1920px | d3 | only when pressed | "I do not recognise it with any confidence ... only a guess" |
| 2 | figure, large | d3 | yes | "fairly sure, not certain. I would have said certain if her hair cubes were readable or the jacket were pink" |
| 3 | page, 360px | d3 | only when pressed | "a guess, close to no idea" |
| 4 | figure, small | d3 | only when pressed | "a guess, close to no idea" |
| 5 | page, 1440px | d3 | only when pressed | "a guess, not more" |
| 6 | figure, large | grey | only when pressed | "I do not recognise it ... a guess at best, close to no idea" |
| 7 | figure, small | grey | no | "I do not recognise it. Confidence: no idea" |
| 8 | page, 360px | d3 | only when pressed | "a guess, not a recognition" |
| 9 | page, 1920px | her own | yes | "fairly sure ... essentially at first glance" |
| 10 | figure, large | her own | yes | "fairly sure ... at first glance" |
| 11 | page, 360px | her own | yes | "fairly sure ... almost at once, but the face did not confirm it" |
| 12 | figure, small | her own | yes | "fairly sure ... almost at once" |
| 13 | page, 1440px | her own | yes | "fairly sure ... not at first glance ... a beat later" |
| 14 | page, 1920px | site | yes | "fairly sure ... close to first glance"; the coral "slightly weakens the likeness" |
| 15 | page, 360px | site | yes | "fairly sure ... I did not know at first glance"; the coral "lowered my confidence a little" |
| 16 | page, 1440px | site | yes | "fairly sure ... not at first glance"; the coral "lowered my confidence a little" |
| 17 | page, 1920px, cubes redrawn | her own | yes | "fairly sure ... I knew at first glance" |
| 18 | page, 1440px, cubes redrawn | her own | yes | "fairly sure ... I had to work it out, though quickly" |
| 19 | page, 360px, cubes redrawn | her own | yes | "fairly sure ... the name came on the first look" |
| 20 | figure, small, cubes redrawn | her own | yes | "fairly sure ... almost at first glance" |

- **In the palette as it stands she is not recognised.** Of the six who saw her with coral
  hair and greys, five named her only when pressed and called it a guess; one was fairly
  sure. Of the two who saw her in greys, one called the name "a guess at best" and one did
  not name her. What they said was missing: the blue and yellow hair cubes, the pink
  tracksuit, and pink that is pink.
- **In her own colours every viewer named her**, nine of nine, each "fairly sure". After the
  cubes were redrawn three of four knew her at first glance and the fourth "quickly", and
  three of the four called the cubes the deciding feature.
- **The site's coral in place of her pink costs speed.** All three viewers named her, one at
  first glance, and all three said the colour worked against it.
- **Nobody said "certain".** Nothing on the page names her, and the viewers said so.
- **What the test is not.** The viewers are instances of one AI model, not people, and not
  independent of one another. Each was started in this repo, so its context held file names
  such as `mascot-l-hair.txt` and `mascot-l-yellow.txt`, though never the character's name or
  the picture; two viewers pointed that out themselves. A person who does not know the
  series cannot name her whatever the art does: they see a pink-haired girl with a mortified
  face. **The owner's own eyes on the screenshots are the real test.**
- **What the viewers found unclear, and what was done.** The hair cubes (redrawn; now the
  deciding feature). The needle tips of the fringe (trimmed). The mouth (given its own
  colour). Left as the picture has them: the eyes at different heights, the pale band of
  the lower face, which several read as a mask, and the highlight that runs along the top of
  the hair only.

## 3. The eyes of her phone size (UL-33, rounds 4 and 5)

The owner, of the 360px screenshot: "Due to the white sclera of the eyes the image looks
horrifying. The rest are good" (Q31). At 30 columns each eye was a white block four
sub-cells by two inside a rim: twice the height the picture gives it, in a face 300px wide.

Round 4 showed three drawings of the eyes, each to one viewer of the phone's first screen
and one of the figure alone. Round 5 showed the final art the same way to four more. New
question in these rounds: "How does the face come across? Pick the closest of: cute, funny,
sad, neutral, odd, unsettling, frightening."

| # | Shown | Eyes | Named her? | How the face comes across, in their words |
|---|---|---|---|---|
| 21 | page, 360px | as first drawn: white, four sub-cells by two | yes, "fairly sure", at first glance | "Funny, bordering on odd ... the pupil-less eyes are a little eerie if you don't know the reference" |
| 24 | figure | the same | yes, "fairly sure, close to certain" | "Funny, leaning odd ... the pupil-less eyes and grey skin would read as odd rather than cute" |
| 22 | page, 360px | white, three by one, a lid over it, open below | yes, "fairly sure", "almost at first glance" | "Funny, bordering on odd ... the pupil-less eyes and white band look mask-like" |
| 25 | figure | the same | yes, "fairly sure", at first glance | "Funny"; a viewer who does not know the convention "could find the pupil-less eyes and large white mouth odd or slightly unsettling" |
| 23 | page, 360px | white, three by one, the rim all round | yes, "fairly sure, close to certain", at first glance | "Funny, leaning cute ... pin-prick eyes"; saw "black pupils sitting low" |
| 26 | figure | the same | yes, "fairly sure", at first glance | "Funny ... an exaggerated gag face"; saw "a black pupil dropped to the bottom, looking down" |
| 27 | page, 360px | final: the rim all round | yes, "fairly sure"; "not at first glance ... a second or two later" | "Odd. The mouthless white band reads like a mask or bandage and the eyes are lopsided ... Once recognised it turns funny." |
| 28 | page, 360px | final | yes, "fairly sure" | "Odd ... the grey patch and white band read as a mask or bandage instead of a face"; saw "black pupils under heavy black brows" |
| 29 | figure | final | yes, "fairly sure", at first glance | "Funny, leaning odd ... the eyes are small enough that the white band dominates" |
| 30 | figure | final | yes, "fairly sure, close to certain", "almost at first glance" | "Funny ... It leans slightly odd because the face is grey and the eyes are blank" |

- **What read as eerie was a blank white eye with no pupil.** Both viewers of the first
  eyes and both of the open-below eyes said "pupil-less". With the rim all round, three of
  six viewers read the lower rim as a pupil, and none called the eyes eerie; one still called
  them "blank".
- **The eyes chosen are the picture's own, in proportion**: the white three sub-cells by
  one, the rim round it, as in the two larger sizes. Nothing was invented for them.
- **No viewer of any version chose "unsettling" or "frightening".** These viewers know the
  convention of the drawing; the owner's reaction is the one that counts.
- **What is left at this size is the pale lower face, and it is the picture's.** All ten
  viewers found the white band under the eyes ambiguous: a mask, a bandage, teeth, a mouth.
  With the eyes small it is the brightest thing in the face, and two of the four viewers of
  the final art chose "odd" because of it. It is the pale face under the shaded brow that
  the picture has, and it is in the two sizes the owner approved; it was not changed.
- Also at this size: a sliver of face between two locks, one sub-cell wide, which five of
  six viewers called a stray white bar, is left out. On a phone she starts in column 0 and
  no longer touches the right edge, which three viewers had remarked on.
- Every viewer named her, in every version.
- **The owner, shown the final small size: "Yes, good now" (Q36).**

## 4. Where the quote stands (UL-33, rounds 5 to 7; decided by the owner, UL-34)

The owner asked for "her own section under the WobbbleFoot banner but above the rest of the
functional elements", with the quote of the first site under her (Q33). Seven viewers were
shown a desktop screen and asked what is on it, how the quote and the figure relate,
whether the page looks finished and deliberate, and what they would change first.

| # | Shown | Arrangement | What they said of it |
|---|---|---|---|
| 31 | 1920px, first screen | she in the right column, the whole quote at her left on her eye row | "sits at her eye height, so it reads as her line, or her reaction to it". First change: "Close the void: move the quote up or nearer to her" (the empty block between tagline and quote, "about 350 px tall") |
| 32 | 1440px, first screen | the same, the quote seven rows down | "her face reads as the reaction to its punchline; that works ... The quote sits low and leaves a dead block above it". First change: "centre the quote on the figure's height" |
| 33 | 1920px, whole page | she in the middle, the quote under her | "At 1080 px the first screen ends just short of the rule, so she appears distressed with no quote to explain it"; "The quote's indent floats with no visible anchor". First change: "Bring the quote into the first screen and anchor it" |
| 34 | 1440px, whole page | the same | "under her is the right place. But a rule separates them and the quote's indent matches neither the page's left edge nor her centre"; "three alignments" |
| 35 | 1920px, first screen | she in the middle, half the sentence each side of her | read it in order, "in a beat"; "the jump across her works as the comic pause. It makes sense."; "the left sits about half as far from her as the right" |
| 36 | 1920px, first screen | the same | read it in order, though "the halves are about 760 px apart, so I had to look for the second half"; "her dread reads as the reaction to the punchline; the joke works. As layout it is weak: small text beside a head about 540 px wide looks like stray captions" |
| 37 | 1440px, first screen | final: she at the right, the quote at her left, as many rows above it as below | "it reads as the line her dread-face reacts to; joke and expression match. Placement makes sense, though the quote floats in an otherwise empty left half"; "Mostly deliberate: one type size, consistent rules, and the crop on the rule looks intended" |

- **Every arrangement drew its own first objection.** Beside her on the sheet: the empty
  column above the quote. Under her on the sheet: the quote is below a 1080px screen, and
  hangs from an edge nobody can see. Either side of her: the two halves stood at unequal
  distances from her, and the words looked small beside so large a head.
- **What went to the owner** was the arrangement of the last three rows: under her below
  750px, at her left from 750px, either side of her on the sheet; and beside it "under her
  at every width", the first site's own setup.
- **The owner chose neither (Q35):** "The image to the left of the screen the quote to the
  right of the screen for bigger screens and the image above and the quote below for smaller
  screens". That was built (UL-34). She faces left in the picture, so at the left she
  looked away from the quote, and Master said so to the owner.
- **The owner then reversed the sides (UL-35):** "I want the direction reversed so the image
  faces the quote." That is what spec 6.9 specifies: from 750px the quote stands at the left
  and she at the right, facing it; below 750px she is above and the quote below.
  - She is not mirrored. Her hair cubes would change sides, and the drawing is approved as
    it is.
  - It was not shown to viewers: the owner had decided. It is, within a row, the first
    arrangement tried (viewers 31, 32 and 37), with the quote now beside her face and as
    many rows above it as below. Those viewers said her face reads as the reaction to the
    quote; their objection was the empty space above it, which is now shared above and
    below.
- **The arrangements not chosen, with their screenshots** in `screenshots/mascot/`:
  `mascot.tried-her-left.{1440,1920}.png` (the owner's first choice, then reversed),
  `mascot.tried-either-side.1920.png` and `mascot.tried-under.{1440,1920}.full.png` (shown
  to the owner; viewers 33 to 36).
- **What the desktop viewers said of the drawing itself**, which the owner has approved at
  these two sizes and which was not changed: the pale lower face reads as a mask (all
  seven); the highlight runs along the top of the hair only, and the thin strand at the
  left reads as a stray line (six); the eyes are at different heights, as in the picture.

## 5. Beside the source

Each size was laid beside the picture cut to the same box. Those sheets hold the picture, so
they are not in the repo; the log entries of UL-31 and UL-33 give their paths.
