Paths in this file are relative to plugins/ui-master/skills/ui-master/.

# Third-party notices

ui-master is MIT-licensed (see `LICENSE`, Copyright (c) 2026 networklal); that licence covers ui-master's own work, and third-party portions keep their own licences, listed in this file. It adapts ideas and some text from the sources below. Every reference file that adapts a source names it in its first lines and says it was changed by ui-master (2026-12). This file covers SKILL.md, every file in references/, scripts/*.mjs and the test fixtures under scripts/fixtures/ (which include stock shadcn/ui component code). `scripts/check.mjs` names a source for each rule id (Hallmark, taste-skill, Unslop, Vercel guidelines, XIAS, WCAG, Apple HIG, ui-ux-pro-max, huashu-design or ui-master); the rows below cover those sources as ideas and rule names.

Licences were checked on 2026-12-07 and rechecked on 2026-12-08 against each upstream LICENSE file. Each row below gives the licence found and the pinned commit; sources with no clear licence file are used for ideas only.

## Sources used

| Source | Licence | Pin | Used in | What was used |
|---|---|---|---|---|
| Unslop, heydamir/unslop, by Damir Sokolovsky | CC BY 4.0 | 8091f22aaf303843caf45528541f746b4767e3de @8091f22, licence rechecked 2026-12-08 | direction.md, tokens-color.md, type-layout.md, content.md, stack-next-shadcn.md, SKILL.md | Rewritten in ui-master's words (type-scale, tracking and easing numbers kept as data): the 5-line Direction, banned character words, heavy/light/none triage, pass order idea, honesty and copy rules, spacing and type numbers, data-viz hierarchy |
| Hallmark, Nutlope/hallmark (skills/hallmark) | MIT | 04977e15f3dfd6ee4b74c887dac3eb52665d6c92 @04977e1, licence rechecked 2026-12-08 | check.md, tokens-color.md, type-layout.md, content.md, SKILL.md | Floor/Reflex/WARN tiers, waiver rule (24-char reason, no reuse), gate thresholds (7a, 22, 23, 26a, 34, 58, 67, 79), dark-mode re-derivation table, Persuade budgets from craft.md and layout.md; adapted |
| Impeccable, pbakaus/impeccable | Apache-2.0, Copyright 2025 Paul Bakaus | b6e1e04ed0b3b9ec870663eeba4d5a5de7d93b3b @b6e1e04, licence rechecked 2026-12-08 | direction.md, type-layout.md, SKILL.md | Surface modes (reference/mode-persuade.md, mode-operate.md, mode-read.md) and craft-floor numbers (measure, display max, tracking floor), restated. Changed by ui-master 2026-12 |
| taste-skill, Leonxlnx/taste-skill | MIT | 952435f63acece7d2fcb4b4d3c1786c1c43603e0 @952435f, licence rechecked 2026-12-08 | content.md, check.md | Honesty rules (`data-assumed`, no invented proof, `.example` contacts), default-cast names, copy-lint idea; adapted |
| frontend-design, anthropics/claude-plugins-official plugins/frontend-design | Apache-2.0 (no copyright holder named; appendix unfilled) | anthropics/claude-plugins-official @916f9de (plugin v1.1.1), licence rechecked 2026-12-08 | direction.md, content.md, type-layout.md, SKILL.md | "Commit to a direction" stance, ground in the subject, plan-vs-brief default test, the list of generated looks, writing guidance; restated. Changed by ui-master 2026-12 |
| Author's earlier web-design skill (unpublished) | MIT, Copyright (c) 2026 networklal | unpublished | tokens-color.md, stack-next-shadcn.md | Colour roles, brand stroke vs fill, glare test, second-ramp rules, chroma by area, propagation rule, reveals fail open; adapted |
| shadcn/ui, shadcn-ui/ui | MIT, Copyright (c) 2023 shadcn | @c666d3c, licence rechecked 2026-12-08 | stack-next-shadcn.md, scripts/fixtures/shadcn-stock/components/ui/*.tsx (stock base-nova registry output, unmodified, test fixtures) | Variable names, `@theme inline` mapping, next-themes provider setup from the "Tailwind v4", "Theming" and "Dark mode / Next.js" docs; adapted |
| meodai/skill.color-expert | CC BY 4.0 (SKILL.md, README, INDEX only) | @5bf7c77, licence rechecked 2026-12-08 (CC BY 4.0 at that SHA) | tokens-color.md | Ideas rewritten, no text: OKLCH by task, reduce chroma instead of clipping, CSS Color 4/5, grayscale ramp test. Nothing from its source-derived references |
| Unslop | CC BY 4.0 | 8091f22aaf303843caf45528541f746b4767e3de @8091f22, licence rechecked 2026-12-08 | audit.md, slop-catalogue.md, motion.md | skills/unslop/SKILL.md: heavy/light/none triage, keep-or-replace, pass order and its reasons, screenshot rebuilt as static HTML; references/signs.md: ideas of tell categories; references/motion.md: the easing value, kept as data. Rewritten in own words, no text; 0 six-word overlaps. Credit in the CC section below |
| Hallmark, Nutlope/hallmark | MIT, Copyright (c) 2026 Hallmark contributors | 04977e15f3dfd6ee4b74c887dac3eb52665d6c92 @04977e1, licence rechecked 2026-12-08 | audit.md, slop-catalogue.md, a11y.md, motion.md | references/redesign.md (record before, kept after, four-line read, dropped-with-reason, Before/After block); references/gates.md sections 1, 4, 5 and gates 33, 40, 62, F21, F23 (tier model, judged clauses, F-checks); references/craft.md section 5 and microinteractions.md (durations, exit ratio, stagger caps, loop and focus-ring rules); adapted |
| Impeccable, pbakaus/impeccable | Apache-2.0, Copyright 2025 Paul Bakaus | b6e1e04ed0b3b9ec870663eeba4d5a5de7d93b3b @b6e1e04, licence rechecked 2026-12-08 | audit.md, a11y.md, critique.md, motion.md | skill/reference/audit.md (systemic patterns, positive findings, verify before reporting; drag and reduced-motion ideas), critique.md (isolated assessor, DEGRADED banner, design-specificity test; detector and server steps removed), animate.md (timing bands, hover-child rule, reduced-motion stance). Adapted and restated; changed by ui-master 2026-12; NOTICE attributions carried in the section below |
| taste-skill, Leonxlnx/taste-skill | MIT, Copyright (c) 2026 Leonxlnx | 952435f63acece7d2fcb4b4d3c1786c1c43603e0 @952435f, licence rechecked 2026-12-08 | slop-catalogue.md, a11y.md, motion.md | Copy-lint idea; SKILL.md "Keyboard and head" checks; references/motion.md one-line purpose per motion, fine-pointer-only hover; adapted |
| author's earlier unpublished web-design skill | MIT, Copyright (c) 2026 networklal | unpublished | a11y.md | Focus ring offset, drawer Escape and focus trap, tab-through test; adapted |
| Emil Kowalski skills, emilkowalski/skills | MIT, Copyright (c) 2026 Emil Kowalski | @f2a50de, licence rechecked 2026-12-08 (MIT, Copyright (c) 2026 Emil Kowalski) | motion.md, critique.md | Ideas only, no text: frequency-first ladder, interruptible transitions, Before/After/Why table. |
| XIAS and Community-Access/accessibility-agents | MIT | XIAS plugin87/ux-ui-agent-skills @d0ee2fa; Community-Access @a538edc; licence rechecked 2026-12-08 (both MIT) | a11y.md, critique.md | Ideas only: an a11y failure is Critical, contrast checked in every state |
| Motion (motiondivision) and GSAP skills | MIT (Motion); GSAP skills per their repo (MIT) | Motion @00dc9a0; GSAP skills @aed9cfd; licence rechecked 2026-12-08 | motion.md | API names only (MotionConfig reducedMotion, useReducedMotion, gsap.matchMedia, useGSAP); no text |
| WCAG 2.2, W3C | W3C Recommendation | n/a | a11y.md | Success criterion numbers, names and levels only |

## Creative Commons credits (CC BY 4.0)

- **Unslop** by Damir Sokolovsky (https://x.com/heydamir), https://github.com/heydamir/unslop, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). The licence's disclaimer of warranties (section 5) applies. Changes made: ideas and rules restated in new words, merged with other sources, reorganised into ui-master's references and lint rule ids. Rewritten in ui-master's words; a few technical values kept as data: the type scale sizes and line heights and the tracking steps (type-layout.md), and the ease-out-quint curve `cubic-bezier(0.22, 1, 0.36, 1)` (stack-next-shadcn.md, motion.md). Only short common phrases (5 words or fewer) still match the source.
- **color-expert** by meodai, https://github.com/meodai/skill.color-expert, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). The licence's disclaimer of warranties (section 5) applies. Changes made: ideas restated in new words in tokens-color.md; no text copied.

## Impeccable NOTICE attributions

Impeccable's NOTICE.md carries these attributions. ui-master uses none of the files they cover, and repeats them as Apache-2.0 section 4(d) asks:

- `skill/reference/ios.md` and `android.md` are distilled from ehmo's platform-design-skills (https://github.com/ehmo/platform-design-skills, MIT, author ehmo). Not used by ui-master.
- Albert Sans and Alumni Sans fonts (SIL OFL 1.1) and DuckDuckGo autoconsent rules (MPL-2.0) in Impeccable's browser extension. Not used by ui-master.

## Ideas consulted, no text used

- Vercel web-design-guidelines (vercel-labs/agent-skills): no LICENSE file found; @5a37a63, licence rechecked 2026-12-08 (README says MIT, still no LICENSE file). Ideas: safe-area insets, `touch-action`, overscroll, curly quotes and ellipsis, `tabular-nums`, focus and zoom rules.
- apple-design-skill HIG text (Apple's): not used. Hierarchy and restraint ideas only. dickwu/apple-design-skill @f3379ac, licence rechecked 2026-12-08 (MIT, original work only).
- ui-ux-pro-max (upstream nextlevelbuilder/ui-ux-pro-max-skill, MIT; a local copy was consulted, upstream HEAD on 2026-12-17 was @b8120d2): ideas only (emoji icons, contrast, 44px touch targets). No CSV, script or reference text.
- huashu-design (alchaincyf/huashu-design, MIT since 2026-05-14; @40db379, licence rechecked 2026-12-08): fix-the-worst-3 loop and image source chain, as ideas.
- Magic UI (MIT; magicuidesign/magicui @2ef6969, licence rechecked 2026-12-08): View Transitions theme-toggle idea. ECC accessibility (upstream affaan-m/everything-claude-code, MIT; local plugin copy 2.2.3 consulted, upstream HEAD on 2026-12-17 was @212717e): reflow at 400% zoom idea. XIAS and Community-Access (MIT): cited as rule sources in `scripts/check.mjs` (rule-source labels); no text.
- Tailwind CSS docs and next-themes docs: API names only.

## MIT License text

Applies to Hallmark (Copyright (c) 2026 Hallmark contributors), taste-skill (Copyright (c) 2026 Leonxlnx), Emil Kowalski skills (Copyright (c) 2026 Emil Kowalski), shadcn/ui (Copyright (c) 2023 shadcn) and author's earlier unpublished web-design skill (Copyright (c) 2026 networklal):

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:
    
    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.
    
    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.

## Apache License 2.0 text

Applies to Impeccable (Copyright 2025 Paul Bakaus) and frontend-design (Anthropic; no copyright line in its LICENSE). Full text from Impeccable's LICENSE at b6e1e04:

                                     Apache License
                               Version 2.0, January 2004
                            http://www.apache.org/licenses/
    
       TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION
    
       1. Definitions.
    
          "License" shall mean the terms and conditions for use, reproduction,
          and distribution as defined by Sections 1 through 9 of this document.
    
          "Licensor" shall mean the copyright owner or entity authorized by
          the copyright owner that is granting the License.
    
          "Legal Entity" shall mean the union of the acting entity and all
          other entities that control, are controlled by, or are under common
          control with that entity. For the purposes of this definition,
          "control" means (i) the power, direct or indirect, to cause the
          direction or management of such entity, whether by contract or
          otherwise, or (ii) ownership of fifty percent (50%) or more of the
          outstanding shares, or (iii) beneficial ownership of such entity.
    
          "You" (or "Your") shall mean an individual or Legal Entity
          exercising permissions granted by this License.
    
          "Source" form shall mean the preferred form for making modifications,
          including but not limited to software source code, documentation
          source, and configuration files.
    
          "Object" form shall mean any form resulting from mechanical
          transformation or translation of a Source form, including but
          not limited to compiled object code, generated documentation,
          and conversions to other media types.
    
          "Work" shall mean the work of authorship, whether in Source or
          Object form, made available under the License, as indicated by a
          copyright notice that is included in or attached to the work
          (an example is provided in the Appendix below).
    
          "Derivative Works" shall mean any work, whether in Source or Object
          form, that is based on (or derived from) the Work and for which the
          editorial revisions, annotations, elaborations, or other modifications
          represent, as a whole, an original work of authorship. For the purposes
          of this License, Derivative Works shall not include works that remain
          separable from, or merely link (or bind by name) to the interfaces of,
          the Work and Derivative Works thereof.
    
          "Contribution" shall mean any work of authorship, including
          the original version of the Work and any modifications or additions
          to that Work or Derivative Works thereof, that is intentionally
          submitted to the Licensor for inclusion in the Work by the copyright
          owner or by an individual or Legal Entity authorized to submit on
          behalf of the copyright owner. For the purposes of this definition,
          "submitted" means any form of electronic, verbal, or written
          communication sent to the Licensor or its representatives, including
          but not limited to communication on electronic mailing lists, source
          code control systems, and issue tracking systems that are managed by,
          or on behalf of, the Licensor for the purpose of discussing and
          improving the Work, but excluding communication that is conspicuously
          marked or otherwise designated in writing by the copyright owner as
          "Not a Contribution."
    
          "Contributor" shall mean Licensor and any individual or Legal Entity
          on behalf of whom a Contribution has been received by Licensor and
          subsequently incorporated within the Work.
    
       2. Grant of Copyright License. Subject to the terms and conditions of
          this License, each Contributor hereby grants to You a perpetual,
          worldwide, non-exclusive, no-charge, royalty-free, irrevocable
          copyright license to reproduce, prepare Derivative Works of,
          publicly display, publicly perform, sublicense, and distribute the
          Work and such Derivative Works in Source or Object form.
    
       3. Grant of Patent License. Subject to the terms and conditions of
          this License, each Contributor hereby grants to You a perpetual,
          worldwide, non-exclusive, no-charge, royalty-free, irrevocable
          (except as stated in this section) patent license to make, have made,
          use, offer to sell, sell, import, and otherwise transfer the Work,
          where such license applies only to those patent claims licensable
          by such Contributor that are necessarily infringed by their
          Contribution(s) alone or by combination of their Contribution(s)
          with the Work to which such Contribution(s) was submitted. If You
          institute patent litigation against any entity (including a
          cross-claim or counterclaim in a lawsuit) alleging that the Work
          or a Contribution incorporated within the Work constitutes direct
          or contributory patent infringement, then any patent licenses
          granted to You under this License for that Work shall terminate
          as of the date such litigation is filed.
    
       4. Redistribution. You may reproduce and distribute copies of the
          Work or Derivative Works thereof in any medium, with or without
          modifications, and in Source or Object form, provided that You
          meet the following conditions:
    
          (a) You must give any other recipients of the Work or
              Derivative Works a copy of this License; and
    
          (b) You must cause any modified files to carry prominent notices
              stating that You changed the files; and
    
          (c) You must retain, in the Source form of any Derivative Works
              that You distribute, all copyright, patent, trademark, and
              attribution notices from the Source form of the Work,
              excluding those notices that do not pertain to any part of
              the Derivative Works; and
    
          (d) If the Work includes a "NOTICE" text file as part of its
              distribution, then any Derivative Works that You distribute must
              include a readable copy of the attribution notices contained
              within such NOTICE file, excluding those notices that do not
              pertain to any part of the Derivative Works, in at least one
              of the following places: within a NOTICE text file distributed
              as part of the Derivative Works; within the Source form or
              documentation, if provided along with the Derivative Works; or,
              within a display generated by the Derivative Works, if and
              wherever such third-party notices normally appear. The contents
              of the NOTICE file are for informational purposes only and
              do not modify the License. You may add Your own attribution
              notices within Derivative Works that You distribute, alongside
              or as an addendum to the NOTICE text from the Work, provided
              that such additional attribution notices cannot be construed
              as modifying the License.
    
          You may add Your own copyright statement to Your modifications and
          may provide additional or different license terms and conditions
          for use, reproduction, or distribution of Your modifications, or
          for any such Derivative Works as a whole, provided Your use,
          reproduction, and distribution of the Work otherwise complies with
          the conditions stated in this License.
    
       5. Submission of Contributions. Unless You explicitly state otherwise,
          any Contribution intentionally submitted for inclusion in the Work
          by You to the Licensor shall be under the terms and conditions of
          this License, without any additional terms or conditions.
          Notwithstanding the above, nothing herein shall supersede or modify
          the terms of any separate license agreement you may have executed
          with Licensor regarding such Contributions.
    
       6. Trademarks. This License does not grant permission to use the trade
          names, trademarks, service marks, or product names of the Licensor,
          except as required for reasonable and customary use in describing the
          origin of the Work and reproducing the content of the NOTICE file.
    
       7. Disclaimer of Warranty. Unless required by applicable law or
          agreed to in writing, Licensor provides the Work (and each
          Contributor provides its Contributions) on an "AS IS" BASIS,
          WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
          implied, including, without limitation, any warranties or conditions
          of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
          PARTICULAR PURPOSE. You are solely responsible for determining the
          appropriateness of using or redistributing the Work and assume any
          risks associated with Your exercise of permissions under this License.
    
       8. Limitation of Liability. In no event and under no legal theory,
          whether in tort (including negligence), contract, or otherwise,
          unless required by applicable law (such as deliberate and grossly
          negligent acts) or agreed to in writing, shall any Contributor be
          liable to You for damages, including any direct, indirect, special,
          incidental, or consequential damages of any character arising as a
          result of this License or out of the use or inability to use the
          Work (including but not limited to damages for loss of goodwill,
          work stoppage, computer failure or malfunction, or any and all
          other commercial damages or losses), even if such Contributor
          has been advised of the possibility of such damages.
    
       9. Accepting Warranty or Additional Liability. While redistributing
          the Work or Derivative Works thereof, You may choose to offer,
          and charge a fee for, acceptance of support, warranty, indemnity,
          or other liability obligations and/or rights consistent with this
          License. However, in accepting such obligations, You may act only
          on Your own behalf and on Your sole responsibility, not on behalf
          of any other Contributor, and only if You agree to indemnify,
          defend, and hold each Contributor harmless for any liability
          incurred by, or claims asserted against, such Contributor by reason
          of your accepting any such warranty or additional liability.
    
       END OF TERMS AND CONDITIONS
