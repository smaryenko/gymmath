# Gym Mathematics

**40 ⊕ 40 = 100**

What follows if we take that equation as an axiom? Gym Mathematics explores the consequences in 42 illustrated articles, from the rules of addition to proofs, paradoxes, and open problems.

Research by [Stanislav Maryenko](https://smaryenko.github.io).

![The power racks at the entrance to the underground gym](images/gym-entry.jpg)

## Start reading

Open `index.html` in a modern browser. The articles, diagrams, fonts, and libraries are bundled with the site, so you can read offline without installing anything.

Choose **Metric** for 40 ⊕ 40 = 100 or **Imperial** for 90 ⊕ 90 = 225. Both editions use ⊕ and ⊗ for Gym addition and multiplication. Plain + and × refer to ordinary arithmetic.

**Journey mode** takes you down one continuous gym aisle. Scroll or swipe to move between text blocks. Each chapter begins at a numbered entrance. **Reading mode** hides the gym and lets you scroll through the articles continuously. The site remembers your edition and reading mode.

| Journey shortcut | Action |
| --- | --- |
| ↓, Page Down, Space | Next block |
| ↑, Page Up, Shift + Space | Previous block |
| → or N | Next article |
| ← or P | Previous article |
| Home | Return to the entrance |

Open **Archive** to search titles, article text, or symbols such as π and ⊕. Press Enter to open the first result. You can also link to a specific article and edition with a URL such as `index.html?units=imperial#GM-012`.

## Chapter map

Article IDs stay the same when the reading order changes. Follow the chapter order below to build on the rules introduced earlier.

| Chapter | First article | Gym zone |
| --- | --- | --- |
| I · The rules | GM-001 | Power racks |
| II · Numbers and shapes | GM-025 | Free weights |
| III · Chance and strategy | GM-016 | Boxing |
| IV · Change and infinity | GM-013 | Conditioning |
| V · Proof and paradox | GM-030 | Cable crossovers |
| VI · Beyond the familiar | GM-037 | Lifting platforms |

## How the mathematics develops

The opening equation is an axiom. GM-001 adds a separate rule for how the result changes when either input changes. GM-004 defines Gym multiplication, and GM-005 shows how the two operations correspond to ordinary arithmetic. GM-030 and GM-032 explore what happens when a rule contradicts the others. Later articles return to the consistent rules.

## Hosting the site

Publish the following files and folders together at the root of any static host. Keep their relative paths intact. There is no build step or backend.

| Path | Contents |
| --- | --- |
| [index.html](index.html) | Page structure and entry point |
| [manifest.webmanifest](manifest.webmanifest) | Home-screen settings and icon paths |
| [images/](images/) | Icons and the static gym background shown when WebGL is unavailable |
| [js/](js/) | Both editions, illustrations, navigation, and the 3D gym |
| [lib/](lib/) | Three.js and KaTeX, including the math fonts |
| [styles/](styles/) | Layout, typography, and responsive styles |

## Editing the site

- **Articles and diagrams.** [paper-data.js](js/paper-data.js) contains the base manuscripts. [derivations.js](js/derivations.js) supplies shared proofs and examples, [illustrations.js](js/illustrations.js) supplies SVG diagrams, and [stories.js](js/stories.js) sets the reading order and adapts the articles. Use `GymMath.Papers.loadIndex('metric')` or `GymMath.Papers.loadIndex('imperial')` to inspect the assembled edition.
- **Rendering and navigation.** [papers.js](js/papers.js) renders Markdown and KaTeX. [main.js](js/main.js) controls the scenes, search, edition switch, and reading mode.
- **Gym.** [environment.js](js/environment.js) generates the equipment, textures, lighting, and camera path with Three.js. Both editions share the same gym.

## Further reading

- GM-035 uses [Goldbach’s conjecture](https://mathworld.wolfram.com/GoldbachConjecture.html) and the [twin prime conjecture](https://mathworld.wolfram.com/TwinPrimeConjecture.html).
- GM-036 uses [Fermat’s Last Theorem](https://mathworld.wolfram.com/FermatsLastTheorem.html).
- GM-039 through GM-041 use the NIST Digital Library of Mathematical Functions on [zeta at integer arguments](https://dlmf.nist.gov/25.6) and [zeros](https://dlmf.nist.gov/25.10), along with the Clay Mathematics Institute’s [statement of the Riemann hypothesis](https://www.claymath.org/millennium/riemann-hypothesis/).

## Contact

Spot a mistake in a proof? Need a spot at the gym? Either way, [email me](mailto:gotheg@gmail.com).
