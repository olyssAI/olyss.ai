# Implementation and visual review

## Catalogue and selectors

The public catalogue lists Vision, Reception, Reach and Custom AI services. Dispatch remains available through the original URL. The latest desktop and mobile checks covered 15 routes across 13 viewport sizes in Chrome. The catalogue test exercises keyboard selection, typing to jump to an option, outside dismissal, phone sheets, store source and product changes, AI assistant comparisons, undoing an example edit, and a mocked custom project enquiry. The graph uses simulated mention rates and the edit preview never changes historical results.

Review captures include the [catalogue](qa/_refined/smcatalogue.png), [Reach](qa/_refined/smreach.png), [services](qa/_refined/smservice.png), [desktop menu](qa/_refined/smpickIndustry.png) and [mobile sheet](qa/_refined/smmobileMenu.png).

## Intelligence module refinement

The current implementation retains the original shell, navigation, typography, core artwork, waveform, robot, activity sheet and responsive breakpoints. The approved files remain unchanged. The previous comparison and measurements below document the initial build. The new brief changes the content and interactive layouts in those references. The old pickup-specific checks no longer describe the default states.

The revised desktop and phone captures are under [qa/_refined](qa/_refined). The desktop comparisons used 1536 × 1024 and the phone comparisons used 390 × 844. The new workspace splits the camera and profile on desktop. At phone widths the industry and workspace selectors sit above the camera and the profile follows it. Review caught a hidden phone scrubber, excessive tab wrapping and an undersized warehouse rendering. Those issues have been corrected.

- Production Next build, strict TypeScript checks and eight automated model and adapter tests passed. The scenario tests cover all 64 step configurations in each branch of all five workflows, including blocked actions after a missing dependency or rejected approval.
- Chrome 159 exercised the five homepage scenarios, seven industries, six café stages, order and loyalty recalculation, campaign permissions, all reporting periods, seven call samples, six agents, five workflow simulations and five robotics simulations. The scenario test guards against unexpected POST requests. The original pickup and retail interactions remain available through secondary links.
- Normal-speed playback tests verified the progressive café reveal and pause behavior, modal pause and resume during agent actions, finance approval, Canvas waveform drawing, projected vehicle motion and robot placement. The warehouse test also checks that the rendered scene spans the viewer.
- The responsive check covered 13 routes at 13 viewport sizes. Chrome accessibility checks inspected control names, main landmarks and primary headings at 390 and 1536 pixels. Local preview tests covered unavailable providers and contact form fallbacks.
- An illustrative local performance run measured LCP of 688 ms on the phone viewport and 1084 ms on desktop, CLS of zero and longest sampled interactions of 24 ms and 40 ms respectively. These are local observations.
- All customers, business records, recommendations and campaigns are fictional. The camera uses simulated stills and overlays. The arm and warehouse are projected geometry. The live integrations and cross-browser limitations under Release dependencies still apply.

## Initial build archive

The site includes the session intro, full homepage, six-choice launcher, five working modules, four industry examples, three concepts and their detail pages, contextual enquiry, privacy information and a branded 404. Direct links, anchors, query selections, sample failures, keyboard-operable controls and mobile navigation use the same components as the comparison build.

## Initial comparisons

All 16 reference PNGs and both PDFs passed the supplied integrity check. The homepage PDF and all 18 walkthrough pages were inspected. The original images, PDFs and manifest are unchanged. The capture helper now passes the URL string to Playwright through .href because the installed driver rejected URL objects.

Repeated captures used Chrome 159.0.8154.58 on Windows, DPR 1. The approved positions and content checks passed for all 18 cases. The largest measured landmark drift was 2 CSS pixels. All six desktop home rectangles matched. The production full-page capture measured 1536 × 3488. The phone cases used 390 × 844. The manual pass compared the assembled page, individual views and the Difference overlays. Corrections included headline width and wrap, rail spacing, artwork alignment, queue edges, message wrapping and product type.

[Open the local comparison sheet](qa/_captures/index.html) or [inspect the measurements](qa/_captures/results.json). Both regenerate with the command in README.md. The implementation captures are review material and have not been promoted to approved baselines.

The result is a close reconstruction. Letter spacing, weight, icon outlines, material highlights and antialiasing still differ in places. The launcher preview links to the full viewer and omits the inactive mock player. The small camera player uses an enlargement affordance to reach the complete controls. The physical scrubber starts at detection time zero so its position agrees with playback. See [the asset ledger](ASSETS.md) for source details.

## Initial checks run

- Production Next build, strict TypeScript, compiler-based unused-code lint and six Node tests passed. ESLint was unavailable in the offline package set.
- Normal production Chrome tested the intro, replay, pause, resume, launcher focus, camera seek, overlays, expanded view, matched and conflicting tickets, all four automation configurations, sample controls, text appointment choices, sorting controls, industry changes, thresholds 5 and 6, retail routing, filters, concept links, history, activity sheet focus restoration, reduced motion and 404 response codes.
- The credential-free preview tested blocked storage, microphone avoidance, Unicode, limits, honeypot, cross-origin rejection, unavailable delivery and copy fallback. Browser mocks covered slow response, double submission, failure, retry and acknowledgement. In-memory server tests checked the signed webhook and concurrency guard, provider rejection, the voice handshake configuration, quota and scheduled hangup. No actual enquiry, call, booking or customer message was sent.
- The viewport pass checked 13 routes for page overflow, control bounds and primary headings at 1920 × 1080, 1536 × 1024, 1440 × 900, 1366 × 768, 1280 × 800, 1024 × 768, 768 × 1024, 430 × 932, 390 × 844, 375 × 812, 360 × 800, 320 × 568 and 844 × 390. Chrome accessibility-tree checks found one main landmark and one primary heading on each tested route, and accessible names on the inspected control roles at desktop and phone sizes. This covers selected checks only.
- In one unthrottled local production Chrome run, the 390 px view recorded LCP 632 ms, CLS 0 and a longest observed interaction of 24 ms. The 1536 px view recorded LCP 660 ms, CLS 0 and 40 ms. The interactions were Run and Pause. Real visitor INP and performance on mobile networks remain unmeasured.

## Release dependencies

- Set the HTTPS origin, webhook URL and shared secret, and confirm durable deduplication and acceptance semantics at the receiver. Configure trusted proxy headers, global abuse limits and the actual privacy contact, processor, retention and hosting disclosures. The preview has no live delivery destination.
- The optional voice connection requires an enabled model and server credentials. Test permission denial, audio quality, reconnect and timeout with a staging provider. The sample depends on device speech availability. When unavailable the timed transcript remains usable.
- The kit contained no original camera footage, audio master or mesh files. The camera uses timed overlays on isolated stills. The processor uses the approved rendered poster with animated lighting. Robot playback switches from the reference pose to an original projected SVG mechanism with linked geometry. Its appearance differs from the initial photorealistic lab.
- Firefox failed to initialize its profile and headless compositor on repeated attempts. The installed WebKit build rejected the Playwright Page.overrideSetting command. Matching browsers could not be downloaded in this environment. Verify current Firefox, Safari and physical touch devices, including keyboard safe areas, before release. No public deployment was performed.
