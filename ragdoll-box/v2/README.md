# Ragdoll Box II
[Development route](https://euclidi.github.io/euclidi-games/ragdoll-box/v2/) · [Original v0.5](../) · [Catalog](../../)
Native Quaternius humanoid with UAL motion targets, experimental powered rigid-body articulation and direct manipulation. This engineering build is not the completed material sandbox. Tap body to strike; hold/drag to grab; flick to release. Tap empty floor to request walking. Reset restarts the scene. Read [SPEC](SPEC.md), [STATUS](STATUS.md), [ROADMAP](ROADMAP.md) for evidence and limits.

## Native mannequin seam study
[Open seam comparison](seam-preview.html). Toggle original materials versus bend-aware silicone joint fillers and select embedded native animation clips. Separate from physical experiment; see STATUS for evidence and limitations.

**Route distinction:** the original catalog game and v2 physics experiment do not yet use the native seam-study character. [Open native mannequin preview](seam-preview.html?v=0.1.2). [Browser QA workflow](https://github.com/euclidi/euclidi-games/actions/workflows/ragdoll-box-ii.yml).


v0.1.3: native bind offsets are preserved (pelvis translation only); all physical limbs drive rotation rather than stretching the authored mesh. Portrait camera tracks the character. The new physical browser audit records desktop and emulated touch evidence. This is still the v2 engineering route, not the original material sandbox or a verified finished replacement.
