# Seif Aldeen Saeed · Embedded hardware and PCB design

I design embedded hardware, build prototypes and document what I have tested. My first product, PocketBench PT01, combines component checks and robotics diagnostics in one handheld instrument. APEX explores how to separate the dashboard interface from the vehicle connection.

## Project index

Open a case study to see the design decisions, my contribution and available evidence. Status refers to the build described in each case study.

| Case study | Engineering focus | Stage |
| --- | --- | --- |
| [PocketBench PT01 · All-in-One Electronics Tester](https://seif-aldeen.github.io/project.html?id=pocketbench) · [GitHub](https://github.com/seif-aldeen/pocketbench-pt01) | Is it the servo, the signal or the wiring? I designed PocketBench to check components, read RC pulses and drive a servo from one handheld ESP32 tester. | Design & simulation |
| [APEX · Wireless vehicle diagnostics](https://seif-aldeen.github.io/project.html?id=apex) · [GitHub](https://github.com/seif-aldeen/apex-vehicle-dashboard) | I designed a wireless dashboard for a SEAT Ibiza 2E 8V. An ESP32 drives the display and an ESP32-C3 handles the diagnostic plug. These readings come from the simulator. | Firmware compiled · Vehicle tests pending |
| [OnPole · Six-layer wearable](https://seif-aldeen.github.io/project.html?id=onpole-wearable-pcb) · [GitHub](https://github.com/seif-aldeen/onpole-wearable-pcb) | I routed GNSS, optical sensing and Qi charging on a 47 × 32 mm ESP32-S3 board. It passed the fabrication audit and entered production. | Production · Bring-up pending |
| [Reverse Engineering a Raspberry Pi CM4 Carrier Board](https://seif-aldeen.github.io/project.html?id=cm4-carrier) · [GitHub](https://github.com/seif-aldeen/cm4-carrier-reconstruction) | I rebuilt a four-layer carrier in KiCad from photos and measurements, matching the camera opening and mounting points. | Design delivered |
| [GRTB001 · RC telemetry](https://seif-aldeen.github.io/project.html?id=grtb001-telemetry) · [GitHub](https://github.com/seif-aldeen/grtb001-rc-telemetry) | I routed a four-layer data logger with precision load-cell inputs, GNSS timing and microSD storage. Hardware testing is pending. | Pre-fabrication |
| [Neon Leon · Smart security](https://seif-aldeen.github.io/project.html?id=neon-leon-security) · [GitHub](https://github.com/seif-aldeen/neon-leon-prototype) | I built a Raspberry Pi security prototype, then simplified the physical build with a custom ESP32 PCB. | Bench accepted · Final tests in progress |
| [Auxilio · Capture the Flag](https://seif-aldeen.github.io/project.html?id=ctf-robot) · [GitHub](https://github.com/seif-aldeen/auxilio-ctf-robot) | I worked on sensor integration and navigation for our team’s first-place robot. See the competition run and revised controller board. | 1st place · Robotics |
| [Formula Student · Suspension design](https://seif-aldeen.github.io/project.html?id=suspension) · [GitHub](https://github.com/seif-aldeen/formula-student-suspension) | I modelled double-wishbone geometry in Inventor and explored suspension response with a quarter-car simulation. | CAD & simulation |
| [Gesture-controlled RC car](https://seif-aldeen.github.io/project.html?id=hand-gesture-rc) · [GitHub](https://github.com/seif-aldeen/gesture-control-rc-car) | I built a glove that steers a car by wrist tilt. The new revision pairs a Nano transmitter with a custom Uno receiver shield. | Working prototype · V0.2 in progress |
| [RoboSoccer robot](https://seif-aldeen.github.io/project.html?id=robosoccer_robot) · [GitHub](https://github.com/seif-aldeen/robosoccer-drive-control) | I worked on drive control and movement logic for a student team’s competition prototype. | Competition prototype |
| [Discrete logic clock](https://seif-aldeen.github.io/project.html?id=digital_clock_logic_circuit) · [GitHub](https://github.com/seif-aldeen/discrete-logic-clock) | I built a digital clock from counters, logic gates and seven-segment displays. The timing circuit runs without a microcontroller. | Hardware complete |
| [Sonic Guard · Ultrasonic driver](https://seif-aldeen.github.io/project.html?id=sonic-guard) · [GitHub](https://github.com/seif-aldeen/sonic-guard-driver) | I laid out a two-layer ultrasonic driver with an H-bridge and integrated boost supply. Power-stage validation is next. | Design review |
| [Motor360 · Position control](https://seif-aldeen.github.io/project.html?id=motor360) · [GitHub](https://github.com/seif-aldeen/motor360-position-control) | I fitted a motor model to bench data and tuned a PID loop. Simulated settling time fell from 1.00 s to 0.174 s. | Bench data · Simulation |
| [Automatic fastener sorter](https://seif-aldeen.github.io/project.html?id=fastener-sorter) · [GitHub](https://github.com/seif-aldeen/automatic-fastener-sorter) | A rotary feeder and adjustable gap separate nuts from bolts. I worked on motor control, sensor counting and the operator interface. | Prototype built · Bench checks |

## Engineering notes

### PocketBench PT01 · All-in-One Electronics Tester

Give robotics builders a way to isolate a fault at the workbench or beside the chassis without setting up a separate test rig for each check.

I designed the PCB and enclosure, wrote the ESP32 firmware and built an interactive simulator to test the controls before assembling the hardware.

**Design decisions**

- I paired a touchscreen for choosing a test with a rotary encoder for fine adjustments. A dedicated STOP control and timed outputs let the operator end a test without navigating back through the menus.

**Validation**

I exercised the menus and controls with simulated inputs. Physical measurements, calibration and protection tests are next. The PCB images show the design in KiCad.

**Tools and interfaces**

ESP32 · KiCad · C++ · SPI · I²C · UART · Touchscreen · Rotary encoder

**Evidence**

- [PocketBench PT01 · Enclosure CAD with the display opening, dial and front controls.](assets/projects/pocketbench/enclosure.webp)
- [PocketBench PT01 · Component placement around the input terminals and rotary encoder.](assets/projects/pocketbench/pt01-top.webp)
- [PocketBench PT01 · KiCad routing for the measurement and control interfaces.](assets/projects/pocketbench/pt01-layout.webp)
- [PocketBench PT01 · Underside showing the copper tracks and through-hole connections.](assets/projects/pocketbench/pt01-bottom.webp)
- [Front panel CAD showing the display cutout and control spacing.](assets/projects/pocketbench/faceplate.webp)
- [Interior of the rear shell showing the mounting features and available board space.](assets/projects/pocketbench/rear-shell.webp)

### APEX · Wireless vehicle diagnostics

Keep the driving view legible at a glance and move detailed readings and faults to separate screens.

I designed the display and plug architecture, developed the firmware and browser simulator, and worked through PCB placement and enclosure fit in the mechanical assembly.

**Design decisions**

- The plug handles the engine interface while the display handles interaction. The firmware selects one protocol per boot and leaves ECU communication disabled by default. Simulated values let me test screens without vehicle traffic.

**Validation**

Both firmware targets compiled. Synthetic telemetry and mocked storage exercised event recording and alerts. The images show simulation only. Electrical testing, physical fit and vehicle compatibility remain unverified.

**Tools and interfaces**

ESP32 · ESP32-C3 · Arduino C++ · Wi-Fi · K-Line · Classic CAN · KiCad · SOLIDWORKS · HTML/JavaScript

**Evidence**

- [APEX simulator · Driver display with illustrative speed, RPM, coolant and voltage.](assets/projects/apex/dashboard.png)
- [APEX simulator · Engine page with synthetic telemetry.](assets/projects/apex/engine.png)
- [APEX simulator · Sample fault codes for UI testing. No vehicle was connected.](assets/projects/apex/faults.png)

### OnPole · Six-layer wearable

Turn a dense wearable electronics architecture into a compact, reviewable, and fabrication-ready six-layer PCB while controlling power, sensing, GNSS/RF, wireless charging, and mechanical constraints.

I corrected the schematic, verified footprints, placed and routed the board, and prepared the fabrication and assembly documentation. I also addressed the fabricator’s audit findings and managed the controlled release variants.

**Design decisions**

- Used two continuous ground planes to protect return paths and mixed-signal integrity
- Separated the release into FULL_GNSS and GNSS_LATER assembly variants
- Corrected charger configuration and GNSS back-power risks before fabrication
- Controlled the GNSS path against the fabricator stackup instead of claiming unmeasured RF performance
- Kept physical bring-up as a separate validation gate after production

**Validation**

The board passed the fabricator’s audit and entered production. Bring-up is pending, including measurements of RF, sensors and power behavior.

**Tools and interfaces**

KiCad • ESP32-S3 • GNSS • Mixed-Signal PCB • Qi Power • DFM • Release Control

**Evidence**

- [OnPole Rev A · Six-layer ESP32-S3 wearable with GNSS and battery connections.](assets/projects/onpole-wearable-pcb/wearable-top.webp)
- [OnPole Rev A · KiCad routing around the ESP32-S3 module and sensor interfaces.](assets/projects/onpole-wearable-pcb/wearable-layout.webp)
- [OnPole Rev A · Wearable underside with Qi coil, optical sensor and skin contacts.](assets/projects/onpole-wearable-pcb/wearable-bottom.webp)

### Reverse Engineering a Raspberry Pi CM4 Carrier Board

Rebuild a serviceable carrier while preserving the original connector positions, camera opening and mounting points.

I traced connections from reference material, checked uncertain pin assignments and reconciled the layout with the revised mechanical drawing.

**Design decisions**

- I treated the camera opening and mounting holes as fixed constraints. After the drawing changed, I moved the affected connectors and rerouted around the new mounting holes. I left physical clearance and cable orientation on the prototype checklist.

**Validation**

KiCad reported zero ERC violations, zero DRC errors or warnings, and no unrouted connections. The design handoff is complete. The photographs show the original hardware. Physical fit and power-up of the new design remain unverified.

**Tools and interfaces**

KiCad, CM4, CSI-2, Ethernet, USB-C

**Evidence**

- [KiCad 3D view of the reconstructed four-layer CM4 carrier and terminal blocks.](assets/projects/cm4-carrier/carrier-top.webp)
- [Original reference hardware, component side. The module is removed, exposing both board connectors.](assets/projects/cm4-carrier/original-front.webp)
- [CM4 carrier · Underside with the camera opening and mounting pattern.](assets/projects/cm4-carrier/carrier-bottom.webp)
- [Original reference hardware, camera side. The camera position and mounting holes constrained the new layout.](assets/projects/cm4-carrier/original-rear.webp)
- [CM4 carrier · KiCad routing around the module connectors, mounting holes and enclosure cutout.](assets/projects/cm4-carrier/carrier-layout.webp)

### GRTB001 · RC telemetry

Create a manufacturable multi-sensor telemetry and data-logging board for RC vehicle and boat measurements with precision analog acquisition, protected vehicle power, GNSS/PPS, storage, USB-C, and expansion.

I worked from the electrical baseline through placement, routing, and release checks. I prepared fabrication and assembly outputs, reconciled 185 BOM/CPL references, and delivered the technical handover and factory-test preparation.

**Design decisions**

- Restarted routing after freezing the electrical baseline instead of patching a weak layout
- Used a zero-via native USB pair and a zero-via GNSS RF path
- Selected low-leakage protection for the load-cell inputs
- Documented ADC input-range and MicroSD power-loss limitations explicitly
- Issued a controlled Release 2 revision for the corrected USB implementation

**Validation**

The project is at the pre-fabrication release stage. Hardware bring-up, calibration, and measurements of the acquisition, GNSS, USB, and logging paths are pending.

**Tools and interfaces**

KiCad • ESP32-S3 • ADS131E04 • USB-C • GNSS • Load Cells • Mixed-Signal PCB • DFM

**Evidence**

- [GRTB001 · ESP32-S3 telemetry board with GNSS, microSD and sensor connectors in KiCad 3D Viewer.](assets/projects/grtb001-telemetry/telemetry-top.webp)
- [GRTB001 · Four-layer board layout in KiCad with mixed-signal routing and connector placement.](assets/projects/grtb001-telemetry/telemetry-layout.webp)

### Neon Leon · Smart security

Integrate motion sensing, camera, servo movement, visual and audio outputs, a phone dashboard, and Telegram alerts into a stable Raspberry Pi bench prototype with a clear handoff.

I integrated hardware and software across three cooperating Linux services, implemented the event pipeline and safe-output behavior, diagnosed camera and servo boundary failures, tested alert cooldown and audio backpressure, captured evidence, and prepared the final technical handoff.

**Design decisions**

- Split the system into three cooperating Linux services to isolate failures
- Kept the camera LAN-only and avoided unnecessary cloud exposure
- Used non-blocking Telegram notifications with cooldown handling
- Added a servo output-enable safety gate before allowing movement
- Classified audio-busy responses as controlled backpressure and verified them in the complete sequence

**Validation**

The client accepted the Raspberry Pi bench prototype. I assembled the ESP32 board and started final checks. Live video belonged to the Pi build. The camera in the ESP32 enclosure is cosmetic. Final mechanical acceptance is pending.

**Tools and interfaces**

ESP32 • KiCad • Raspberry Pi Zero 2 W • Python • Linux • systemd • GPIO • I²C • I²S

**Evidence**

- [Neon Leon · Full demonstration of the assembled interactive prototype.](https://drive.google.com/file/d/1S8ndFEWKmoOYXKlvIdmI7ZfTDfD6ledQ/view)

### Auxilio · Capture the Flag

Build an autonomous robot able to navigate a competition maze, avoid obstacles, and complete capture-the-flag tasks under uncertain conditions.

I was responsible for the robot control system and software logic, including sensor integration, navigation behavior, and state machine development.

**Design decisions**

- Used an explicit state-machine architecture
- Combined multiple sensors rather than trusting a single navigation input
- Designed recovery behavior for unpredictable competition states

**Validation**

Our team won first place. The revised controller has not been tested in that competition.

**Tools and interfaces**

ESP32 • Embedded Systems • Robotics • Sensor Fusion • State Machines • C++

**Evidence**

- [Auxilio competition robot with its sensing and drive hardware.](assets/projects/ctf-robot/01.webp)
- [Auxilio V0.2 · Controller board and sensor headers in KiCad 3D Viewer.](assets/projects/ctf-robot/auxilio-top.webp)
- [Auxilio V0.2 · KiCad routing around the controller and peripheral connectors.](assets/projects/ctf-robot/auxilio-layout.webp)
- [Auxilio V0.2 · Underside showing the pin rows and board cutout.](assets/projects/ctf-robot/auxilio-bottom.webp)
- [Auxilio robot inside the maze](assets/projects/ctf-robot/03.jpg)
- [Capture the Flag competition hardware](assets/projects/ctf-robot/04.jpg)
- [First-place award](assets/projects/ctf-robot/06.jpg)
- [Auxilio • Capture the Flag highlights](https://drive.google.com/open?id=1q6E4peKtgWZiOEpSG3EqRzhe38YigY9x&usp=drive_fs)
- [Competition floor • Full run](https://drive.google.com/open?id=160FFuD6hZGsMTHrk2Tj1dGeK4_R4V9nf&usp=drive_fs)

### Formula Student · Suspension design

Develop a Formula Student suspension concept that balances packaging, geometry, structural constraints, and predictable vehicle response.

I designed the suspension geometry and created the full CAD assembly using Autodesk Inventor. I also analyzed suspension kinematics and developed a quarter-car dynamic simulation model in MATLAB/Simulink.

**Design decisions**

- Used a double-wishbone architecture
- Iterated camber, caster, toe, and travel behavior
- Combined full CAD packaging with quarter-car dynamic simulation
- Used kinematic analysis to evaluate heave and wheel-alignment behavior

**Validation**

The study covers CAD and simulation. Physical validation is pending.

**Tools and interfaces**

Autodesk Inventor • MATLAB • Simulink • OptimumKinematics • Vehicle Dynamics • Mechanical Design

**Evidence**

- [Double-wishbone suspension geometry and hard points in Autodesk Inventor.](assets/projects/suspension/geometry.webp)
- [Quarter-car CAD view showing the suspension links.](assets/projects/suspension/03.jpg)
- [Quarter-car model in Simulink.](assets/projects/suspension/04.jpg)
- [Simulated response for the selected damping coefficient.](assets/projects/suspension/05.jpg)
- [Suspension kinematics model.](assets/projects/suspension/06.jpg)
- [Kinematic analysis at 30 mm heave.](assets/projects/suspension/07.jpg)
- [Wheel alignment results at 30 mm heave.](assets/projects/suspension/08.jpg)

### Gesture-controlled RC car

Translate wearable hand motion into reliable low-latency vehicle commands through a custom transmitter PCB and embedded receiver.

I designed and developed both the transmitter and receiver systems, including the custom PCB for the gesture-control glove. I implemented the embedded firmware, wireless communication, gesture processing logic, and motor control system for real-time vehicle movement.

**Design decisions**

- Separated wearable sensing from vehicle motor control
- Applied calibration and filtering to stabilize gesture recognition
- Optimized the custom glove PCB for compact wearable integration

**Validation**

The original vehicle responded to wireless hand gestures. The updated glove and shield require combined road testing.

**Tools and interfaces**

Arduino • Embedded Systems • PCB Design • Accelerometer Sensors • Wireless Communication • Motor Drivers • C++ • Hardware Prototyping

**Evidence**

- [Assembled gesture-controlled car · Side view of the chassis and electronics.](assets/projects/hand-gesture-rc/car-side.webp)
- [Front view of the assembled car with the ultrasonic sensor above the chassis.](assets/projects/hand-gesture-rc/car-front.webp)
- [Rear view of the battery holder and drive assembly.](assets/projects/hand-gesture-rc/car-rear.webp)
- [Glove V0.2 · Nano transmitter and motion sensor headers in KiCad 3D Viewer.](assets/projects/hand-gesture-rc/glove-top.webp)
- [Receiver shield V0.2 · Uno shield with connectors for vehicle electronics.](assets/projects/hand-gesture-rc/shield-top.webp)
- [Glove V0.2 · KiCad routing between the Nano, motion sensor and radio headers.](assets/projects/hand-gesture-rc/glove-layout.webp)
- [Glove V0.2 · Underside of the wearable transmitter showing the through-hole connections.](assets/projects/hand-gesture-rc/glove-bottom.webp)
- [Receiver shield V0.2 · KiCad routing from the Uno headers to the control interfaces.](assets/projects/hand-gesture-rc/shield-layout.webp)
- [Receiver shield V0.2 · Underside showing the header footprint that mates with the Uno.](assets/projects/hand-gesture-rc/shield-bottom.webp)
- [Earlier driving demonstration · Wrist gestures controlling the original car.](https://drive.google.com/open?id=1-dadFymKeD62kwnSnRUXCa-0tyz-Z_tt&usp=drive_fs)

### RoboSoccer robot

Develop the robot’s movement and control for the competition tasks.

I contributed to the control system and movement logic. Teammates contributed the mechanical structure and assembly.

**Design decisions**

- I separated movement commands from the chassis build so I could concentrate on drive behavior while teammates handled mechanical integration.

**Validation**

Our team built the competition robot. My work focused on movement commands and the drive controller.

**Tools and interfaces**

Robotics • Embedded systems • Motor control

**Evidence**

- [Team-built chassis with drive motors and electronics installed.](assets/projects/robosoccer_robot/01.webp)
- [Wiring and wheel arrangement from above.](assets/projects/robosoccer_robot/02.jpg)
- [At the RoboSoccer competition with our robot.](assets/projects/robosoccer_robot/03.jpg)

### Discrete logic clock

Implement stable hours, minutes, and seconds using discrete sequential logic without a microcontroller.

I designed the complete circuit architecture, implemented the hardware connections on breadboards, created and tested the Proteus simulation, and debugged timing and counter synchronization issues throughout the project.

**Design decisions**

- Used NE555 pulse generation with cascaded BCD counters
- Implemented explicit carry and rollover logic
- Validated the architecture in Proteus before hardware debugging

**Validation**

The breadboard build counted and displayed hours, minutes and seconds.

**Tools and interfaces**

Digital Electronics • Logic Gates • NE555  • Proteus • Breadboard Prototyping • Hardware Debugging

**Evidence**

- [Six seven-segment digits driven by discrete counter circuits.](assets/projects/digital_clock_logic_circuit/01.webp)
- [Powered breadboard build with the clock running.](assets/projects/digital_clock_logic_circuit/02.jpg)
- [Display and counter wiring on the breadboard.](assets/projects/digital_clock_logic_circuit/04.jpg)
- [Logic circuit simulation in Proteus.](assets/projects/digital_clock_logic_circuit/05.jpg)

### Sonic Guard · Ultrasonic driver

Route the switching stage within a fixed outline and verify the transducer drive experimentally.

I mapped firmware signals, placed the power components and routed the two-layer board.

**Design decisions**

- Transducer selection affects the drive stage, so the output still needs checking against the selected part.

**Validation**

The layout is under review. Measurements on the new design are needed to verify supply behavior, temperature and acoustic output.

**Tools and interfaces**

KiCad, H-bridge, PWM

**Evidence**

Design review only. Hardware images and measurements are pending.

### Motor360 · Position control

Find a set of gains worth retesting on the real motor.

I compared the recorded response with the model prediction.

**Design decisions**

- I kept the existing controller interface so the two sets of gains can be compared on the same rig.

**Validation**

In simulation the final PID settled in 0.174 s with 1.47% overshoot, versus 0.999 s for the original model. The video documents a separate bench run. The optimized response still needs hardware confirmation.

**Tools and interfaces**

MATLAB, Simulink, PID control, Arduino and encoder feedback

**Evidence**

- [Mechanical layout of the DC motor position control rig.](assets/projects/motor360/Evidence-CAD.webp)
- [Motor position control • Physical rig test](https://drive.google.com/file/d/18BwWPXVnv8zGVxf9AxPL4_5qcITa6V11/view)
- [Controller interface during a bench run.](assets/projects/motor360/Evidence-Bench_05.png)
- [Simulink position feedback model.](assets/projects/motor360/Simulation-Diagram.webp)
- [Simulated response with the original controller.](assets/projects/motor360/Simulation-Original.png)
- [Comparison of controller responses to the same command.](assets/projects/motor360/Simulation-Comparison.png)
- [Recorded response compared with the fitted model.](assets/projects/motor360/Optimization-Comparison.png)
- [Stability analysis for the modeled loop.](assets/projects/motor360/Simulation-Stability.png)

### Automatic fastener sorter

Track the output of each sorting path while the machine runs.

I worked on the ESP32 control logic, sensor counting and the operator interface, then documented how the electronics and mechanical feed work together.

**Design decisions**

- Moving the bridge changes the opening without cutting another ramp. Widening the gap helps nuts fall but can also catch short bolts.

**Validation**

The physical build and individual checks are documented. A measured batch test is still needed to report sorting accuracy or throughput.

**Tools and interfaces**

SOLIDWORKS, ESP32, C++, OLED, keypad, infrared sensing, PWM and encoder feedback

**Evidence**

- [SOLIDWORKS assembly with the rotary feeder above the output drawers.](assets/projects/fastener-sorter/assembly.webp)
- [Presenting the assembled sorter with its keypad, display and separate collection drawers.](assets/projects/fastener-sorter/prototype.webp)
- [Rotor and vertical drive shaft below the feeder.](assets/projects/fastener-sorter/rotor.png)
- [Three pockets carry fasteners across the stationary deck.](assets/projects/fastener-sorter/deck.png)
- [The adjustable bridge sets the gap between the guide rails.](assets/projects/fastener-sorter/rails.png)
- [ESP32 carrier • Component side of the 74 × 60 mm A5 board.](assets/projects/fastener-sorter/carrier.png)
- [ESP32 carrier • Solder side.](assets/projects/fastener-sorter/solder.png)
- [Sensor timing illustration. A brief reflection cannot rearm the counter.](assets/projects/fastener-sorter/filter.png)
- [Sortline interface in demo mode with simulated counts.](assets/projects/fastener-sorter/sortline.png)
- [Motor test at PWM 120. Two ticks were recorded after the duty command returned to zero.](assets/projects/fastener-sorter/motor.png)

---

## Online admin

Open `/admin.html` on the published site. The admin view lets you edit page sections, create/edit/duplicate/delete projects, add external media, upload compressed images, preview changes, reorder cards by dragging, and publish them to GitHub.

Each project editor also includes **Homepage Cover Framing** controls. The CM4 and gesture car cards pair two views at default framing. Adjust the zoom or focus to switch back to a single image. Choose an image or a video with a poster using the star in the media list, then adjust horizontal focus, vertical focus, and zoom while watching the 16:9 homepage preview.

Project publishing controls include Featured, Hidden, validation status, category filters, and Publication Approval Pending. New and duplicated projects start hidden. Publishing is blocked while any project is awaiting approval.

To publish, connect a **fine-grained GitHub token** restricted to `seif-aldeen/seif-aldeen.github.io` with **Contents: Read and write**. Use a short expiration date. The token is held only in memory for the current browser tab; it is not saved to localStorage, IndexedDB, the repository, or the website.

Publishing creates GitHub commits. GitHub Pages then updates automatically, so there is no manual download/re-upload cycle.

## Content files

- `portfolio-data.json` contains project text and media references.
- `portfolio-data.js` is the synchronized direct-open fallback used when the site is opened from disk.
- `site-content.json` and `site-content.js` contain the matching online-edit and direct-open page-section data.
- Uploaded project images are stored under `assets/projects/<project-id>/` rather than embedded inside JSON.
- Optional rating and client-feedback fields connect an Upwork review to the correct project.
- Objective, engineering decisions, milestones, evidence, results, and lifecycle status form a consistent case-study structure.

The public collection is in portfolio-data.json and its direct-open fallback. The local-only archive in assets/private-projects.js is excluded from Git and is never loaded by visitors. Keep it private. Approval pending blocks content publishing, including hidden entries. Hidden content in public data can still be read.

The hero uses assets/project-reel.mp4 and assets/project-poster.webp. The opening sequence mixes two five-second video clips (Auxilio and the gesture car) with an OnPole board view and an APEX simulator screen. Playback pauses offscreen. Reduced-motion and data-saving visitors start with a poster.

## Release checks

Publish only after approval. Use the reviewed public file list for each deployment. Check the staged file list against those paths. Never upload this directory wholesale. Preserve the existing remote résumé when updating the site. Ignore rules do not remove previously published files. Remove obsolete client schematic previews and other unapproved assets from the existing Pages source during the approved deployment and verify their public URLs no longer serve them. A public Git history may retain previous files.

Deploy the HTML, JavaScript, CSS and referenced media together for the first release. The admin publishes content only. After a GitHub save the production admin checks both live JS data files and reports whether the update reached Pages. Recheck the affected media separately. Unsaved browser drafts are local to the browser and origin. Do not upload confidential files even as drafts.

## Local preview

For the most accurate preview, serve the directory through a local web server. Opening `index.html` directly is also supported through the synchronized JavaScript fallback, so it no longer drops back to the old four-project list.

Project videos are click-to-play and are not embedded on initial page load. The hero video retains the original visual style, uses a static poster immediately, loads after critical content, and is skipped for reduced-motion or data-saving visitors.

## Lifecycle wording

- OnPole: entered board production; physical bring-up pending.
- GRTB001: pre-fabrication; physical PCBA validation pending.
- Neon Leon: client-accepted bench build, assembled follow-on prototype, and assembled ESP32 carrier. Final validation is pending.

Do not publish client credentials, private prices, BOMs, Gerbers, design sources, or unapproved client material.
