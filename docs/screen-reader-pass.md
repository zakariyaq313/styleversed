# The screen-reader pass

A person listening to the app once, from start to finish, before launch. Automated checks read the
page's structure; only a person can tell whether it makes sense when heard. It takes about 20 minutes.

## Setting up

- **On a computer (Linux):** Orca. Install it with `sudo apt install orca`, then turn it on and off with
  Super + Alt + S. Use Firefox or Chrome. Tab and Shift + Tab move between controls; the arrow keys read
  line by line; H jumps from heading to heading.
- **On an Android phone:** TalkBack, in Settings → Accessibility. Swipe right and left to move, double-tap
  to press.
- **On an iPhone:** VoiceOver, in Settings → Accessibility. The same gestures.

Turn the sound up, close your eyes for a step or two, and note anything that is confusing, missing,
read twice, or read in the wrong order.

## The steps

1. **Landing.** You hear the page's name and the promise. Each outfit in the row is read with its
   event and its pieces. "Suggest an outfit" is reached next.
2. **Where are you going?** The events are radio buttons in groups (Work, Social, Everyday). Choosing
   Wedding guest reads what it means, and then asks "Day or evening?".
3. **How do you like it?** Each question says whether it is open. Choosing a chip, then Done, changes
   what the question says it is set to.
4. **The result.** You hear the outfit's name as the heading, and the figure described in words.
   "Why this works" opens the reasons. Opening a piece reads its options, with "On now" on the one
   worn. Choosing another is read out, and Done returns to the piece.
5. **Next outfit.** The arrows say which outfit of six you are on, and the new one is announced.
6. **Share.** The dialog is read by its title. Copy link says it copied. Escape closes it and returns you
   to Share.
7. **Check my outfit.** Add three pieces, choose an event. The heading says what we think ("Two things to
   look at."), and each piece's problem is read under it, with its fix.
8. **How outfits are judged.** The headings let you jump from rule to rule, and each says how widely
   it is agreed.

## When something is off

Write down the step, what you heard, and what you expected. That is enough for a fix.
