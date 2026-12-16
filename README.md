# talking-head

A Claude Code mod that draws an animated 8-bit character in the band above the prompt box.

Characters (switch with `/head <name>`): **merlin** (default), **bob**, **doug**, **pharaoh**, goof, robot, cat, alien, accountant, ghost, pirate, dog, frog, santa. `/head` on its own hides or shows the band.

- `talking-head/` is the mod itself (`hooks/register.tsx` holds every character and scene).
- `talking-head.txz` is the same folder packed up; the cloud environment's setup script downloads it at the start of each session and unpacks it into `~/.claude/skills`.

To change a character, edit `talking-head/hooks/register.tsx`, rebuild the archive, and push:

```bash
tar --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner -cJf talking-head.txz talking-head
```
