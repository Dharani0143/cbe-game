# TRAPIDO

A Coimbatore bike taxi comedy that runs in a web browser. No install, no login, no build step.

## Run it

You need Node.js. In a terminal (the VS Code terminal is fine):

```powershell
node E:\projects\game_develop\tools\serve.js
```

It opens the game in your browser. Press Ctrl+C to stop it.

## The game

A loading road, then a one minute story (Skip any time), then Start. Six rides. Pick the customer up beside an auto stand without being noticed, outrun the autos for about 15 seconds, and drop. On the sixth ride they catch you, and it ends over tea.

## Voices

A free computer voice (in `voice/ai`) speaks every line. After changing a line in `js/data.js`, make its voice with `node tools/voices.js`. Your own recording always wins:

```powershell
node E:\projects\game_develop\tools\serve.js --record
```

## Put it online (Vercel)

```powershell
node E:\projects\game_develop\tools\pack.js
```

Then drag the `publish` folder onto https://vercel.com/drop. Vercel's free plan is for personal, non-commercial use.

## Controls

| Action | Computer | Phone |
| --- | --- | --- |
| Steer | A / D or left / right arrows | Slide left thumb |
| Brake | S or down arrow | Hold the red button |
| Horn | H | Tap HORN |
| Act (at the auto stand) | E or click | Tap the button |
| Pause | Esc or P | Top corner button |

## Where things are

| File | What it holds |
| --- | --- |
| `js/data.js` | Rides, story and every Tamil line. Change slang here |
| `js/drama.js` | Story, auto stand, chase and the peace talk |
| `js/game.js` | Riding, ride order, OUT, camera |
| `js/models.js`, `js/city.js`, `js/traffic.js` | People and vehicles, the town, traffic |
| `js/audio.js`, `js/voice.js` | Sounds, music, voices |
| `js/ui.js`, `css/style.css`, `index.html` | Loading screen, screens, map, bubbles |

## Test it

```powershell
node E:\projects\game_develop\tests\sim.js 3
```

Plays the real game code without a browser. It does not check how anything looks or sounds.

## The earlier delivery game

It is kept under the git tag `delivery-game`.

## Credits

- Road layout based on map data © OpenStreetMap contributors (ODbL), with distances shortened
- Computer voices: [Indic Tiny TTS Tamil](https://huggingface.co/sulabhkatiyar/indic-tiny-tts-tamil) by Sulabh Katiyar (CC BY 4.0), trained on [Rasa](https://huggingface.co/datasets/ai4bharat/Rasa) by AI4Bharat: Varadhan, Sankar, Raju, Khapra, INTERSPEECH 2024 (CC BY 4.0), with the Vocos vocoder (MIT). Pitch, speed and tone changed per character
- Three.js r128, MIT licence (`lib/three-LICENSE.txt`)
- Baloo Thambi 2 font, SIL Open Font License (`fonts/OFL.txt`)

## The map

`js/map.js` holds the real streets round Gandhipuram at true size, made from OpenStreetMap data (c) OpenStreetMap contributors (ODbL). To rebuild it: `node tools/map.js <folder with streets.json and places.json>`.
