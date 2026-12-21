# December flagship design review

Impeccable and the Brand Building Architect Awwwards Inspired Design Audit guided the critique. Screens were reviewed on a running Next.js build at 1440 × 900 and 390 × 844. Browser checks also covered 768 × 1024 and 320 × 640.

| Priority | Observation in the earlier build | Revision | Retest |
|---|---|---|---|
| High | The phone clipped the third service tab and the chooser occupied most of the viewport. | Keep all three tabs in view. Use a compact, two-row booking chooser with the services and street shown for each branch. | Both locales fit at 320px and above. Keyboard selection, Escape, focus return and the correct Fresha destinations were checked. |
| High | The opening motion hid the navigation and calls to action temporarily. The same fade effect repeated as visitors scrolled. | Keep the controls visible. Concentrate the entrance on the silk and wordmark, then use subtle movement within the editorial images. | Rendered on desktop and phone. Reduced motion leaves the hero static. |
| Medium | Two equal colour panels gave different parts of the business the same visual treatment. The introduction repeated the pitch before visitors could act. | Pair beauty with a hair texture study and Al Nada’s spa with travertine and water. Give the photographs different proportions and use quieter text beneath. | Both images were decoded after scrolling to them. Both chapter links opened their intended service tabs. |
| Medium | The mobile menu felt like a partial dropdown and the header had to fit three controls. The booking options repeated arrows and details. | Give mobile navigation a full-screen overlay with large section links, a language switch and a booking action. The control morphs into a close icon. | Tested opening and closing, Escape, keyboard focus, language switching, section links and the transition into booking at 390 × 844, 320 × 640 and 667 × 375. |

The new copy draws on the project brief and public review themes. The generated images serve as material studies for the concept. Actual branch, treatment and staff photography still needs client approval. The project is suitable for presentation and review. Physical devices, Safari, and completing a Fresha reservation were outside this test pass.

The motion pass verified the WebGL shader with Chromium's software renderer. The canvas drew, responded to pointer movement, paused offscreen, and returned to the still image after simulated context loss. Touch and reduced-motion states, navigation, both languages and booking dialog dismissal were checked in Chromium. Physical GPU performance was not measured.

## Mobile hero and link polish

| Priority | Observation | Revision | Retest |
|---|---|---|---|
| High | At 462 × 900, the hero copy started below the midpoint and the introduction began near the fold. | Shorten the mobile hero and let the hero actions and scroll cue sit in the same layout flow. | The hero ends at 690px instead of 780px at this viewport. Both locales show the intro heading at 320 × 640. At 667 × 375 the main actions remain in view. |
| Medium | Team and review links read as small labels suspended above disconnected rules. | Use a shared text-link treatment with aligned end arrows, 48px targets, and a single column on narrow phones. | Checked at 320–1440px across English and Arabic. Link direction, keyboard focus, and Fresha branch destinations passed. |

The polished build passed the silk-to-gallery swipe, service-tab, booking-dialog, and reduced-motion checks in Chromium. Impeccable’s native context launcher was unavailable in the sandbox, so the review used its polish playbook and direct browser captures.

## Client review build

| Observation | Revision | Evidence |
|---|---|---|
| Every device downloaded the same 339 KB gallery pair. | Responsive WebP sources use three sizes with JPEG fallbacks. | The 390px DPR 2 profile loaded 147 KB. The 1440px DPR 1 profile loaded 97 KB. These are combined gallery image sizes, measured from a cold page load. |
| The local preview was tied to the workspace. | The client preview ZIP contains the static English and Arabic routes and their assets. | Served the export over a static HTTP server and tested the language switch, spa tab, and Fresha chooser in Chromium. |

The review export is suitable for a concept presentation. The generated material studies, branch details, and launch terms remain subject to client sign-off as described in the brief.
