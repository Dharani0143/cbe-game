# Machan, Vandi Edu!

A Coimbatore bike comedy that runs in a web browser. No install, no login, no build step.

## Run it

You need Node.js. In a terminal (the VS Code terminal is fine):

```powershell
node E:\projects\game_develop\tools\serve.js
```

It opens the game in your browser. Press Ctrl+C to stop it.

## Voices

Every bubble is spoken. Two kinds of voice, both free:

- **Computer voices** are in `voice/ai`. After changing a line in `js/data.js`, make its new voice with `node tools/voices.js`. The voice maker works offline and lives outside the game, in `.cbe-game-voice` in your user folder. The game does not need it to run.
- **Your own voices** always win. Open the recording page, press Record and say the line:

```powershell
node E:\projects\game_develop\tools\serve.js --record
```

Recordings are saved in `voice/own`. Remove one on the same page and the computer voice comes back. Changing the Tamil text of a line gives it a new file name, so record or make it again.

## Put it online (Vercel)

1. Make a fresh `publish` folder. It holds only what players need:

```powershell
node E:\projects\game_develop\tools\pack.js
```

2. Sign in to Vercel, open https://vercel.com/drop and drag the `publish` folder onto the page. Choose a project name and press Deploy.

To update the game later, run the command again and drop the new `publish` folder onto the same project in the Vercel dashboard. Anything in `voice/own` goes online too. `vercel.json` does the same packing if you connect a Git repository instead.

Vercel's free plan is for personal, non-commercial use.

## Controls

| Action | Computer | Phone |
| --- | --- | --- |
| Steer | A / D or left / right arrows | Slide left thumb |
| Brake | S or down arrow | Hold the red button |
| Horn | H | Tap HORN |
| Shout | 1 Polite, 2 Hot, 3 Full fire | Tap a button |
| Pause | Esc or P | Top corner button |

Shout while the white line is in the green part of the bar.

## Where things are

| File | What it holds |
| --- | --- |
| `js/data.js` | Orders, pay, drivers and every Tamil line. Change slang here |
| `js/models.js` | Bike, people, vehicles, animals, parcels |
| `js/city.js` | Roads, buildings, signs, landmarks, sky, rain |
| `js/traffic.js` | Traffic, the five bad drivers, walkers, cow, police |
| `js/audio.js` | Engine, horns, music (all made in code) |
| `js/voice.js`, `voice/` | Who says what, and the sound files |
| `tools/record.html`, `tools/voices.js` | Record your own voices, make computer voices |
| `js/ui.js`, `css/style.css` | Screens, timer, jar, map, bubbles, touch buttons |
| `js/party.js` | The rooftop ending |
| `js/game.js` | Riding, order flow, OUT, camera |

## Test it

```powershell
node E:\projects\game_develop\tests\sim.js 3
```

A test rider plays the real game code without a browser. It checks that a clean ride leaves 15 to 45 seconds on every order, that OUT comes at 0:00, that three hits ruin the cake, that each bad driver answers to the right shout, and that a whole game reaches the ending. It takes a few minutes. `node tests/voice.js` checks the voices. `tests/models.html` shows all the models on one page.

## Credits

- Road layout based on map data © OpenStreetMap contributors (ODbL), with distances shortened
- Computer voices: [Indic Tiny TTS Tamil](https://huggingface.co/sulabhkatiyar/indic-tiny-tts-tamil) by Sulabh Katiyar (CC BY 4.0), trained on [Rasa](https://huggingface.co/datasets/ai4bharat/Rasa) by AI4Bharat: Varadhan, Sankar, Raju, Khapra, INTERSPEECH 2024 (CC BY 4.0), with the Vocos vocoder (MIT). Pitch, speed and tone changed per character
- Three.js r128, MIT licence (`lib/three-LICENSE.txt`)
- Baloo Thambi 2 font, SIL Open Font License (`fonts/OFL.txt`)
