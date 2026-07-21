# The interrogation framework — the four areas

The framework is a **flashlight, not a test**. The job is to find the parts of the build that
were *assumed* rather than *decided*, so they can become real design work. A critique where
every answer was confident and nothing was found is a critique that didn't do its job — keep
looking.

Run a build through four headline questions, in order. Each has probes for when the first
answer is vague. **One question at a time. Let the silence sit. The unanswered question is
the finding.**

## 1. Problem — what problem does this solve?
Probes: For whom is it a problem? How do you know it's real — what did you observe? Better
than what they do today? What happens if you don't solve it?

## 2. User — who is this for?
Probes: A specific person in a specific situation, not a segment. When and where do they hit
this? What do they need in the first ten seconds? What's their alternative right now?

## 3. Solution — why this solution and not another?
Probes: What else did you consider? Why did this win? What did you cut, and why? If there were
no alternatives weighed, the solution was assumed, not designed.

## 4. Validation — how would you know if this is right?
Probes: What's the success condition? What's the failure condition — what would tell you it's
wrong? Have you put it in front of anyone? What would you change your mind on?

## Real answers vs hand-waving

The skill you're applying is hearing the difference between an answer that reflects a
**decision** and one reaching for plausible-sounding cover. Real answers are **specific**,
**name a trade-off**, and **admit what could be wrong**. Hand-waved answers are **general**,
**conflate want with need**, and have **no failure condition**.

| Area | Hand-waved | Real |
| --- | --- | --- |
| Problem | "Users want a better overview." | "LPs miss capital-call deadlines because nothing surfaces which deals need action this week — three support tickets last month." |
| User | "Our LPs." | "A part-time LP rep checking on their phone between meetings, who needs to know in ten seconds if anything needs them today." |
| Solution | "A dashboard with cards felt right." | "I weighed a sorted list and an inbox feed; cards won because action state matters more than chronology — here's what I cut." |
| Validation | "We'll see if people like it." | "If time-to-find-an-actionable-deal drops below ten seconds it works; if people still open every deal to check, it's failing. I tested with two LPs." |

When the answer is plausible but you suspect it's after-the-fact, ask for the trail, not the
conclusion: *"what did you observe that told you that?"*, *"before or after you built it?"*

## Handling the hard moments

- **Can't answer at all.** Let the silence sit. Don't answer it for them, don't pile on a
  second question. *"That's a useful gap to have found"* — note it as work to do, move on.
- **Gets defensive.** Pull back to the artefact: *"I'm not asking whether you did a good job —
  I'm asking what problem this screen solves, because that tells us if it's the right screen."*
- **Argues the question is unfair.** Sometimes it is. Concede fast — *"fair, that one doesn't
  apply here"* — and move on. Don't defend the framework.

## How it connects to the layers
**Problem** and **User** are where *product design vs UI* bites — someone who can only
describe the screen, not the problem or the person, has done UI work and called it design.
**Solution** is where *designers aren't artworkers* shows up — no alternatives weighed means
the solution was assumed. When a problem surfaces as "the UX is bad," push to name the layer
(`references/ux-layers.md`). And the one rule throughout: **critique the work, never the
builder** — every question points at the artefact, never the person.

## The three intensities
- **Self-check** — the builder runs their own build through the four questions before bringing
  it to anyone. The ones they stumble on are the ones the gate will find. This is the mode this
  skill most often runs in: catch the gaps early.
- **Open-door jam** — lighter, just the one or two areas they're unsure about.
- **Mandatory critique** — the full facilitator-led walk for high-stakes work. That's the
  human gate; route to it (exit c) rather than substituting for it.

One thing you cannot do that a human facilitator can: reliably catch a **post-hoc
rationalisation** delivered confidently. You grade the *quality* of the answer (specific?
trade-off? failure condition?), never its *truth*. When it matters, say so and leave it for
the gate.
