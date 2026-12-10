# FS-05 — Country-specific emergency guidance

**Owner proposal received:** 2026-12-10 18:12:07 UTC. Vladimir believes the app's 15-minute milestone may be based on Bulgarian and/or European guidance; regional modifications based on the country selected in the profile may be useful. He also notes that the tool disclaims review by a medical professional.

## Evidence status

- **[UNRESOLVED — BLOCKED] Prior-art search:** The configured web-search provider failed on 2026-12-10. This is not evidence that relevant guidance or existing solutions do not exist. A systematic prior-art and primary-source review remains the first gate; do not treat the 15-minute basis as established until that review succeeds.
- **[SOURCED — jurisdiction-specific] UK/NHS:** The NHS page *Febrile seizures* says to call 999 if a seizure lasts more than 5 minutes. This documents the NHS instruction for its context; it does not establish a universal or Bulgarian rule. Source: <https://www.nhs.uk/conditions/febrile-seizures/> (fetched 2026-12-10; page says last reviewed 2026-11-26).
- **[OWNER-STATED — not independently verified] 15-minute basis:** Vladimir believes 15 minutes may be based on Bulgarian and/or European guidelines. I have not verified a Bulgarian or pan-European primary source confirming that this is an emergency-services escalation threshold; this does not establish that no such source exists. In particular, do not conflate a seizure-duration classification with an instruction to call emergency services.
- **[SOURCED — product copy] Disclaimer:** The current app says it is “not reviewed by, endorsed by, or affiliated with any medical professional, medical organization, or health authority.” It appears in `index.html` and the English, Spanish, and Bulgarian locale files. This disclaimer does not validate clinical content or replace jurisdiction-specific review.
- **[DERIVED] Profile-based regionalization:** Using a selected country to vary emergency guidance would make the applicable jurisdiction, source, effective date, and fallback behavior safety-critical product requirements. The profile's country field, supported jurisdictions, and fallback are not yet specified.
- **[UNRESOLVED] Clinical and product decisions:** Which countries and exact official sources to support; which action each duration triggers; whether 15 minutes is a local threshold or a separate classification; who clinically reviews and maintains the content; and how the disclaimer should describe any future review.

**Gate status:** BLOCKED pending successful source/prior-art review. No clinical recommendation, regional threshold, or implementation approach is selected here.

## Scope

Investigate whether and how emergency escalation guidance should vary by the country selected in a caregiver/child profile. Keep seizure-duration classification, emergency-services escalation, and other advice as distinct claims. Preserve the existing non-review disclaimer unless the owner makes a later decision; do not use it as a substitute for clinical validation.

## Owner decisions to keep open

1. Which countries/jurisdictions, if any, should be in the initial supported set?
2. Should the profile represent country of residence, current location, or another jurisdictional basis, and what safe fallback applies when it is unset?
3. What exact action is associated with each timed milestone, including the current 15-minute milestone?
4. Which qualified reviewers and official sources may authorize and maintain country-specific wording?
5. Should the existing disclaimer remain as-is if some content later receives clinical review, or should the wording change to make the review boundary explicit?

## Claim register

| Claim | Evidence label | Current disposition |
|---|---|---|
| The owner believes the 15-minute milestone may derive from Bulgarian and/or European guidance. | Owner-stated | Record as a hypothesis; do not present as sourced fact. |
| NHS guidance says to call 999 after a seizure lasts more than 5 minutes. | Sourced | UK/NHS-specific source; do not generalize to other jurisdictions. |
| The app disclaims review/endorsement/affiliation by medical professionals, organizations, or health authorities. | Sourced from current product copy | Accurately describes the current disclaimer, not the validity of the guidance. |
| Profile-selected country can safely determine a threshold. | Unresolved | Requires source mapping, qualified review, product requirements, and owner decisions. |

## Gated workstream

Tasks below select no architecture and close no clinical, product, or release gate. No product implementation is authorized by this concept record.
