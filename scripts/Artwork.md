# Profile graphics

The Wrakeeb W and the annual calendar share the same square grid. Each app links to its repository. The first row groups three Windows projects. The second row groups three Android projects. The graphics include still versions for reduced motion and taller versions for small screens.

The small SVG demos in demos.mjs illustrate a mute key silencing a waveform, switching between two Steam clients, locking keyboard input, completing tasks, moving up a leaderboard and dragging a floating microphone button. They use illustrative data. Each full card opens its repository. The demos use a shared 100 × 84 coordinate space and keep their animation CSS separate so the still artwork has the same geometry.

The release strip shows the three projects with the newest stable releases in publication order. Each illustrated panel links directly to its tag. The All repos folder in folder.mjs uses these three project marks and the total public repository count from GitHub. The count includes public forks and archived repositories. The language meter counts only active original projects with a detected primary language. The two action steps and progress bar illustrate an update. Each project entry supplies its own name, accent, icon and action. New repositories get a name-based mosaic and animated release notes until a dedicated entry is added. Keep the release tile inside its 134 × 78 view.

- The app artwork comes from [PulseMute](https://github.com/w-rakeeb/PulseMute/tree/main/Logo), [Dual Steam](https://github.com/w-rakeeb/dual-steam/tree/main/Assets), [Click Lock](https://github.com/w-rakeeb/click-lock), [Notch](https://github.com/w-rakeeb/notch-android), [TF Track](https://github.com/w-rakeeb/tf-track), [Mic Control](https://github.com/w-rakeeb/mic-control-android) and the [NectarLink brand files](https://github.com/thtbee/nectarlink/blob/main/assets/brand/icon-flat.svg). See the [upstream license](https://github.com/thtbee/nectarlink/blob/main/LICENSE).
- Link arrows come from [Primer Octicons](https://github.com/primer/octicons) 19.44.0 under the [MIT license](Octicons-LICENSE.txt).
- Display lettering uses [Manrope](https://github.com/sharanda/manrope) ExtraBold outlines under the [SIL Open Font License](Manrope-LICENSE.txt).

Edit profile.mjs, products.mjs and data-panels.mjs for layout changes. From the repository root, run `node scripts/refresh.mjs` with GitHub CLI authentication and then `node --test scripts/calendar.test.mjs`. The workflow regenerates README.md and assets/readme from public data.
