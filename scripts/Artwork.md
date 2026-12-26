# Portfolio artwork

The profile uses local SVGs. The refresh job renders both animated and reduced-motion versions without contacting a font or icon service.

- Navigation and utility glyphs come from [Primer Octicons](https://github.com/primer/octicons) 19.44.0. See [the MIT license](Octicons-LICENSE.txt).
- Display lettering uses outlines of [Manrope](https://github.com/sharanda/manrope) ExtraBold. See [the SIL Open Font License](Manrope-LICENSE.txt).
- The [NectarLink mark](https://github.com/thtbee/nectarlink/blob/main/assets/brand/icon-flat.svg) identifies the upstream project. The selector illustrates the [screen-sharing options in pull request 1484](https://github.com/thtbee/nectarlink/pull/1484). Source and [license](https://github.com/thtbee/nectarlink/blob/main/LICENSE) belong to the upstream project.
- Other app marks are small copies or adaptations of the icons in the respective [Wrakeeb repositories](https://github.com/w-rakeeb?tab=repositories). The product cards are illustrative previews. Each one opens the corresponding repository.

Edit the layouts in profile.mjs, products.mjs and data-panels.mjs. Run `node scripts/refresh.mjs` with GitHub CLI authentication, then `node --test scripts/calendar.test.mjs` from the repository root. The refresh writes README.md and assets/portfolio.
