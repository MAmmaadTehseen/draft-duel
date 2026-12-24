# Draft Duel: game design

Two people walk up to a booth. They share one screen and one keyboard, or two gamepads. In under a
minute they ban and pick heroes. Then the heroes fight on three rooftops for 30 seconds without any
help, and both players can see why the draft won or lost.

## Setting and look

A night market in a made-up old town. The heroes are the market's street characters, and they settle
arguments on three neighbouring rooftops. Flat shapes, warm lamps on deep blue-green night, thick
outlines, big type that reads from three metres. All art is drawn in code (SVG and CSS). No outside
images, logos or fonts. Nothing may resemble the heroes, abilities, icons or look of any existing game.

## The one thing to learn

Heroes sit in a grid. **The row tells you who a hero beats. The column tells you who it teams up with.**

|                      | Kettle         | Kite           | Drum           | Lantern      |
|----------------------|----------------|----------------|----------------|--------------|
| **Dash** beats Lob   | Chai Comet     | Patang Pip     | Tukka Tuk      | Moth Marjan  |
| **Lob** beats Guard  | Samovar Sid    | Gusty Gul      | Boomla         | Firefly Fizz |
| **Guard** beats Dash | Auntie Ironlid | Chacha Chhatri | Tabla Tortoise | Wick Warden  |

Why the rows make sense: a Dash runs in under a throw, a Lob goes over a shield, a Guard stops a run.

Each style has its own shape as well as its own colour, so nobody has to tell colours apart:
Dash is an arrow, Lob is an arc, Guard is a shield block.

### Combos: two or more heroes with the same badge on one team

| Badge   | Name       | What it does                                   |
|---------|------------|------------------------------------------------|
| Kettle  | Full Boil  | Your Kettle heroes get +2 each                 |
| Kite    | Tailwind   | Your whole team gets +1 each                   |
| Drum    | Drumroll   | Your hero on the last rooftop gets +2          |
| Lantern | Dazzle     | Your Lantern heroes cannot be countered        |

Three of a badge gives the same effect as two, on every hero it applies to. Three picks can only ever
hold one combo.

### Hot heroes

Each match, three random heroes are "hot" and get +1. They glow before the first ban, so nothing is
hidden. This keeps the best draft different every time.

## Draft: 8 turns of 7 seconds, 56 seconds at most

Player 1 is seat 0 (left), player 2 is seat 1 (right).

1. P1 ban, 2. P2 ban, 3. P1 pick, 4. P2 pick, 5. P2 pick, 6. P1 pick, 7. P2 pick, 8. P1 pick.

- Your first pick stands on the left rooftop, your second in the middle, your third on the right. It
  faces the other player's pick for the same rooftop. So you can see what you are answering.
- P1 has the last pick, which is worth a lot. In return P2 has the **home rooftop**: +1 on the last one.
- If the timer runs out, the hero under your cursor is taken. If that one is gone, the first free hero is.

## Match: no input, no hidden dice

Each hero's score on its rooftop:

    5 base
    +1 if hot
    +3 if its style beats the opponent's style (not if the opponent is a dazzling Lantern hero)
    + combo bonus
    +1 home rooftop (P2, last rooftop only)

Higher score takes the rooftop. A tied rooftop counts for nobody. Most rooftops wins the match. If
that is level, the higher total of all three scores wins. If that is level too, P1 wins, because P1 had
no home rooftop.

Playback runs 30 seconds: the three rooftops in turn, then the verdict. Every bonus appears as its own
moment ("Counter! +3") while the score goes up, so the replay explains the result. The verdict is one sentence.

## Around the match

- **Attract:** plays a demo and says "Press to play". Any press starts.
- **Ready:** both press confirm. The three rules are shown as pictures. 20 seconds without a press returns to attract.
- **Name:** the winner may enter a nickname, 3 to 6 letters, chosen with the same four directions. No
  other personal data. Skipping is fine.
- **Result:** the reason, and tonight's top 8 by wins. Any press leads to a rematch. 25 seconds without a
  press returns to attract.
- **Walked away:** 28 seconds without a press in the draft returns to attract.
- Scores stay on this computer. The operator clears them with Ctrl+Shift+Backspace.

## Controls

|         | Move            | Confirm | Gamepad                          |
|---------|-----------------|---------|----------------------------------|
| P1      | W A S D         | Space   | first pad: d-pad or stick, bottom button  |
| P2      | arrow keys      | Enter   | second pad: d-pad or stick, bottom button |

## Balance

`npm run balance` plays 20,000 random drafts and 3,000 between two careful computer players, then checks
seven limits. A careful player tries each option against 24 random finishes and keeps the best one. These are
computer players. **No people have been measured.** Output on 24 December 2026, seed 2026:

| Measure                              | Result        | Limit    |
|--------------------------------------|---------------|----------|
| P1 wins, careful against careful     | 49.2%         | 42 to 58 |
| P1 wins, random against random       | 44.6%         | 40 to 60 |
| Hero win rates, careful              | 45.3 to 54.3% | 42 to 58 |
| Hero win rates, random               | 47.6 to 53.9% | 45 to 55 |
| Careful player beats random player   | 97.0%         | 80 or more |

What the checker changed: with a plain "A B B A A B" order the careful second player won about four games in five,
because the last pick answers everything. Changing the order, adding the home rooftop, and giving a level match
to P1 brought it to about half. The Drum bonus went from 3 to 2 and the counter bonus from 2 to 3.
