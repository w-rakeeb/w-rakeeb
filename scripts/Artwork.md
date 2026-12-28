# Profile graphics

The Wrakeeb W and the annual calendar share the same square grid. Each app links to its repository. The first row groups three Windows projects. The second row groups three Android projects. The graphics include still versions for reduced motion and taller versions for small screens.

The small SVG demos in demos.mjs illustrate a mute key silencing a waveform, switching between two Steam clients, locking keyboard input, completing tasks, moving up a leaderboard and dragging a floating microphone button. They use illustrative data. Each full card opens its repository. The demos use a shared 100 × 84 coordinate space and keep their animation CSS separate so the still artwork has the same geometry.

The release strip shows the three projects with the newest stable releases in publication order. Each illustrated panel links directly to its tag. The All repos folder in folder.mjs uses these three project marks and the total public repository count from GitHub. The count includes public forks and archived repositories. The language meter counts only active original projects with a detected primary language. The two action steps and progress bar illustrate an update. Each project entry supplies its own name, accent, icon and action. New repositories get a name-based mosaic and animated release notes until a dedicated entry is added. Keep the release tile inside its 134 × 78 view.

- The app artwork comes from [PulseMute](https://github.com/w-rakeeb/PulseMute/tree/main/Logo), [Dual Steam](https://github.com/w-rakeeb/dual-steam/tree/main/Assets), [Click Lock](https://github.com/w-rakeeb/click-lock), [Notch](https://github.com/w-rakeeb/notch-android), [TF Track](https://github.com/w-rakeeb/tf-track), [Mic Control](https://github.com/w-rakeeb/mic-control-android) and the [NectarLink brand files](https://github.com/thtbee/nectarlink/blob/main/assets/brand/icon-flat.svg). See the [upstream license](https://github.com/thtbee/nectarlink/blob/main/LICENSE).
- Link arrows come from [Primer Octicons](https://github.com/primer/octicons) 19.44.0 under the [MIT license](Octicons-LICENSE.txt).
- Display lettering uses [Manrope](https://github.com/sharanda/manrope) ExtraBold outlines under the [SIL Open Font License](Manrope-LICENSE.txt).

Edit profile.mjs, products.mjs and data-panels.mjs for layout changes. From the repository root, run `node scripts/refresh.mjs` with GitHub CLI authentication and then `node --test scripts/calendar.test.mjs`. The workflow regenerates README.md and assets/readme from public data.

### Motion and downloads

The W and R share a 25 × 15 grid. The same 180 pixels move between the initials in an eight-second loop. NectarLink cycles through desktop mirroring, batch photo transfers and shared audio volume. The static alternatives show the original W and matching screens.

The line above the calendar plots GitHub contributions per week in the current year. The highlighted peak marks the busiest week. When the scan reaches the date of each hundredth contribution, that cell briefly brightens. GitHub's public daily counts supply the calendar and the graph.

Each version shows the download count of its app packages. The total aggregates published release packages across the same active, public, non-fork projects. Downloads include repeat downloads and updates. Filters in downloads.mjs exclude metadata, signatures, checksums, source snapshots, demos and documentation.

The Multi Codex release miniature uses the [app icon](https://github.com/w-rakeeb/Multi-Codex/blob/main/Desktop/Web/app-icon.png). Its two rows illustrate an active workspace change, with blue five-hour and amber weekly allowance meters. All readings are illustrative. The peak ring marks the calendar’s highest weekly count.
