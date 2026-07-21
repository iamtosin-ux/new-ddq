# The UX umbrella — name the layer

"UX" is not one thing you improve; it's an umbrella over several distinct layers, each with
its own problems and fixes. "The UX is bad" is a feeling. Naming the layer turns it into a
brief. This is the engine of the critique: every vague complaint maps to one (or a few) of
these layers — find which.

## "What people say" → "what they usually mean"

The opening move. Translate the phrase into a candidate layer, then probe it.

| What they say | What they usually mean (the layer) |
| --- | --- |
| "The UX is confusing" | **Information architecture** or **navigation** — can't find things, or don't know where they are |
| "It feels clunky" | **Usability** or **interaction** — too many steps, or controls that don't behave as expected |
| "The UX needs work" | Often **content** — labels and copy that don't match how users think |
| "Improve the UX" | Almost always **one specific flow**, not the whole product — make them name the flow |
| "Make it better" | Sometimes **visual hierarchy** — the right things aren't getting attention |

The phrase is a starting hypothesis, not the answer. Offer it, then let them confirm or
redirect.

## The layers — and whether you can judge them from a prototype

The split is the honesty boundary. **Surface** layers are visible in the code, so you ground
claims in evidence. **Deep** layers and the product-design question you cannot see from a
static prototype — you probe the human, and route what's unresolved to the human design gate.

### Surface — you CAN judge these (ground every claim in the code)

- **UI** — the visible surface: buttons, layout, type, colour, spacing. *Feels like:* it
  looks unconvincing / templated. *Cues in code:* raw Tailwind palette colours instead of VUI
  tokens, `uppercase tracking-*` eyebrows, decorative gradients, `rounded-3xl`/`shadow-2xl`
  everywhere, emoji-as-icons, inconsistent spacing. (`vui-run clean` flags most of these.)
- **Visual hierarchy** — what the eye sees first; what reads as important. *Feels like:* "I
  didn't notice the thing I needed." *Cues:* primary and secondary actions with identical
  weight/variant; every card the same size and emphasis; no clear focal point; the key number
  buried in body text.
- **Content & microcopy** — labels, instructions, button text, error messages. *Feels like:*
  "I didn't understand what it was asking" / "the error didn't tell me how to fix it." *Cues:*
  placeholder/lorem text shipped as real copy, vague button labels ("Submit", "OK"), error
  strings with no recovery action, jargon that doesn't match the user's words.
- **Interaction design** — the behaviour of individual elements on click/hover/submit.
  *Feels like:* "nothing happened when I pressed it" / "I didn't realise that was a button."
  *Cues (visible in a prototype):* no loading/disabled/empty/error states, no hover/focus
  affordance, destructive actions with no confirm, validation only on submit. (You can judge
  the *affordances present in the code*; you cannot judge real responsiveness without running
  the real flow — say so.)
- **Accessibility** — can people with different abilities/devices use it. *Feels like:* "I
  couldn't read it" / "it didn't work with my keyboard." *Cues:* missing `alt`/labels,
  colour as the only signal, low contrast, non-semantic clickable `div`s, no focus order.

### Deep — you CANNOT see these; probe, then route to the human gate

- **Information architecture** — how content/features are organised and labelled
  *relative to how users actually think*. You can see the structure; you cannot know if it
  matches the user's mental model without research. *Feels like:* "I can't find anything."
- **Navigation** — whether people can move through that structure and not get lost. Partially
  visible (is there a back path, breadcrumbs), but "did they get lost" needs a real user.
- **Usability under a real task** — whether someone can actually complete the job. You can
  count steps; you cannot know the friction without watching someone try.
- **User research** — the understanding underneath all of it. Not in the prototype at all.
- **The product-design question** — should this exist, does it solve a real problem, does it
  fit the wider product and move the metrics. This is the widest scope and the most common
  thing a "UX" complaint is actually reaching for. Always route it.

When you route, frame the question for the gate rather than guessing the answer: *"This needs
the design critique — framed as: do LPs think about capital activity by deal or by date?
The IA assumes by date."*

## The habit you're teaching

Every time you push from "the UX is bad" to a named layer + flow, you're modelling the habit
the person should build: **say what you actually mean.** A specific complaint is already half
the diagnosis; a vague one makes someone else guess. The critique is the lesson.
