# Nucleus Icons asset authors

Read [MediaKit asset authoring](docs/mediakit-authoring.md) before adding or
changing WorldKit assets, generators, tags or interactions. For icon artwork
also follow [the existing style guide](style.md).

- Target **256 texels/m** for repeatable surfaces and trim, **512–1024**
  for intricate small details. Preserve purpose-designed graphics. Keep
  wood grain and fabric scale consistent across the assembled model.
- [Furniture handoff](docs/mediakit-authoring.md#furniture-handoff) covers
  human mounts for sitting and lying down, plus handles, pivots, opening
  and closing. Measure the contacts while you have the geometry open.
- Describe what a creator can do with an asset. Reuse shared definitions and
  supply the few local values that make this asset different.
- Check existing field meanings first. In the kit, `sits` means equipment bay
  fit and `grips` is a friction factor. Neither describes a human pose.
- Keep discovery cheap. A search must be answerable without loading meshes,
  textures, audio or executable code. Preserve behaviour in both pack profiles.
- Coordinate shared vocabulary and generator edits with other authors before
  changing them. Check that authored data survives into the release manifest.
  Flag missing support explicitly. Never invent a private second schema.
