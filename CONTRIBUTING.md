# Contributing to NecrOS

The catalog is a data file. `apps/web/src/lib/os.ts` is the source of truth for every machine, and the catalog, home timeline, licenses page and machine page all read from it.

## Adding a machine

1. **Check the license.** The disk image must be redistributable: an open-source license, or a release its rights holder made free to share. Being on someone's demo page is not permission. Abandonware does not qualify.
2. **Put the image in `apps/web/static/images/`.** Cloudflare serves files up to 25 MiB. A larger disk must be split into parts and loaded with `partSize` on the `hda` entry, so the machine fetches only the blocks it reads.
3. **Add an entry to `osList`.** Fill in year, maker, license, source URL, note, first-step hint and boot config. For a GPL machine, `source` must lead to its source code.
4. **Boot it locally and read the first screen.** The hint must match what the machine shows on its own. If it needs more memory or a different device, say so in the entry, not in a comment elsewhere.
5. **Run the checks.**

```sh
pnpm check
pnpm test
pnpm build
```

Then open `/os/<slug>?boot=1` and confirm the machine boots and the hint is right.

## What a good entry includes

- One sentence of `note` that says what the machine was for, not how famous it is.
- A `hint` that is the first thing a visitor must do, such as a login or a key to press.
- A source link that still resolves after the submission.

## Machine requests

Open a [machine request](https://github.com/lksxyz/necr-os/issues/new?template=machine-request.yml) with the license and image link. Requests without a redistributable license cannot be accepted.

## Kiro setup

If you change the site, the rules in `.kiro/steering/` and `DESIGN.md` are the contract for UI work. The hooks run the checks after edits and block the deploy command that hangs in an agent shell.
