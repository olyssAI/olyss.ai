# Olyss — Intelligence Operating System

**Final design · Concept 02 · Implementation brief for Codex · 16 December 2026**

> Build the complete Olyss website in this repository. Treat the supplied screens as approved artwork. Read this entire file, in sections if the viewer truncates it. Inspect the actual references at native resolution, then implement, run, test and refine the site. Deliver working routes, responsive components, animated demos, accessible controls and a verified enquiry flow. Continue past planning and scaffolding. Preserve the name **Olyss** everywhere.

**Jump to a section**

[1. Start and references](#olyss-start) · [2. Technology](#olyss-technology) · [3. Visual system](#olyss-design) · [4. Homepage](#olyss-home) · [5. Five modules](#olyss-modules) · [6. Products and contact](#olyss-products) · [7. Mobile and tablet](#olyss-responsive) · [8. Motion and assets](#olyss-motion) · [9. Production quality](#olyss-production) · [10. Verification](#olyss-qa)

<a id="olyss-start"></a>

## 1. What to build

A business owner should be able to watch a café order move from a camera to an order record and then to a customer message. Each visible stage opens its own working demonstration. A visitor can also try a voice receptionist, inspect a parcel-sorting simulation, explore product concepts and start an enquiry with that context already selected.

Keep the approved white operating-system interface, the broken-ring Olyss mark, black typography, electric-blue glass processor, fine circuitry, compact timestamped log and five-position dock. The interface should explain the company through tasks a business owner recognises.

**Homepage headline**

> Intelligence.  
> Connected to everything.

The wordmark, the physical appearance of the glass core, the two desktop headline lines, the café scene and the placement of the activity log are the most important fidelity checks. Keep all elements in the same visual hierarchy. Do not substitute a dark cyber dashboard, full-screen video, gradient hero, decorative cards, floating chat widget, device frame or new marketing sections.

### Start here

1. Read applicable repository instructions and inspect the existing stack and assets. Preserve unrelated work. Use the existing project where possible. For a new project, initialise in the working directory without overwriting this kit. Keep one package manager.
2. Open [the full homepage](references/review/Olyss-Homepage.pdf) and [the linked walkthrough](references/review/Olyss-Intelligence-OS-Design.pdf). The first shows the full **1536 × 3488** composition. The second gives the behaviour behind each view. Its page index, blue-grey reviewer notes, Previous, Next, page numbers and design notes stay out of the website.
3. Open every PNG in the map below. Read the desktop references at **1536 × 1024 CSS pixels, DPR 1**, then inspect the three individual phone views. Keep references outside the site's public assets and production bundle. If the Markdown arrived alone, place the contents of the companion `Olyss-OS-Screens.zip` in `references/screens/` and the two named PDFs in `references/review/`, or use the complete Codex kit. Search the workspace for matching filenames first.
4. Build the shared shell and homepage first. Compare it to frame 02 before propagating styles to other pages. Continue through every remaining route, responsive layout, integration and verification step. Resolve differences during implementation. Document anything that cannot be reproduced from the supplied materials.
5. Treat the PNG as the authority for each shown screen, the long PDF as the authority for section order, and this brief as the authority for interaction and missing states. Layout values below are calibration targets. If a value conflicts with the visible artwork, measure the artwork. Do not render full screenshots as website surfaces, hide controls under screenshots or recreate PDF hotspots instead of functionality.

### Reference map

| Frame | Live destination or state | How to use it |
|---|---|---|
| [01 · Opening](references/screens/01-Opening-sequence.png) | First eligible visit to `/` | Ready state before the transition |
| [02 · System](references/screens/02-Homepage.png) | `/` | First viewport, populated demo preview |
| [03 · Launcher](references/screens/03-Module-launcher.png) | `/modules` | Vision preview selected |
| [04 · Vision](references/screens/04-Computer-vision.png) | `/modules/vision` | Café detection at 00:08 |
| [05 · Agents](references/screens/05-Autonomous-agents.png) | `/modules/agents` | Matched ticket |
| [06 · Automation](references/screens/06-Business-automation.png) | `/modules/automation` | Both outputs enabled |
| [07 · Voice](references/screens/07-Voice-intelligence.png) | `/modules/voice` | Sample paused at 00:08 |
| [08 · Physical AI](references/screens/08-Physical-AI.png) | `/modules/physical-ai` | Parcel on table, route planned |
| [09 · Industry examples](references/screens/09-Industry-use-cases.png) | `/?industry=retail#use-cases` | Homepage scroll position, Retail selected |
| [10 · Products](references/screens/10-Product-catalogue.png) | `/products` | All filter, three concepts, dock |
| [11 · Counter](references/screens/11-Olyss-Counter.png) | `/products/counter` | Café example |
| [12 · Reception](references/screens/12-Olyss-Reception.png) | `/products/reception` | Booking example |
| [13 · Dispatch](references/screens/13-Olyss-Dispatch.png) | `/products/dispatch` | Logistics example |
| [14 · Studio and footer](references/screens/14-Studio-and-footer.png) | `/#about` | Homepage closing section |
| [15 · Enquiry](references/screens/15-Project-enquiry.png) | `/contact?context=cafe-pickup` | Editable starting point |
| [16 · Mobile](references/screens/16-Mobile-experience.png) | `/`, `/modules/vision`, Activity sheet | Three separate phone states |

Also implement `/#products`, a simple `/privacy` page linked from the form, and a branded missing-page state with a way home. Use the same header and typography for those supporting states. Keep the canonical URLs free of example selections and test parameters. Real links must survive a refresh, direct entry, Back and Forward.

<a id="olyss-technology"></a>

## 2. Technical direction

| Concern | Decision for a new build |
|---|---|
| Application | Next.js App Router, React, strict TypeScript, Node.js LTS supported by the selected Next.js release. Use a single locked set of stable, compatible packages. |
| Rendering | Render indexable headings, route copy, product lists and navigation on the server. Use client components for the demo timeline, players, sheet, menu, form and 3D scenes. |
| Styling | CSS Modules plus global CSS custom properties, grid, flexbox, container queries and fluid sizes. Tailwind is acceptable in an existing project if its defaults are reset to match these references. |
| Fonts | Self-host Inter, DM Sans and DM Mono with `next/font/local` or equivalent. If using font packages, bundle the files and licences. Avoid a runtime Google Fonts dependency. |
| Motion | Motion for React for transitions, SVG strokes for connections, CSS for small state changes. Use one animation clock per active demo. Do not install multiple animation libraries for the same task. |
| Visuals | SVG for icons, labels, connection paths and the vision overlay. Canvas 2D for the waveform. Three.js with React Three Fiber and optional Drei helpers for actual geometry where needed. Load 3D only near the relevant scene. |
| Media | Local optimised posters, HTML video with inline playback, local audio and timed text. Use Web Audio for amplitude analysis after a user action. |
| State | A typed reducer or small client store in the persistent layout. Keep a module's playback separate from the current route, active industry, activity history and enquiry context. |
| Validation | Shared Zod schemas. Server route handlers for enquiry submission and optional voice sessions. Keep credentials server-side. |
| Verification | Type checking, lint, unit tests for state transitions, Playwright across Chromium, Firefox and WebKit, accessibility checks and manual visual review. |

Fit the project structure to the repository. A suitable module split follows.

```text
src/app/
  layout.tsx                       shared header and demo provider
  page.tsx                         complete long homepage
  modules/page.tsx                 launcher
  modules/[slug]/page.tsx          five allowlisted modules
  products/page.tsx                catalogue
  products/[slug]/page.tsx         three product concepts
  contact/page.tsx                 contextual enquiry
  privacy/page.tsx
  not-found.tsx
  api/enquiries/route.ts
  api/voice/session/route.ts
src/components/
  shell/                           wordmark, header, dock, mobile menu, sheet
  system/                          boot, core, connectors, activity log
  demos/                           vision, agents, automation, voice, physical
  home/                            industry switcher, previews, process, footer
  products/                        list, detail and event rows
  contact/                         form, context picker and status
src/content/                       route labels, copy, products, scenarios
src/lib/                           reducer, timing, schemas, provider adapters
src/styles/                        fonts, tokens, responsive rules
public/media/                      licensed or original production assets only
references/                        approved review materials, never served
qa/                                visual review tools, never served
tests/                             behaviour, integration and browser coverage
```

Keep data for the café order, each product and each module in one place. Use the same data for its launcher preview, desktop stage, mobile sheet, summary and form starting point. Unknown slugs return a real 404. Do not ship hidden alternative themes, a CMS, login, admin controls or a design editor.

<a id="olyss-design"></a>

## 3. Visual system and geometry

### Palette

```css
:root {
  color-scheme: light;
  --paper: #FFFFFF;
  --arctic: #F4F7FA;
  --carbon: #101318;
  --electric: #164BFF;
  --lime: #B9F641;
  --steel: #A5AFBC;
  --body-muted: #586277;
  --hairline: #CFD7E3;
  --selected: #EAF0FF;
  --gutter: clamp(1.25rem, 3.125vw, 4rem);
  --header-height: clamp(4rem, 4.88vw, 5rem);
  --transition: 220ms;
  --ease: cubic-bezier(.22, 1, .36, 1);
}
```

Use white as the main paper and Arctic White for secondary bands. Carbon carries the reading hierarchy. Use Electric Blue for the final punctuation, selected controls, action buttons, focus and signal paths. Cyber Lime marks an event alongside a written status. Reserve Steel Grey for guides and fine divisions. Use the darker muted colour on readable text.

### Type and detailing

| Element | At 1536 px | Behaviour |
|---|---|---|
| Hero | Inter Bold, start at 84–88 px, line box 82–86 px, tracking about −0.055 em | Two lines. The first period is carbon. The last is blue. Calibrate the second line to end near x1068. |
| Module or product H1 | Inter Bold, 76–84 px, tracking −0.05 em | One line where space permits. Keep the blue full stop attached to the last word. |
| Section display | 48–76 px, depending on frame | Use the long-page hierarchy. Never make every section the same size. |
| Lead | DM Sans Regular, 27–30 px, 1.25 line height | Dark slate grey, natural sentence case. |
| Navigation and buttons | DM Sans Medium/Bold, 21–24 px | Match the weight and compact rectangular shapes. |
| Log | 19–21 px for event names, 15–17 px for context and time | DM Mono for times and technical labels. Preserve aligned digits. |
| Microcopy | DM Mono, 15–18 px, light tracking | Uppercase for breadcrumbs, DEMO and SIMULATION. Keep mobile labels readable. |

- Implement the exact broken horizontal ring and black `lyss` as a crisp wordmark. Prefer a supplied vector. Otherwise redraw the approved mark in SVG from the header and match the cut positions, thickness and spacing. Reuse the white split ring on the processor, cube and application icon. The accessible brand name is Olyss.
- Use 1 px separators, understated 3–5 px button radii and 6–12 px viewer radii. Use subtle grounding shadows under physical objects and small output surfaces. Keep soft blue illumination within the glass materials.
- Use a very faint 1 px dot at roughly 15–18 px intervals on the workspace only. Leave the hero text and reading surfaces clean. Use line icons with even strokes, including the reference's diagonal arrows, play triangles and replay symbol. Decorative icons are hidden from screen readers.
- Anchor the main composition to an approximately 1536 px canvas and allow a modest expansion up to about 1728 px before centring. Extend header rules and the closing blue band across the browser. Scale type and spacing fluidly. Preserve readable text and real document flow on short displays. Do not zoom the entire page to fit a viewport.

### Shared navigation

The 75 px white header has a bottom rule, the wordmark around (48, 14) at 134 × 41, centred links **System**, **Modules**, **Products** and a blue **Contact us ↗** button around (1308, 12) at 182 × 46. Keep the middle group optically centred independently of the left and right widths. Brand and System link to `/`. Modules links to `/modules`. Products links to `/products`. Contact us opens `/contact` with applicable context. Use a sticky header on long pages and give section anchors a matching scroll margin. Never duplicate the header within a section.

The lower dock belongs to the homepage demo, the five module pages and the catalogue. On the long home it scrolls away with the demo. On standalone module views it aligns with the bottom of the scene, using normal flow if the viewport is short. Its reference bounds are y932–1024. Five equal links sit above a fine baseline with short vertical dividers and a 5–6 px blue active underline. Use **01 Vision**, **02 Voice**, **03 Agents**, **04 Automation**, **05 Physical AI** in that order. Keep the active number blue, the active name bold and other numbers muted. On the catalogue, preserve the last selected module with Vision as default. Highlight Products in the header. Products is the sixth launcher choice and does not become a sixth dock tab.

Use normal links for route changes. When switching modules, keep the shell steady and transition the stage, title and log together. Set `aria-current` only on the actual destination. Restore the visitor's position on Back. Close sheets or menus with Escape and return focus to the control that opened them.

<a id="olyss-home"></a>

## 4. First visit and complete homepage

### 01 · Startup

On the first direct home visit in a session, show the sparse white dot grid, fine corner marks and centred white panel from frame 01. At the reference size the panel spans (380, 118) to (1156, 911). Place the 254 px wordmark at the top, followed by **OLYSS INTELLIGENCE SYSTEM** and **Initializing environment…**. Each row ends in a lime dot and **Online**.

| Elapsed | Change |
|---|---|
| 0–160 ms | Reveal the logo, system label and intro text. |
| 200, 380, 560, 740, 920 ms | Reveal Vision systems, Voice intelligence, Autonomous agents, Automation systems and Physical AI in sequence. |
| 0–1080 ms | Fill the 45-segment progress line left to right. |
| 1080–1240 ms | Show **System ready.** with the small **DEMO** label. |
| 1240–1500 ms | Move the mark into the header, fade out the panel and reveal the homepage. |

Provide **Skip intro** at bottom right from the first frame. Escape skips too. Mark the intro seen using guarded session storage. If storage is unavailable, proceed normally. Skip on a return, direct inner route, deep link, history restoration or reduced motion. Never block a navigation on a timer or asset. Server-render the usable page underneath. Fail open if JavaScript fails. These rows illustrate a demo sequence and carry no real service-health meaning.

### 02 · Home, above the fold

At 1536 × 1024, calibrate the following positions from the upper-left corner. Use a responsive grid and local coordinates within the stage. Avoid a page built from fixed absolute positions.

| Region | Reference bounds in px | Content |
|---|---|---|
| Hero | x44–1490, y106–405 | Approved heading at left. Right rail starts around x1267 with **OLYSS**, **INTELLIGENCE SYSTEM**, a short rule and **DEMO READY**. |
| Lead | x50, top about 291 | **Olyss builds AI that connects cameras, conversations and business software.** |
| Actions | x46, y349 | **Run demo** with play icon, 214 × 54, followed by underlined **Explore modules** at x295. |
| Workspace | x0–1266, y432–932 | Faint dots. Centre the label **Olyss** over **INTELLIGENCE SYSTEM** between two alignment marks. |
| Camera | x24, y554, 340 × 279 | Café scene, blue box around bag 042, lime dot, **CCTV · Cafe 01**, **DEMO**. |
| Input label | x383, y666, about 105 × 58 | **Vision** and **Bag detected**. |
| Processor | x515, y523, about 330 × 363 | Exploded blue assembly with a crisp white split ring on its top surface. Preserve the original scale and central location. |
| Outputs | x969, top y554 and y727, about 274 × 98 | **Order agent** with **Order #042 matched** and **Customer message** with **Your order #042 is ready.** |
| Activity log | x1266, y432, 270 × 500 | White, left rule, **Activity log** and blue **DEMO** label. Three aligned events. |
| Dock | full width, y932–1024 | Vision selected initially. |

Connect the camera, input label, core and output records with 2–3 px blue SVG paths, rounded orthogonal turns and small blue outlined endpoints. Keep connectors behind the components. Use measured port positions and `ResizeObserver` or a common scalable SVG coordinate system. At every width, lines end at the intended component edges without crossing typography.

Show the complete populated sample on first paint. **Run demo** resets and plays the guided nine-second sequence in place. It does not automatically navigate away or request access to hardware. **Explore modules** and the core open the launcher. The camera and Vision tag open Vision. The matched ticket opens Agents. The message opens Automation. Make these real, named links, available to keyboard users.

### One sample order across all views

Use a deterministic clock. Treat `042` as a string so the leading zero survives. The order is two flat whites for collection at 14:30. Distinguish the demo timestamps from the visitor's real time. Never prompt for camera access. The compact overview keeps three key events while the individual tools expose the details.

| Demo time | Display time | Action and visible change |
|---|---|---|
| 0 s | 14:28:10 | Reset the previous run, load the café preview and clear completion marks. |
| 2 s | 14:28:12 | Outline the bag. Add **Bag detected** with **Pickup counter**. |
| 3 s | 14:28:13 | Send one blue pulse from the camera through Vision to the processor. |
| 4–5 s | 14:28:14–15 | Read ticket #042 and find the order. Light the glass layers once in sequence. |
| 6 s | 14:28:16 | Illuminate the upper branch. Add **Ticket matched** with **Order #042**. |
| 7–8 s | 14:28:17–18 | Route the enabled effects and preview the message without sending it. |
| 9 s | 14:28:19 | Settle both records. Add **Message simulated** with **Ready for pickup**. Enable replay. |

Use one timeline with `idle → playing ⇄ paused → complete` plus `review` and `error` states. During playback **Run demo** becomes **Pause**, then **Resume** or **Replay demo**. Pause on tab hiding. Stop scheduled effects when switching routes. Rapid clicks, seeking, returning to a module and replay must not append duplicate entries. Do not auto-scroll the page or loop the whole experience indefinitely.

Keep one local session history for demo interactions. Opening a module can log “Vision module opened” or “Demo environment loaded” in the expanded history. The resting three-row summary matches its reference. A keyboard-accessible log heading or latest-event control may open the history without adding a conspicuous extra button. Provide a clear return to the current task. Never collect IP addresses, personal identifiers or background browsing data for this feature.

### 09 · Industry examples

The full homepage continues immediately below the dock. Use one heading **Where would you use it?** with the small **USE CASES** label and the four text tabs **Cafés**, **Retail**, **Clinics**, **Logistics**. The approved default is Retail. In the anchored 1536 px view the heading begins near y158, tabs near y257 and the feature begins at y337. Place media around (40, 337) at 879 × 527 and the text column from x963. The product preview heading enters near the bottom of the view.

- **Retail.** Use the overhead checkout scene and a four-corner perspective zone around the five queued shoppers. Label it **Queue   5 people** and **DEMO / CAMERA 02**. Heading **When does a queue need another till?** Body **Set a queue limit and see when a floor manager would get an alert.** Use an accessible slider labelled **Alert at**, 1–10 in increments of 1, default 5. Show singular and plural correctly. Show a lime dot and **Manager alert simulated** when the queue count meets or exceeds the threshold. A threshold of six or more gives **No alert needed** for the five-person sample. A change must affect the trigger, label and demo history. **Try this workflow** opens `/modules/vision?scenario=retail&limit=5` with the actual selected limit, matching camera and queue event. Provide a route to a simulated manager alert in Automation with the retail context. Do not silently switch to order #042.
- **Cafés.** Ask **Is the order ready for pickup?** Show the café scene with detection controls. The action opens Vision at the pickup stage.
- **Clinics.** Ask **Can someone book after hours?** Show the receptionist sample with a time choice. Open Voice with the appointments context. Use fictional appointments and avoid patient details.
- **Logistics.** Ask **Is this parcel in the right lane?** Show the parcel routing preview and expected lane. Open the Physical AI simulation.

Update the tab, media, headline, controls and short explanation in place. Use arrow keys within the tab list, a visible focus state and a selected underline. Keep the active tab in the URL using allowlisted values. Maintain scroll position when swapping content. Animate the change with a short fade and preserve the media aspect ratio.

### Product previews, About and footer

After the industry example place **Explore products.** with **View all products ↗**. Show the three horizontal product rows from frame 10 without repeating that screen's hero, filters, dock or header. Each row opens its own detail route.

Use frame 14 as the closing homepage section at `/#about`. Left column **ABOUT OLYSS**, **How we work.**, then **Olyss builds AI for the way your business runs. We start with one task your team handles every day.** Add **Discuss a project ↗**. The right side starts around x725 with three rows separated by fine rules.

| Step | Heading | Body |
|---|---|---|
| 01 | Walk us through a task | Show us what starts it, who handles it and where people get stuck. |
| 02 | Try a working example | Test a small version with your team. Agree on what it should do when something goes wrong. |
| 03 | Connect your tools | Link the systems you already use and decide which actions need a person’s approval. |

At the anchored desktop position the blue band spans y643–848. Put **Which task would you start with?** in white at left and a white **Contact us ↗** button at right. Finish with the black wordmark, small **AI ENGINEERING** label and System, Modules, Products, Use cases and Contact us links. Keep contact calls consistent. Avoid added partner marks, fake testimonials, business statistics or invented offices.

<a id="olyss-modules"></a>

## 5. Launcher and module applications

### 03 · Launcher

Use breadcrumb **SYSTEM / MODULES**, title **Explore modules.** and lead **Choose a task to see how Olyss would handle it.** The content starts at y344 with the vertical divider at x819. Implement six roughly 99 px rows. The first selection uses a pale-blue surface and a 4 px blue left edge. Keep the right preview at x873, around 614 px wide. The default shows **PREVIEW / CAFÉ PICKUP**, the detection still, **Is order #042 ready?**, **Watch the camera flag a bag as it enters the pickup zone.** and **Open Vision ↗**.

| No. | Link | Task | Preview for the right pane |
|---|---|---|---|
| 01 | Vision | Detect a pickup bag | Counter scene from frame 04 |
| 02 | Voice | Book a visit by phone | Blue waveform and sample transcript |
| 03 | Agents | Match a ticket to an order | Receipt #042 and glass cube |
| 04 | Automation | Send a pickup message | Message and order branches |
| 05 | Physical AI | Sort a parcel | Arm with planned route |
| 06 | Products | Browse product concepts | Three labelled concept previews |

On desktop, pointer hover and keyboard focus update the adjacent preview. Selecting the link or preview action opens its destination. On touch, keep the row title as a direct link and provide a separate labelled disclosure for the inline preview when needed. Avoid hover-only instructions. Load no microphone, videos or WebGL contexts merely because a preview gained focus.

### Common module shell

Use the shell in frames 04–08. A compact blue uppercase breadcrumb around (48, 115) leads back to System. Keep the large task heading around y146–216, the single lead line around y235–264 and actions around y275–350. The stage begins between y345 and y380 and ends before the dock at y932. Allocate about 79–80% to the stage and 20–21% to the log. Respect frame-specific offsets. The wide photo in Vision and geometric artwork in Agents should have different compositions.

The log has a left rule, **Activity log** heading, small **DEMO** tag and three fine-separated rows. Format each as a timestamp, a green indicator with bold event title, and a smaller detail. The provided times belong to fixed scenarios. Show one event announcement per meaningful change via a polite live region. Keep the text visible without relying on colour. Follow the design on initial entry by using the illustrated paused or completed sample for each module. Replay runs the real sequence. No autonomous demo writes to an external business system.

### 04 · Computer vision

**SYSTEM / VISION** · **Computer vision.**  
**See when a pickup order is ready and alert the team.**

- Main button **Replay detection**. Use a 12-second local café scene in the landscape viewer (28, 366, 1167, 501). Upper-left caption **CAM 01 / Pickup counter**. Upper right **SIMULATION**. Show the barista, ticket 042, kraft bag and two cups. The reference pose is paused at **00:08 / 00:12**.
- The blue bounding rectangle at that pose is approximately x613–799, y570–795 in the desktop viewport. Use an SVG in media coordinates, corner handles and the label **Takeaway bag 98%** above the box. The percentage is sample data. Derive the transformed coordinates from the source dimensions and actual `object-fit` scale and offsets. On phones supply a deliberate portrait crop that keeps the bag visible and recalibrate the overlay.
- Show usable play/pause, scrubber, elapsed/total duration and fullscreen or an accessible enlarged viewer. Update overlay keyframes on seek and on resize. The clip clock runs 12 seconds independently of the nine-second home summary. On the clip, reveal the bag after it enters view, settle at the frame-04 pose and preserve the completed detection through the end.
- **Show detections** starts on. It hides just the box and label when switched off. **Pickup zone** starts off. Preserve the subtle white floor outline in the image and make the switch add the highlighted zone, label and inside/outside indication. **Open Agents ↗** passes the matched scene and ticket to the next stage.
- The illustrated log is **14:28:10 Scene loaded** / Café counter, **14:28:12 Bag detected** / Inside pickup zone, **14:28:13 Event sent** / Ready for matching.
- With no matching video, keep the exact still composition and run a timed **SIMULATION** of the detection, zone and event changes. Make the scrubber, pause and replay operate on that timeline. No decorative or broken player controls. State in the delivery report whether an actual motion clip was available.

### 05 · Autonomous agents

**SYSTEM / AGENTS** · **Autonomous agents.**  
**Watch an agent match a pickup ticket to the right order.**

Place a realistic slightly rotated thermal receipt near x100–405, a blue translucent faceted cube near x510–766, and a white order record near x860–1174 on the dot grid. Render receipt content as editable text with a torn paper edge and decorative barcode. Print **PICKUP**, **#042** and **2 × Flat white**. Use the white split-O on the cube with **Order agent** below. The output reads **Order #042**, **2 × Flat white**, **Pickup 14:30** and **Ticket matched** with a blue check.

**Run again** starts a three-second replay. Read the ticket, send a signal to the cube, compare identifier and items, then reveal the verified order. Match the three log rows **14:28:14 Ticket read** / Order #042, **14:28:15 Order found** / Two flat whites, **14:28:16 Match verified** / Ready for pickup. The lower strip shows **Next step**, **Send a pickup message** and **Open Automation ↗**.

Implement an exception fixture for an unreadable or conflicting ticket. It can be tested with `?scenario=unmatched`. Replace the success check and next step with **Staff review needed**, explain the mismatch and offer **Try sample order**. Block the pending notification in this state. Do not expose private model reasoning. Show observable evidence, action and result.

### 06 · Business automation

**SYSTEM / AUTOMATION** · **Business automation.**  
**Send a pickup message and update the order in one step.**

The trigger (x80–388) has the kraft bag on a blue platform, **Order #042** and **Ready for pickup**. The small blue routing square near (545, 610) splits into two rounded SVG routes. Put output cards at x715–1148 with tops near y443 and y657. Use line icons, checks and the exact card text **Customer message** / **Your order #042 is ready.** and **Order system** / **Status updated to Ready**. Preserve the pale control strip with **Customer message**, **Update status** and **Demo only**.

**Run workflow** animates only enabled paths. Both toggles start on. Turning a branch off dims its path and card and suppresses its success state. With neither selected, disable Run and explain **Choose at least one action.** Snapshot the toggles when playback starts. Cancel and reset or lock them during a run. Repeated clicks cannot duplicate events. At completion show **14:28:17 Trigger received** / Order #042, **14:28:18 Message simulated** / Pickup reminder, **14:28:19 Status updated** / Workflow complete. For a skipped branch, show the actual skipped state instead of a misleading success. Retain **Run workflow** as the replay action. A related Counter link may appear in expanded details. The PDF's jump to the product page was a preview shortcut.

### 07 · Voice intelligence

**SYSTEM / VOICE** · **Voice intelligence.**  
**Try a conversation with an AI receptionist.**

Create the large blue filament waveform across the left panel between y375 and y660. Use a layered family of fine sinusoidal strokes, varying amplitude envelopes and low-opacity edges. Keep it still when paused. Below, centre **SAMPLE CALL / APPOINTMENTS**, a circular play button, timeline, **00:08 / 00:16**, mute and volume control. Two ruled transcript rows show **Caller** and **Olyss**. Preserve **Microphone off during sample playback.**

| Time in sample | Speaker | Transcript |
|---|---|---|
| 0–4 s | Caller | Do you have a slot on Friday? |
| 4–9 s | Olyss | I have 10 AM or 2 PM. Which works better? |
| 9–12 s | Caller | Two in the afternoon, please. |
| 12–16 s | Olyss | Friday at 2 PM. Shall I confirm that? |

The pictured log reads **10:15:01 Call started** / Sample audio, **10:15:04 Intent identified** / Book a visit, **10:15:08 Times found** / Two slots available. Highlight the speaking line during playback. Preserve both first lines at the reference time. End with a choice to replay, try an example response or open Reception. A real appointment is never created.

**Play sample** runs local audio with a synchronised transcript and scrubber. Use a licensed recording or original synthetic sample if available. Provide an accessible transcript-only playback mode if audio is unavailable. Disable volume in that fallback and label it correctly. Do not request microphone access for this path.

**Start voice demo** opens an explicit live-demo step. Present the purpose, the chosen provider and a short mic notice before permission. Start the live audio stream only after the visitor confirms. If supported and configured, connect the caller through a server-brokered WebRTC session. Restrict the assistant to a fictional Friday appointment calendar with two sample slots. Give it no booking, messaging or customer-data tools. Expose listening, responding, mute/unmute, End call and clear reconnect/error states. Stop sample audio before live use. Close peer connections, audio nodes and every microphone track on end, route change or dismissal. Cap the session at 90 seconds and show a warning near the limit.

When live voice is unavailable, offer **Play sample** and an interactive text option with **10 AM**, **2 PM** and **Ask for a callback**. If the provider is unconfigured, skip the permission request entirely. On denial, lack of a secure context or device error, show a concise explanation and the same alternatives. Never simulate a connected caller or imply that a real slot has been reserved.

### 08 · Physical AI

**SYSTEM / PHYSICAL AI** · **Physical AI.**  
**Watch a robotic arm sort a package on a simulated line.**

Match the bright lab, white six-axis arm at left, restrained blue bearings, gripper, cardboard parcel near the middle and steel conveyor at right. The scene spans approximately x0–1220, y345–837. Keep blue dashed motion path, **Pick point**, **Lane B**, the target marker and the lower **SIMULATION** strip. A small scrubber and **Detect**, **Pick**, **Place** controls must correspond to real states.

**Run simulation** starts a six-second illustrative sequence. During 0–1.2 s show detection and the route. During 1.2–3 s align and close the gripper, then lift. During 3–5.3 s move the held parcel to the destination. During 5.3–6 s lower the parcel, release and settle. Animate linked joints of an original articulated 3D model, keep the base planted and the parcel rigidly attached during transfer. Use fixed scene lighting, plausible scale, shadows, easing and camera framing. No warping a flat robot photo or sliding a floating box through a closed gripper.

In the initial state show **09:02:10 Parcel located** / Lane A, **09:02:11 Route selected** / Lane B, **09:02:12 Path planned** / Ready to move. During playback report the actual pick and placement stages. Allow pause, resume, seek, stage selection and **Reset**. A fallback can use three distinct pre-rendered poses or an honest annotated still with a changing trajectory and step captions. Keep complete keyboard access and label it a simulation throughout.

<a id="olyss-products"></a>

## 6. Products and contact

### 10 · Catalogue

Use **SYSTEM / PRODUCTS**, **Products.**, **Explore ways to use Olyss in your business.** and the blue **View concept ↗** button. The button opens the first visible concept. Use the four tabs **All**, **Retail**, **Hospitality**, **Operations**. The selected filter has a blue underline. Keep product order and update the matching rows without a full page reload. Support `?filter=retail`, `?filter=hospitality` and `?filter=operations` with All as the fallback.

At the reference size, the tabs end at y395. Use three edge-to-edge rows between x47 and x1490 with fine horizontal rules. The left thumbnails are about 549 × 148. Start names at x643 and keep the action at far right. Each row carries a small uppercase blue **CONCEPT** label and **View concept ↗**. Use a single accessible link across the row without nested links. Do not add pricing, customer claims, checkout, launch dates or fabricated integrations. These are approved design concepts. Their commercial availability remains unconfirmed.

| Order | Product and image | One-line copy | Filters |
|---|---|---|---|
| 1 | Olyss Counter · overhead café | See when orders are waiting at the pickup counter. | Retail, Hospitality |
| 2 | Olyss Reception · blue waveform | Answer calls and book appointments. | Hospitality, Operations |
| 3 | Olyss Dispatch · blue parcel on rollers | Flag parcels that enter the wrong lane. | Operations |

### 11–13 · Product details

Use one shared template with a page-specific media panel. Breadcrumb at (48, 132), name with blue period near y227, pale **CONCEPT** tag at the far right. Rule y277. Left column spans x48–633 for a two-line question, description and two CTA buttons starting at y667. Divider at x680. Right starts x734 with uppercase station name and **DEMO**, then a 753 × 223 media strip at y352, example title and three event rows. The pale lower band starts at y800 and contains **What connects** and **When staff step in**. The demo and its image link to the correct module. **Discuss this idea ↗** opens the appropriate enquiry context.

#### Olyss Counter

- **PRODUCTS / CAFÉS / RETAIL** · **Olyss Counter.** · **Which orders are still waiting?**
- **See when a bag reaches the pickup counter. Match its ticket to an open order before telling the customer.**
- **Open café demo ↗** opens `/modules/vision`. Enquiry context `counter`.
- **PICKUP COUNTER** · **Sample order #042**. Show 14:28:12 Bag detected / Pickup zone, 14:28:16 Ticket matched / Order #042, 14:28:19 Ready for pickup / Message simulated.
- **What connects** — A camera above the counter, an order system and a customer messaging channel.
- **When staff step in** — A team member checks the ticket if the number is missing or two orders could match.

#### Olyss Reception

- **PRODUCTS / APPOINTMENTS** · **Olyss Reception.** · **Can a caller book after hours?**
- **Let callers choose a time from your calendar. Confirm the booking only after they agree to a slot.**
- **Open call demo ↗** opens `/modules/voice`. Enquiry context `reception`.
- **APPOINTMENT CALL** · **Sample conversation**. Show 10:15:04 Caller asks for Friday / New visit, 10:15:08 Two slots available / 10 AM or 2 PM, 10:15:11 Awaiting a choice / No booking yet.
- **What connects** — A phone line, a booking calendar and your rules for appointments and cancellations.
- **When staff step in** — If the caller asks for a person or no time fits, the agent can request a callback from your team.

#### Olyss Dispatch

- **PRODUCTS / LOGISTICS** · **Olyss Dispatch.** · **Did this parcel reach the right lane?**
- **Compare the parcel’s expected route with its position on the line. Flag a mismatch for the shift lead.**
- **Open sorting demo ↗** opens `/modules/physical-ai`. Enquiry context `dispatch`.
- **PARCEL ROUTING** · **Sample parcel B-17**. Show 09:02:10 Parcel located / Lane A, 09:02:11 Expected destination / Lane B, 09:02:12 Route mismatch / Review requested.
- **What connects** — A line camera, parcel identifiers and the routing data from your warehouse system.
- **When staff step in** — An operator reviews a flagged parcel before it moves. Unreadable labels go to the same review queue.

### 15 · Project enquiry

Use a white 50/50 layout under the header. Divider x768. Left inset 68 px. Small label **CONTACT / PROJECT ENQUIRY**. The two-line title reads **What should** then **we build?** with a blue question mark. Lead **Tell us where your team spends time on repetitive work.** Repeat the unconnected glass assembly on a dot grid beneath the text, centred near x383 and roughly 400 px wide. The right column runs from x832 to x1472. No module dock.

| Order | Field | Contract |
|---|---|---|
| 1 | Your name | Required, trimmed, 1–100 characters, Unicode allowed, autocomplete name. |
| 2 | Work email | Required, valid email up to 254 characters, autocomplete email. Avoid unnecessary domain restrictions. |
| 3 | Company (optional) | Trimmed, up to 160 characters. |
| 4 | Starting point | Blue-tinted row with focus icon and **Change**. User can replace or clear it without losing other input. |
| 5 | What would you like to improve? | Spacious bordered textarea, required, 1–3000 trimmed characters. Placeholder **We want to know when an order is ready…** for the café context. |

Match the blue **Send enquiry ↗** button near (832, 851) at 246 × 58 with **Privacy** beneath. Give each field a persistent label. Use underlines for the first three inputs. The starting point picker offers **Café pickup demo**, **Retail queue demo**, **Voice receptionist**, **Parcel sorting**, the three product names and **General enquiry**. Map these to `cafe-pickup`, `retail-queue`, `voice`, `physical-ai`, `counter`, `reception`, `dispatch` and `general`. Prefer an explicit valid query value, then the current scenario, then General enquiry. Do not place personal details in the URL.

Submit JSON to `POST /api/enquiries`. Validate the allowlisted context and fields again on the server. Set an input size limit, same-origin checks, abuse throttling, a honeypot and a unique submission ID for retry safety. Use a configured server-side mail or CRM adapter, with a fixed destination. Keep untrusted input out of mail headers. Do not expose delivery credentials, log the full body or place the message in analytics. Use a durable idempotency record for live delivery or a provider with equivalent support.

- Idle → validating → sending → received, invalid, unavailable or retryable error. Associate field errors with their fields. On invalid submission focus the first error. Announce status changes, protect against double submissions and preserve edits when delivery fails.
- Show **Thanks. We’ve received your enquiry.** only after the configured destination has accepted the enquiry. For failure, **We couldn’t send this yet. Your message is still here.** Provide Retry. When no provider is configured, show **Sending is unavailable in this preview** and a **Copy enquiry** fallback. Mock the success path in automated tests only.
- Give `/privacy` the same compact brand shell. Explain the actual demo, microphone and enquiry data flows, chosen providers and contact options accurately. Do not invent a privacy contact, retention period, hosting location or compliance claim. Identify unresolved operational details in the delivery report.

### Integration settings

Supply an `.env.example` with empty secrets and a short README. Use the repository's existing provider if configured. Otherwise use a server-side HTTPS webhook adapter for enquiries and an optional OpenAI voice adapter for live conversation. The public site must still work in demonstration mode without credentials.

```dotenv
SITE_ORIGIN=
ENQUIRY_WEBHOOK_URL=
ENQUIRY_WEBHOOK_SECRET=
VOICE_DEMO_ENABLED=false
OPENAI_API_KEY=
VOICE_MODEL=
NEXT_PUBLIC_OLYSS_REVIEW=0
```

For a live call, implement `POST /api/voice/session` using the current provider's documented browser WebRTC flow. Let the server own credentials, session configuration, allowed task and limits. The browser receives only the negotiation answer or short-lived session material required by that flow. Prevent arbitrary client prompts, tools or destinations. Enforce origin checks, a short timeout, limited concurrency and quotas. Keep live session data separate from the illustrated log. Do not save raw audio or live transcripts in application storage. Document the selected provider behaviour accurately before enabling the connection.

Implementation references for API details are [Next.js route handlers](https://nextjs.org/docs/app/getting-started/route-handlers), [browser microphone access](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) and the [OpenAI WebRTC guide](https://developers.openai.com/api/docs/guides/voice-webrtc?voice-api=realtime). Verify implementation details for the installed versions. The approved artwork controls the UI.

<a id="olyss-responsive"></a>

## 7. Mobile and tablet layouts

Frame 16 is a presentation of three independent mobile layouts. The grey surround, gutters, rounded outer device edges and other screens are absent on the real phone. Each source panel measures roughly 456 × 992. Calibrate at **390 × 844 CSS px** with a full-bleed white page. The review manifest identifies each source rectangle separately.

| Width | Layout rules |
|---|---|
| 1440 and above | Reference desktop proportions, right activity rail, horizontal dock and full type scale. |
| 1200–1439 | Fluid desktop. Reduce gutters and heading sizes. Keep about 230–260 px for the rail. Scale the artwork within its own grid. |
| 1024–1199 | Compact desktop with a smaller core. If the log leaves too little space for the illustration, replace it with a summary and Activity sheet. Preserve the five-position dock while labels fit. |
| 768–1023 | Tablet. Collapse the log to a summary, allow a two-row diagram and stack modules or content columns where text crowds. Use a compact header or menu. Keep the full-width stage. |
| 480–767 | Single-column phone layout with larger media. Allow a small landscape two-column arrangement only when main content stays legible. |
| 320–479 | Follow frame 16. Use 18–24 px side spacing, a 60–64 px header and roughly 76–84 px bottom navigation plus safe-area padding. At 320 px reduce the headline first. Never force horizontal page scrolling. |

Breakpoints are implementation guidance for widths the artwork does not show. Prefer intrinsic layout and measured content over fixed heights. Test 200% zoom, phone landscape, long labels, browser address bar changes and the on-screen keyboard. Use `svh` for stable initial composition, `dvh` for open drawers and `env(safe-area-inset-bottom)` for bottom controls. Reserve space in the main content so keyboard focus and final buttons clear any fixed navigation.

### The three phone states

1. **System.** Use the black wordmark at left, three-line menu button at right and a thin divider. At 390 px, render the headline as **Intelligence.** / **Connected to** / **everything.** around 44 px with close leading and a blue final dot. Use the approved short copy **AI for cameras, conversations and business software.** Follow with a blue **Run demo** button and one large floating blue processor about 280–300 px wide, centred in the dot field. The compact lower strip says **Café pickup** with a **DEMO** tag. During the run, show one current stage at a time in this space. Preserve ordinary scrolling to industries, products and About.
2. **Vision.** At the top use **01 / VISION**, **Computer vision.**, **See when an order is ready.** and a blue **DEMO** tag. The viewer is close to square, approximately 356 × 322 at 390 px, with the bag and small blue detection tag in frame. Use the compact player shown below the viewer. The mobile preview covers the four-second detection excerpt of the same café scene. Provide full playback and overlay toggles via expanded viewer controls. Follow with a full-width **Open Agents ↗** action and the latest **14:28:12 Bag detected** line.
3. **Activity.** Open a white sheet over the current view with a mild neutral scrim. At the reference height, start near 37% down the screen. Give it rounded upper corners, a small drag handle, **Activity log**, **DEMO**, a close icon and separated event rows. In the completed example show Bag detected, Ticket matched and Message simulated, then **Order #042 is ready.** and **Replay demo**. The selected Activity label and icon turn blue. Provide close button, Escape, scrim and optional drag down. Trap focus while modal, make the background inert, lock background scroll and restore focus and playback state on close. Respect safe areas. Do not force a swipe.

Use the three-item bottom bar **System**, **Modules**, **Activity** with simple layered, grid and pulse icons and an active blue underline. System returns home. Modules opens the launcher and is active within a module. Activity opens the current log or a clear empty state. The hamburger reveals System, Modules, Products, Use cases, About and Contact us. On product-detail and contact routes, prioritise the page actions. Collapse the bar while the software keyboard is open and keep the menu available.

### Responsive rules for every remaining view

| View | At phone width |
|---|---|
| Opening | Centre the wordmark, use short rows and a flexible progress bar. Let Skip intro clear the safe area. |
| Launcher | Single list with title, task and arrow. Expand a preview inline. Allow direct navigation with one tap. |
| Agents | Lay receipt, cube and verified order vertically with short blue connecting paths. Keep ticket and items as live text. Put Open Automation beneath the result. |
| Automation | Trigger first, fork below, two stacked outputs, then toggles and action. Avoid a scaled-down desktop diagram. |
| Voice | Two wrapping actions, full-width waveform 150–210 px tall, scrubber, speaker-labelled transcript and accessible call controls. Keep End call visible. |
| Physical AI | Preserve the full arm and lane with a contained wide scene. Place controls underneath. Enlarge view on request. Keep path labels readable. |
| Industries | Swipeable, keyboard-operable text tabs restricted to the tab strip. Keep the selected label visible. Stack image, question, slider and action. |
| Catalogue | Horizontal filters and full-width editorial rows. Thumbnail, concept label, name, one line of copy and action stack in reading order. |
| Product details | Name and label, question, description, media, events, two actions, then integration and handoff notes. Allow long titles and event details to wrap. |
| Studio | Stack explanation and three numbered rows. Wrap the blue closing question over two or three lines. Use a compact vertical footer. |
| Contact | Replace the central divider with space. Keep heading and short lead first, then the form. Move the large processor below the form or reduce it to a small accent. Use 16 px or larger form text. |
| Privacy and missing page | Single readable column with the same shell and a clear route back. |

<a id="olyss-motion"></a>

## 8. Motion, media and asset production

### Motion contract

| Trigger | Duration | Direction |
|---|---|---|
| Initialisation | 1500 ms total | Five checks, progress and logo handoff. |
| Module switch | 220 ms total | Current stage eases out, incoming content settles from at most 8 px below. Header and dock stay anchored. |
| Dock selection | 180–220 ms | Translate the blue rule between measured label centres. |
| Buttons and tabs | 120–160 ms | Foreground, underline and border change. Use a subtle 1 px press. |
| Home demo | 9000 ms | One signal traverses each connection at its event. The final state stays visible. |
| Activity item | 160–200 ms | Fade and settle 4 px within a reserved row. Avoid shifting adjacent panels. |
| Glass core | During activity | Illuminate the relevant layer and pulse the selected port. Idle pose stays close to the still. No endless spinning. |
| Mobile sheet | 220–280 ms | Move from bottom with a restrained scrim fade. No spring bounce. |
| Industry switch | 180–220 ms | Replace media and supporting text without shifting the entire document. |
| Reduced motion | 0 ms for decorative changes | Bypass boot, remove travelling pulses, parallax and automatic motion. Offer ordered static events and direct step selection. |

Use transform, opacity and SVG stroke offsets where possible. Maintain native scroll behaviour. Pause time-based work out of view, stop audio when leaving Voice, abort pending actions on teardown and release WebGL textures and listeners. Keep initial and final states accessible to a keyboard and visible in low-motion mode. Avoid flash, noisy glitch effects, scroll locking outside true dialogs and fake infinite loading.

### Artwork inventory and production rules

The kit includes final screen references and review PDFs. It does **not** contain separate master SVGs, 3D models, clean video, call recordings or provider credentials. Inspect the repository for approved originals. When absent, recreate the required isolated artwork with original licensed media, native SVG, Canvas or 3D. Match source framing, material, shadows and colour before adding motion. Keep an asset ledger of source, usage rights, variant and fallback. Do not hotlink, fabricate a client logo or deliver blank image boxes.

| Asset | Art direction and implementation |
|---|---|
| Wordmark and split ring | Use the black lockup from frame 02. Preserve the split, spacing and counters. Export a monochrome SVG and a favicon derived from the same mark. |
| Processor | Frame 15 is the cleanest large view. Render a three-quarter isometric assembly on white, upper cobalt square lid in diamond projection, white split ring, clear blue interleaved boards, standoffs and centred chip. Match the visible faces and soft blue floor shadow. Use an orthographic camera and a restrained key and rim light. Reuse the same model and poster on Home, Contact and mobile. |
| Café camera | Realistic warm café, barista in a white shirt and dark apron, kraft bag marked 042 and two cups. Preserve a tight home crop, a wide Vision crop, an overhead catalogue shot and a centred mobile shot. Keep the photographic subject separate from the box, zone, player and camera labels. |
| Retail | Overhead shop checkout with exactly five people in the marked queue, two checkout stations and natural light. Draw the zone, count and interaction labels separately. Never use the visitor's camera. |
| Agents | Native text on paper with a torn edge, a cobalt glass cube, white mark, shadows and separate blue path. Match the perspective of the receipt without tilting the rest of the page. |
| Automation | Small kraft bag on a vivid blue base. Native output labels, toggle switches and separate message, routing and database icons. |
| Voice | Dense flowing blue linework on white. Drive amplitudes from a local time envelope or audio analyser. Preserve a still patterned poster when paused or on a low-power device. |
| Physical AI | Original jointed white arm, steel rollers, carton and blue square. Use real geometry or a rendered sequence, with path and labels aligned to scene points. |
| Dispatch | Blue parcel on rollers between brown cartons, as in frames 10 and 13. It is a different image from the sorting-arm view. |

If the available rights permit, use clean isolated **artwork only** from the supplied references for faithful local posters. Never include baked-in navigation, demo controls, labels, cards or complete screens. When artwork must be recreated, preserve scale and aspect ratio and use the image as a side-by-side visual target. If an exact original is missing, deliver the closest working alternative and explicitly identify it in the final report.

Use optimised local AVIF or WebP variants with appropriate image sizes and intrinsic dimensions, transparent formats where needed, and SVG for paths. Serve the hero poster early and load 3D progressively after it appears. Align the first 3D pose to the poster so switching between them causes no jump. Defer unrelated media. Cap expensive scene pixel ratios, prefer one active heavy canvas, and reuse, suspend or dispose of idle scenes. No autoplaying sound.

<a id="olyss-production"></a>

## 9. Production quality

### Accessibility

Use one visible H1 for each route, correctly nested section headings, landmarks, a skip link, labelled buttons and real links for navigation. Use semantic range inputs, switches, disclosures and dialogs. Provide visible blue focus rings and at least 44 × 44 px touch areas. Support keyboard activation, pause, seek, Escape and predictable focus restoration. Avoid announcing the same event twice. Pair every lime indicator with text. Keep sufficient foreground contrast on blue, white and photography. Ensure the headline reads naturally as one sentence even when visually broken across lines.

Provide alt text or equivalent text descriptions for the café, queue and robotics scenes. Keep decorative dots, wiring, duplicate marks and the waveform out of the accessibility tree. Include the transcript and textual event list without WebGL or sound. Preserve readable content at 200% zoom. Test the form and activity sheet using the keyboard, including error, loading and return paths.

### Performance and search

- Aim for LCP within 2.5 seconds, CLS at most 0.1 and INP within 200 ms under representative mobile conditions. These are targets. Report the measurements and environment actually obtained. Do not present lab estimates as real visitor data.
- Load the primary heading and poster immediately. Keep the boot sequence lightweight. Reserve all media dimensions. Avoid importing the robot scene, audio session library, all video clips or review files into the initial homepage bundle.
- Set meaningful per-route titles, descriptions, canonical links based on the configured public origin, social preview metadata, icons, sitemap and robots rules. The main title can be **Olyss — Intelligence. Connected to everything.** Mark preview builds as non-indexable. Do not invent a company address, third-party endorsements or offers.
- Keep the browser console free of hydration errors and broken assets. Serve forms and media over a secure production origin. Keep provider keys, draft notes, local test hooks and reference files out of public paths. Avoid analytics, tracking and recording by default.

<a id="olyss-qa"></a>

## 10. Visual checks and release criteria

### Compare the implementation to the artwork

The complete kit contains [the capture manifest](qa/cases.json), [a local comparison sheet](qa/compare.html) and [a capture script](qa/review.mjs). The Markdown is also usable independently. If these tools are absent, reproduce the same checks with the project's test framework and the reference map in section 1.

1. Run `node qa/review.mjs --check` from the extracted kit root. It verifies the original reference hashes, image dimensions and the set of 18 cases. Keep the originals unchanged.
2. For a manual visual pass, open `qa/compare.html` locally. Each section can load a PNG of the implemented screen. Use the opacity slider and Difference switch to inspect drift. The three mobile targets use the individual screen rectangles embedded in frame 16. The clip rectangles exclude the presentation gutters. Inspect the result at the specified viewport, without browser chrome.
3. For repeatable browser capture, implement the development-only review contract below, install Playwright and its Chromium browser in the project, and run the capture script against a local preview. The review mode is for testing the actual components. Do not serve reference images in place of the build.
4. Compare initial and completed states manually. Compare a full desktop page capture to the long PDF at 1536 px width. Correct the shell, type scale and wrapping before refining artwork and motion. Repeat the capture after any layout adjustment.
5. After approval of the implemented version, keep platform-specific regression snapshots for later changes. Do not replace the design references with the first generated build. See [Playwright visual comparisons](https://playwright.dev/docs/test-snapshots) for browser-baseline guidance.

### Browser capture contract

- Keep [qa/cases.json](qa/cases.json) as the specification for the capture IDs, routes, source rectangles, expected visible phrases and optional geometry anchors. A rectangle is `[left, top, width, height]` in CSS pixels relative to the viewport. Run at DPR 1. The large references are 1536 × 1024. Phone captures use 390 × 844.
- Only on the explicitly enabled local test build, read `sessionStorage.getItem("olyss:review")` after hydration. Accept the exact IDs from the manifest. Use a small map in test-only code to apply the requested **real component state**. Do not import the reference images, measurements or PDF files into the site. Ignore the flag in production.
- In review mode, disable development badges and animated cursors. Skip boot except for `01-intro`. Pause at each described frame, load local assets, settle fonts, seek media, render the 3D pose, place anchored sections under the header and wait for stable layout. Set `document.documentElement.dataset.olyssReady` to the exact case ID when ready. Clear the attribute when unmounting. Do not impose this test state on ordinary users.
- Put `data-olyss-part` on the corresponding real layout element for each landmark in the manifest. For instance, the primary Run button has `data-olyss-part="run-demo"`. Keep landmark names unique within the mounted page. The desktop dock and header measurements include their full layout slots.
- The capture helper sets the session ID, waits for the ready attribute, checks copy, horizontal overflow and specified landmarks, and saves images plus `qa/_captures/index.html` and `results.json`. The app receives the case ID before its scripts run. It blocks external HTTP requests and live integration calls. Run it with local media, local test data and no personal information. Keep `qa/_captures/` out of version control.
- Target precise headline breaks, correct active states and consistent rhythm. Aim for 4 px or less of drift on shared chrome. The helper flags measured landmarks beyond 8 px. The geometry check alone cannot verify artwork quality or mobile usability. Compare each visual overlay and record intentional differences.

For a fresh npm project the capture commands are as follows. Adapt the equivalent commands for the repository's package manager. If the project lives in a subfolder, run the script from that app directory using the correct path to the kit.

```sh
node qa/review.mjs --check
npm install --save-dev @playwright/test
npx playwright install chromium
```

Set `NEXT_PUBLIC_OLYSS_REVIEW=1` in the local test environment, restart the dev server and run `node qa/review.mjs http://127.0.0.1:3000` from another terminal. Adjust the port to the running app. A locally installed Chromium can be selected with `CHROMIUM_PATH`. Turn the flag off for normal interaction tests and for the production build.

### Behaviour tests to run without a frozen clock

| Test | Required result |
|---|---|
| First visit, skip, return, reduced motion | Intro finishes once, never traps focus, and never blocks deep links. |
| Header, dock, launcher, menu, history | Every visible link reaches the correct content. Back restores context. No duplicated headers. |
| Run demo, pause, resume, replay | Exactly three summary events in order. Ticket remains #042 and no duplicate effects appear. |
| Vision | Seek and resize keep the box on the bag. Toggling a zone does not hide the player. Expanded view closes cleanly. |
| Agents | A matched ticket enables the next action. An unmatched ticket leads to staff review. |
| Automation | Test both on, either one off, both off and repeated runs. The disabled branch stays inactive and the log is accurate. |
| Voice | Test sample, seek, mute, missing media, denied mic, unsupported live mode, end, timeout and route departure. No real booking, lingering mic or overlapping playback. |
| Physical AI | All three steps, seek, reset, disabled WebGL and reduced motion remain understandable and controllable. |
| Use cases | Test all four industries. A queue of five triggers at five and clears at six. Preserved retail context opens the retail workflow. |
| Products | Check filter results, direct links, media, all three detail pages, related demo and correct contact context. |
| Contact | Check empty, invalid, Unicode, maximum lengths, change context, double click, slow network, retry, unavailable provider, mocked success and server rejection. Never send a real enquiry in a test. |
| Mobile | Test menu, bottom navigation, sheet open and dismiss, safe areas, keyboard focus, orientation changes and no clipped controls. |
| Resilience | Test blocked storage, slow loading, broken media, invalid routes, repeated navigation and disabled motion. Important copy and links stay usable. |

Verify the reference viewport plus **1920 × 1080, 1440 × 900, 1366 × 768, 1280 × 800, 1024 × 768, 768 × 1024, 430 × 932, 390 × 844, 375 × 812, 360 × 800 and 320 × 568**. Include one landscape phone. Inspect Chrome, Safari/WebKit and Firefox behaviour where available. Record any browser or device that could not be tested.

### Definition of done

- [ ] All routes, homepage sections and every approved frame are accounted for. Visitors can open all five tools and three product concepts.
- [ ] Every visible action has a meaningful result, a clear disabled state or a documented configuration fallback. No placeholder navigation, simulated external success or hidden screenshot pages.
- [ ] Desktop and mobile assets match the references in composition, headline wrapping, scale, crop and colour. Review captures are separate from source artwork.
- [ ] The illustrated activity is clearly identified as demo data. Mic access is opt-in. No personal details enter a URL, analytics payload or screenshot test.
- [ ] Production build, type check, lint, unit tests and applicable browser tests run successfully or have specific blockers recorded. Test the normal build separately from the comparison build.
- [ ] Include the source, lockfile, setup and run commands, `.env.example`, asset ledger, test commands and a concise visual review report. List unresolved assets, integration credentials and intentional deviations. Separate what was implemented from what was verified.
- [ ] Finish with the working local preview instructions and any existing requested deployment target. Keep publication, real customer communications and production data changes separate from this design implementation unless explicitly authorised.

**Final direction for Codex** — Build the complete experience. Use the supplied references throughout implementation and check the result at each milestone. A business owner should be able to follow one clear example from detection to decision to action, then start a conversation with Olyss about their own workflow.

