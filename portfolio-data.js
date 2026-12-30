window.PORTFOLIO_DATA = [
  {
    "id": "pocketbench",
    "title": "PocketBench PT01 · All-in-One Electronics Tester",
    "label": "My first product · In development",
    "tags": [
      "Component testing",
      "RC & servo",
      "I²C & UART",
      "ESP32",
      "KiCad",
      "SPI"
    ],
    "description": "Is it the servo, the signal or the wiring? I designed PocketBench to check components, read RC pulses and drive a servo from one handheld ESP32 tester.",
    "status": "Design & simulation",
    "statusTone": "progress",
    "categories": [
      "PCB Design",
      "Embedded Systems"
    ],
    "images": [
      {
        "type": "image",
        "src": "assets/projects/pocketbench/enclosure.webp",
        "alt": "PocketBench PT01 · Enclosure CAD with the display opening, dial and front controls."
      },
      {
        "type": "image",
        "src": "assets/projects/pocketbench/pt01-top.webp",
        "alt": "PocketBench PT01 · Component placement around the input terminals and rotary encoder."
      },
      {
        "type": "image",
        "src": "assets/projects/pocketbench/pt01-layout.webp",
        "alt": "PocketBench PT01 · KiCad routing for the measurement and control interfaces."
      },
      {
        "type": "image",
        "src": "assets/projects/pocketbench/pt01-bottom.webp",
        "alt": "PocketBench PT01 · Underside showing the copper tracks and through-hole connections."
      },
      {
        "type": "image",
        "src": "assets/projects/pocketbench/faceplate.webp",
        "alt": "Front panel CAD showing the display cutout and control spacing."
      },
      {
        "type": "image",
        "src": "assets/projects/pocketbench/rear-shell.webp",
        "alt": "Interior of the rear shell showing the mounting features and available board space."
      }
    ],
    "coverSettings": {
      "focusX": 50,
      "focusY": 50,
      "zoom": 1
    },
    "rating": "",
    "reviewTitle": "",
    "reviewText": "",
    "reviewDate": "",
    "hidden": false,
    "featured": true,
    "approvalPending": false,
    "detail": {
      "overview": "When a steering servo stops responding, I want to check the receiver pulse and try the servo independently. PocketBench PT01 is my first product, a handheld electronics tester designed to handle both jobs. The same touchscreen and rotary dial also give access to component checks, serial diagnostics and SD logging.",
      "role": "I designed the PCB and enclosure, wrote the ESP32 firmware and built an interactive simulator to test the controls before assembling the hardware.",
      "highlights": "Component checks — resistance, capacitance, diodes, LEDs and switches\nRobotics — read RC pulses, adjust servo position and generate test signals\nCommunication — scan I²C devices, use a UART bridge and configure HC-05 modules\nTest records — log readings to an SD card",
      "decisions": "I paired a touchscreen for choosing a test with a rotary encoder for fine adjustments. A dedicated STOP control and timed outputs let the operator end a test without navigating back through the menus.",
      "results": "I exercised the menus and controls with simulated inputs. Physical measurements, calibration and protection tests are next. The PCB images show the design in KiCad.",
      "technologies": "ESP32 · KiCad · C++ · SPI · I²C · UART · Touchscreen · Rotary encoder",
      "milestones": "",
      "deliverables": "KiCad placement, routing and board views\nFront panel and rear enclosure CAD\nESP32 firmware and interactive controls simulator",
      "challenges": "",
      "objective": "Give robotics builders a way to isolate a fault at the workbench or beside the chassis without setting up a separate test rig for each check."
    },
    "repository": "pocketbench-pt01"
  },
  {
    "id": "apex",
    "title": "APEX · Wireless vehicle diagnostics",
    "label": "Automotive / Embedded systems",
    "description": "I designed a wireless dashboard for a SEAT Ibiza 2E 8V. An ESP32 drives the display and an ESP32-C3 handles the diagnostic plug. These readings come from the simulator.",
    "status": "Firmware compiled · Vehicle tests pending",
    "statusTone": "progress",
    "categories": [
      "Embedded Systems",
      "PCB Design"
    ],
    "tags": [
      "ESP32-C3",
      "K-Line",
      "Classic CAN",
      "ESP32",
      "C++",
      "SOLIDWORKS"
    ],
    "featured": true,
    "hidden": false,
    "approvalPending": false,
    "coverSettings": {
      "focusX": 50,
      "focusY": 50,
      "zoom": 1
    },
    "rating": "",
    "reviewTitle": "",
    "reviewText": "",
    "reviewDate": "",
    "images": [
      {
        "type": "image",
        "src": "assets/projects/apex/dashboard.png",
        "alt": "APEX simulator · Driver display with illustrative speed, RPM, coolant and voltage."
      },
      {
        "type": "image",
        "src": "assets/projects/apex/engine.png",
        "alt": "APEX simulator · Engine page with synthetic telemetry."
      },
      {
        "type": "image",
        "src": "assets/projects/apex/faults.png",
        "alt": "APEX simulator · Sample fault codes for UI testing. No vehicle was connected."
      }
    ],
    "detail": {
      "overview": "I started APEX to give a SEAT Ibiza 2E 8V a compact driver display while keeping diagnostic electronics near the vehicle connector. A local web simulator lets me check the interface before connecting to a car.",
      "objective": "Keep the driving view legible at a glance and move detailed readings and faults to separate screens.",
      "role": "I designed the display and plug architecture, developed the firmware and browser simulator, and worked through PCB placement and enclosure fit in the mechanical assembly.",
      "highlights": "ESP32 touchscreen dashboard and ESP32-C3 diagnostic plug\nLocal Wi-Fi connection between the two units\nSeparate K-Line (KW1281) and classic CAN interfaces",
      "decisions": "The plug handles the engine interface while the display handles interaction. The firmware selects one protocol per boot and leaves ECU communication disabled by default. Simulated values let me test screens without vehicle traffic.",
      "milestones": "Built the 4:3 browser preview with simulated driving and fault scenarios.\nCompiled both firmware targets and tested event storage with simulated inputs.\nReviewed the display housing and plug assembly in CAD.",
      "deliverables": "Dashboard, engine data and fault screen previews\nTwo firmware targets and a mechanical fit study",
      "challenges": "The vehicle connection still needs independent verification. I kept device communication separate from the simulator so a working screen cannot be mistaken for a successful ECU session.",
      "results": "Both firmware targets compiled. Synthetic telemetry and mocked storage exercised event recording and alerts. The images show simulation only. Electrical testing, physical fit and vehicle compatibility remain unverified.",
      "technologies": "ESP32 · ESP32-C3 · Arduino C++ · Wi-Fi · K-Line · Classic CAN · KiCad · SOLIDWORKS · HTML/JavaScript"
    },
    "repository": "apex-vehicle-dashboard"
  },
  {
    "id": "onpole-wearable-pcb",
    "label": "PCB Design / Embedded Hardware",
    "title": "OnPole · Six-layer wearable",
    "description": "I routed GNSS, optical sensing and Qi charging on a 47 × 32 mm ESP32-S3 board. It passed the fabrication audit and entered production.",
    "tags": [
      "KiCad",
      "ESP32-S3",
      "6-Layer PCB",
      "GNSS / RF",
      "Manufacturing Release"
    ],
    "images": [
      {
        "type": "image",
        "src": "assets/projects/onpole-wearable-pcb/wearable-top.webp",
        "alt": "OnPole Rev A · Six-layer ESP32-S3 wearable with GNSS and battery connections."
      },
      {
        "type": "image",
        "src": "assets/projects/onpole-wearable-pcb/wearable-layout.webp",
        "alt": "OnPole Rev A · KiCad routing around the ESP32-S3 module and sensor interfaces."
      },
      {
        "type": "image",
        "src": "assets/projects/onpole-wearable-pcb/wearable-bottom.webp",
        "alt": "OnPole Rev A · Wearable underside with Qi coil, optical sensor and skin contacts."
      }
    ],
    "detail": {
      "overview": "A 47 × 32 mm, 1.2 mm six-layer wearable platform developed through five client-approved milestones: electrical correction, footprint and library control, placement and routing, design review, and controlled manufacturing release. The board combines ESP32-S3 processing, GNSS, optical biometrics, IMU, precision analog capture, flash, Qi input, Li-ion charging, and service interfaces.",
      "role": "I corrected the schematic, verified footprints, placed and routed the board, and prepared the fabrication and assembly documentation. I also addressed the fabricator’s audit findings and managed the controlled release variants.",
      "highlights": "Five design milestones completed and approved\n47 × 32 mm board at 1.2 mm thickness\nSix-layer stack with two continuous ground planes\nESP32-S3, GNSS, optical sensing, IMU, ADC, Qi and Li-ion power\nControlled GNSS routing and two assembly variants\nERC 0, zero unconnected pads, and release checksums",
      "challenges": "The work required honest correction of charger configuration, custom-library integrity, GNSS back-power risk, RF/mechanical constraints, and component availability before fabrication.",
      "results": "The board passed the fabricator’s audit and entered production. Bring-up is pending, including measurements of RF, sensors and power behavior.",
      "technologies": "KiCad • ESP32-S3 • GNSS • Mixed-Signal PCB • Qi Power • DFM • Release Control",
      "milestones": "M1 — Architecture and electrical correction: reviewed requirements and corrected charger, power, sensor, and interface risks\nM2 — Library and component control: validated symbols, footprints, sourcing constraints, and mechanical budget\nM3 — Placement and routing: completed the compact six-layer layout with controlled power, ground, and GNSS strategy\nM4 — Design review: closed ERC, connectivity, mechanical, RF, and release-readiness findings\nM5 — Manufacturing release: issued controlled FULL_GNSS and GNSS_LATER variants, passed the fabricator content audit, and entered board production",
      "deliverables": "Variant-controlled fabrication packages and release checksums\nAssembly, placement, manufacturing, and release-review documentation\nKiCad board renders and routing view",
      "objective": "Turn a dense wearable electronics architecture into a compact, reviewable, and fabrication-ready six-layer PCB while controlling power, sensing, GNSS/RF, wireless charging, and mechanical constraints.",
      "decisions": "Used two continuous ground planes to protect return paths and mixed-signal integrity\nSeparated the release into FULL_GNSS and GNSS_LATER assembly variants\nCorrected charger configuration and GNSS back-power risks before fabrication\nControlled the GNSS path against the fabricator stackup instead of claiming unmeasured RF performance\nKept physical bring-up as a separate validation gate after production"
    },
    "coverSettings": {
      "focusX": 50,
      "focusY": 48,
      "zoom": 1
    },
    "rating": "5.0",
    "reviewTitle": "PCB Layout & Routing from Finished KiCad Schematic (Wearable, GPS Antenna)",
    "reviewText": "The board passed the fabricator’s audit and is now in production. I would hire him again.",
    "reviewDate": "Aug 9, 2026 - Aug 15, 2026",
    "featured": true,
    "hidden": false,
    "approvalPending": false,
    "status": "Production · Bring-up pending",
    "statusTone": "production",
    "categories": [
      "PCB Design",
      "Embedded Systems"
    ],
    "repository": "onpole-wearable-pcb"
  },
  {
    "id": "cm4-carrier",
    "title": "Reverse Engineering a Raspberry Pi CM4 Carrier Board",
    "label": "Reverse engineering / KiCad",
    "tags": [
      "KiCad",
      "CM4",
      "CSI-2",
      "Ethernet",
      "USB-C"
    ],
    "description": "I reconstructed a four-layer CM4 carrier from measurements and board photos, matching the existing connectors, camera opening and mounting holes.",
    "status": "Design delivered",
    "statusTone": "prefab",
    "categories": [
      "PCB Design",
      "Embedded Systems"
    ],
    "images": [
      {
        "type": "image",
        "src": "assets/projects/cm4-carrier/carrier-top.webp",
        "alt": "KiCad 3D view of the reconstructed four-layer CM4 carrier and terminal blocks."
      },
      {
        "type": "image",
        "src": "assets/projects/cm4-carrier/original-front.webp",
        "alt": "Original reference hardware, component side. The module is removed, exposing both board connectors."
      },
      {
        "type": "image",
        "src": "assets/projects/cm4-carrier/carrier-bottom.webp",
        "alt": "CM4 carrier · Underside with the camera opening and mounting pattern."
      },
      {
        "type": "image",
        "src": "assets/projects/cm4-carrier/original-rear.webp",
        "alt": "Original reference hardware, camera side. The camera position and mounting holes constrained the new layout."
      },
      {
        "type": "image",
        "src": "assets/projects/cm4-carrier/carrier-layout.webp",
        "alt": "CM4 carrier · KiCad routing around the module connectors, mounting holes and enclosure cutout."
      }
    ],
    "coverSettings": {
      "focusX": 50,
      "focusY": 50,
      "zoom": 1
    },
    "rating": "5.0",
    "reviewTitle": "CM4 carrier · Upwork review excerpt",
    "reviewText": "Outstanding PCB reverse-engineering and KiCad 4-layer carrier board design!",
    "reviewDate": "December 10, 2026",
    "hidden": false,
    "featured": true,
    "approvalPending": false,
    "detail": {
      "overview": "The new carrier had to fit the existing enclosure. I used photographs of the original PCB and the supplied measurements to reconstruct the interfaces, then checked the connector positions against the latest mechanical drawing.",
      "role": "I traced connections from reference material, checked uncertain pin assignments and reconciled the layout with the revised mechanical drawing.",
      "highlights": "Seven schematic sheets and four copper layers\nCamera, Ethernet, RFID and four load-cell channels\n151 fitted references matched across the component and placement records",
      "decisions": "I treated the camera opening and mounting holes as fixed constraints. After the drawing changed, I moved the affected connectors and rerouted around the new mounting holes. I left physical clearance and cable orientation on the prototype checklist.",
      "results": "KiCad reported zero ERC violations, zero DRC errors or warnings, and no unrouted connections. The design handoff is complete. The photographs show the original hardware. Physical fit and power-up of the new design remain unverified.",
      "technologies": "KiCad, CM4, CSI-2, Ethernet, USB-C",
      "milestones": "Feasibility — Resolve connector orientation and dimensions with additional measurements.\nHandoff — Route the carrier, reconcile the revised drill pattern and prepare fabrication and assembly data.",
      "deliverables": "Editable schematic and PCB\nFabrication, drill and assembly data\nRoute-length checks and prototype test plan",
      "challenges": "",
      "objective": "Rebuild a serviceable carrier while preserving the original connector positions, camera opening and mounting points."
    },
    "repository": "cm4-carrier-reconstruction"
  },
  {
    "id": "grtb001-telemetry",
    "label": "Mixed-Signal PCB / Data Acquisition",
    "title": "GRTB001 · RC telemetry",
    "description": "I routed a four-layer data logger with precision load-cell inputs, GNSS timing and microSD storage. Hardware testing is pending.",
    "tags": [
      "ESP32-S3",
      "ADS131E04",
      "USB-C",
      "GNSS / RF",
      "4-Layer PCB"
    ],
    "images": [
      {
        "type": "image",
        "src": "assets/projects/grtb001-telemetry/telemetry-top.webp",
        "alt": "GRTB001 · ESP32-S3 telemetry board with GNSS, microSD and sensor connectors in KiCad 3D Viewer."
      },
      {
        "type": "image",
        "src": "assets/projects/grtb001-telemetry/telemetry-layout.webp",
        "alt": "GRTB001 · Four-layer board layout in KiCad with mixed-signal routing and connector placement."
      }
    ],
    "detail": {
      "overview": "A four-layer ESP32-S3 telemetry and data-logger PCB for RC vehicle and boat measurements. Release 2 combines three simultaneous load-cell channels through ADS131E04 acquisition, GNSS/PPS, IMU sensing, MicroSD logging, USB-C service, protected 4S power, and expansion interfaces.",
      "role": "I worked from the electrical baseline through placement, routing, and release checks. I prepared fabrication and assembly outputs, reconciled 185 BOM/CPL references, and delivered the technical handover and factory-test preparation.",
      "highlights": "Manufacturing Release 2 and 66-file handoff package\nApproximately 89.75 × 77.10 mm, four layers\nThree simultaneous low-level load-cell channels\nZero-via native USB pair and GNSS RF path\nERC, DRC, parity, and unconnected items at zero\n185 matched BOM/CPL references plus factory-test preparation",
      "challenges": "I restarted routing after freezing the electrical baseline, corrected genuine ERC and pad-net issues, quantified ADC input-range limitations, documented MicroSD power-loss boundaries, and issued a controlled USB release revision instead of hiding unresolved risks.",
      "results": "The project is at the pre-fabrication release stage. Hardware bring-up, calibration, and measurements of the acquisition, GNSS, USB, and logging paths are pending.",
      "technologies": "KiCad • ESP32-S3 • ADS131E04 • USB-C • GNSS • Load Cells • Mixed-Signal PCB • DFM",
      "milestones": "M1 — Electrical and architectural baseline: froze interfaces, acquisition path, protected power, GNSS/PPS, IMU, storage, USB-C, and expansion requirements\nM2 — Manufacturing Release 2: completed four-layer layout, restarted routing where needed, closed ERC/DRC/parity findings, and issued the corrected USB release\nM3 — Documentation and factory test: completed assembly views, fabrication notes, procurement controls, bring-up planning, and the factory-test package",
      "deliverables": "Controlled fabrication and assembly outputs\n185 matched BOM/CPL references for procurement and assembly\nRelease notes, factory-test preparation, and technical handover\nKiCad board renders and routing view",
      "objective": "Create a manufacturable multi-sensor telemetry and data-logging board for RC vehicle and boat measurements with precision analog acquisition, protected vehicle power, GNSS/PPS, storage, USB-C, and expansion.",
      "decisions": "Restarted routing after freezing the electrical baseline instead of patching a weak layout\nUsed a zero-via native USB pair and a zero-via GNSS RF path\nSelected low-leakage protection for the load-cell inputs\nDocumented ADC input-range and MicroSD power-loss limitations explicitly\nIssued a controlled Release 2 revision for the corrected USB implementation"
    },
    "coverSettings": {
      "focusX": 50,
      "focusY": 48,
      "zoom": 1
    },
    "rating": "",
    "reviewTitle": "",
    "reviewText": "",
    "reviewDate": "",
    "featured": true,
    "hidden": false,
    "approvalPending": false,
    "status": "Pre-fabrication",
    "statusTone": "prefab",
    "categories": [
      "PCB Design",
      "Embedded Systems"
    ],
    "repository": "grtb001-rc-telemetry"
  },
  {
    "id": "neon-leon-security",
    "label": "Embedded Linux / Hardware Integration",
    "title": "Neon Leon · Smart security",
    "description": "I built a Raspberry Pi security prototype, then simplified the physical build with a custom ESP32 PCB.",
    "tags": [
      "Raspberry Pi",
      "ESP32",
      "KiCad",
      "Python"
    ],
    "images": [
      {
        "type": "video",
        "src": "https://drive.google.com/file/d/1S8ndFEWKmoOYXKlvIdmI7ZfTDfD6ledQ/view",
        "poster": "assets/projects/neon-leon-security/prototype-poster.webp",
        "alt": "Neon Leon · Full demonstration of the assembled interactive prototype."
      }
    ],
    "detail": {
      "overview": "A motion event on the Raspberry Pi triggered a sequence of reactions, including servo movement, sound and an alert. The client accepted the bench demonstration. I then integrated the electronics into the enclosure and simplified the wiring with a custom ESP32 board.",
      "role": "I integrated hardware and software across three cooperating Linux services, implemented the event pipeline and safe-output behavior, diagnosed camera and servo boundary failures, tested alert cooldown and audio backpressure, captured evidence, and prepared the final technical handoff.",
      "highlights": "Five milestone handoffs completed\nThree-direction PIR sensing and smooth servo pan\nOV5647 LAN-only camera service\nI²S audio, transistor-driven eye LEDs, dashboard, and Telegram alerts\nTen final tests passed\nThree services active with zero restarts at the final gate\nBench run — Three services recorded zero restarts. The Pi reported 44.0–46.2 °C during the recorded checks.\nRev A1 — 76 × 56 mm through-hole PCB with bottom-side routing and no wire bridges.",
      "challenges": "Camera enumeration required a physical reconnection and retest. A low servo output-enable safety gate was corrected before motion was accepted. An audio-busy response was classified as expected backpressure rather than a false event failure, then verified in the complete sequence.",
      "results": "The client accepted the Raspberry Pi bench prototype. I assembled the ESP32 board and started final checks. Live video belonged to the Pi build. The camera in the ESP32 enclosure is cosmetic. Final mechanical acceptance is pending.",
      "technologies": "ESP32 • KiCad • Raspberry Pi Zero 2 W • Python • Linux • systemd • GPIO • I²C • I²S",
      "milestones": "M1 — Hardware baseline: verified Raspberry Pi, camera interface, PIR channels, PWM controller, audio path, and power assumptions\nM2 — Motion and outputs: integrated three-direction PIR sensing, smooth servo pan, and transistor-driven LED eyes\nM3 — Camera: established stable LAN-only live view and day/night operating modes\nM4 — Services and alerts: integrated dashboard, I²S audio, Telegram notification flow, and production service configuration\nM5 — Bench integration: executed the complete event sequence, ten-test regression gate, evidence capture and bench handoff\nPhysical prototype — Integrated motion and sensing hardware into the enclosure.\nRev A1 — Designed a single-sided, through-hole ESP32 board for the physical prototype and prepared its firmware. Hardware validation remains separate from the earlier Raspberry Pi demo.",
      "deliverables": "Raspberry Pi bench demonstration accepted across five milestones\nFull demonstration of the assembled interactive prototype\nCustom ESP32 PCB and firmware for the follow-on build",
      "objective": "Integrate motion sensing, camera, servo movement, visual and audio outputs, a phone dashboard, and Telegram alerts into a stable Raspberry Pi bench prototype with a clear handoff.",
      "decisions": "Split the system into three cooperating Linux services to isolate failures\nKept the camera LAN-only and avoided unnecessary cloud exposure\nUsed non-blocking Telegram notifications with cooldown handling\nAdded a servo output-enable safety gate before allowing movement\nClassified audio-busy responses as controlled backpressure and verified them in the complete sequence"
    },
    "coverSettings": {
      "focusX": 50,
      "focusY": 50,
      "zoom": 1
    },
    "rating": "5.0",
    "reviewTitle": "Smart security device",
    "reviewText": "So great to work with and so detailed and quick communicator!!",
    "reviewDate": "Aug 10, 2026 - Aug 24, 2026",
    "featured": true,
    "hidden": false,
    "approvalPending": false,
    "status": "Bench accepted · Final tests in progress",
    "statusTone": "progress",
    "categories": [
      "Embedded Systems",
      "IoT"
    ],
    "repository": "neon-leon-prototype"
  },
  {
    "id": "ctf-robot",
    "label": "Robotics",
    "title": "Auxilio · Capture the Flag",
    "description": "I worked on sensor integration and navigation for our team’s first-place robot. See the competition run and revised controller board.",
    "tags": [
      "ESP32",
      "Autonomous Robotics",
      "Sensor Fusion"
    ],
    "images": [
      {
        "src": "assets/projects/ctf-robot/01.webp",
        "alt": "Auxilio competition robot with its sensing and drive hardware.",
        "type": "image"
      },
      {
        "type": "image",
        "src": "assets/projects/ctf-robot/auxilio-top.webp",
        "alt": "Auxilio V0.2 · Controller board and sensor headers in KiCad 3D Viewer."
      },
      {
        "type": "image",
        "src": "assets/projects/ctf-robot/auxilio-layout.webp",
        "alt": "Auxilio V0.2 · KiCad routing around the controller and peripheral connectors."
      },
      {
        "type": "image",
        "src": "assets/projects/ctf-robot/auxilio-bottom.webp",
        "alt": "Auxilio V0.2 · Underside showing the pin rows and board cutout."
      },
      {
        "src": "assets/projects/ctf-robot/03.jpg",
        "alt": "Auxilio robot inside the maze",
        "type": "image"
      },
      {
        "src": "assets/projects/ctf-robot/04.jpg",
        "alt": "Capture the Flag competition hardware",
        "type": "image"
      },
      {
        "src": "assets/projects/ctf-robot/06.jpg",
        "alt": "First-place award",
        "type": "image"
      },
      {
        "src": "https://drive.google.com/open?id=1q6E4peKtgWZiOEpSG3EqRzhe38YigY9x&usp=drive_fs",
        "alt": "Auxilio • Capture the Flag highlights",
        "type": "video",
        "poster": "assets/projects/ctf-robot/highlights.webp"
      },
      {
        "src": "https://drive.google.com/open?id=160FFuD6hZGsMTHrk2Tj1dGeK4_R4V9nf&usp=drive_fs",
        "alt": "Competition floor • Full run",
        "type": "video",
        "poster": "assets/projects/ctf-robot/run.webp"
      }
    ],
    "detail": {
      "overview": "Our team built Auxilio to navigate a maze during the IEEE HSB Capture the Flag competition. The competition videos show the robot that won first place. The controller views document the later V0.2 design.",
      "objective": "Build an autonomous robot able to navigate a competition maze, avoid obstacles, and complete capture-the-flag tasks under uncertain conditions.",
      "role": "I was responsible for the robot control system and software logic, including sensor integration, navigation behavior, and state machine development.",
      "highlights": "Autonomous navigation\nSensor fusion implementation\nState machine architecture\nESP32-based embedded control\nObstacle avoidance logic\nCompetition strategy implementation\nReal-time decision making",
      "milestones": "Integrated sensor readings into the navigation state machine.\nCalibrated the sensors and synchronized the drive motors for the competition run.\nRevised the controller PCB after the competition.",
      "decisions": "Used an explicit state-machine architecture\nCombined multiple sensors rather than trusting a single navigation input\nDesigned recovery behavior for unpredictable competition states",
      "deliverables": "Competition run and first-place award\nV0.2 controller placement, routing and underside views",
      "challenges": "The robot had to react to obstacles while keeping the two drive motors in sync. I worked on sensor calibration and the transitions between navigation states.",
      "results": "Our team won first place. The revised controller has not been tested in that competition.",
      "technologies": "ESP32 • Embedded Systems • Robotics • Sensor Fusion • State Machines • C++"
    },
    "coverSettings": {
      "focusX": 50,
      "focusY": 50,
      "zoom": 1
    },
    "rating": "",
    "reviewTitle": "",
    "reviewText": "",
    "reviewDate": "",
    "featured": true,
    "hidden": false,
    "approvalPending": false,
    "status": "1st place · Robotics",
    "statusTone": "success",
    "categories": [
      "Robotics",
      "Embedded Systems"
    ],
    "repository": "auxilio-ctf-robot"
  },
  {
    "id": "suspension",
    "label": "Vehicle dynamics / CAD",
    "title": "Formula Student · Suspension design",
    "description": "I modelled double-wishbone geometry in Inventor and explored suspension response with a quarter-car simulation.",
    "tags": [
      "Autodesk Inventor",
      "MATLAB / Simulink",
      "Vehicle Dynamics"
    ],
    "images": [
      {
        "type": "image",
        "src": "assets/projects/suspension/geometry.webp",
        "alt": "Double-wishbone suspension geometry and hard points in Autodesk Inventor."
      },
      {
        "src": "assets/projects/suspension/03.jpg",
        "alt": "Quarter-car CAD view showing the suspension links.",
        "type": "image"
      },
      {
        "src": "assets/projects/suspension/04.jpg",
        "alt": "Quarter-car model in Simulink.",
        "type": "image"
      },
      {
        "src": "assets/projects/suspension/05.jpg",
        "alt": "Simulated response for the selected damping coefficient.",
        "type": "image"
      },
      {
        "src": "assets/projects/suspension/06.jpg",
        "alt": "Suspension kinematics model.",
        "type": "image"
      },
      {
        "src": "assets/projects/suspension/07.jpg",
        "alt": "Kinematic analysis at 30 mm heave.",
        "type": "image"
      },
      {
        "src": "assets/projects/suspension/08.jpg",
        "alt": "Wheel alignment results at 30 mm heave.",
        "type": "image"
      }
    ],
    "detail": {
      "overview": "I studied two questions about the suspension. How would wheel alignment change through travel, and how would the car respond to a road input? I used a kinematic model for the first and a quarter-car simulation for the second.",
      "objective": "Develop a Formula Student suspension concept that balances packaging, geometry, structural constraints, and predictable vehicle response.",
      "role": "I designed the suspension geometry and created the full CAD assembly using Autodesk Inventor. I also analyzed suspension kinematics and developed a quarter-car dynamic simulation model in MATLAB/Simulink.",
      "highlights": "Double wishbone suspension design\nSuspension geometry optimization\nCamber, caster, and toe analysis\nVehicle dynamics simulation\nQuarter-car Simulink model\nLoad transfer and ride analysis\nCAD assembly and packaging",
      "milestones": "Set the suspension hard points in Autodesk Inventor.\nCompared camber, caster and toe through wheel travel.\nStudied the effect of damping in MATLAB/Simulink.",
      "decisions": "Used a double-wishbone architecture\nIterated camber, caster, toe, and travel behavior\nCombined full CAD packaging with quarter-car dynamic simulation\nUsed kinematic analysis to evaluate heave and wheel-alignment behavior",
      "deliverables": "Double-wishbone CAD assembly\nWheel alignment results at 30 mm heave\nQuarter-car model and response plot",
      "challenges": "I used simulation iterations to compare suspension travel, wheel alignment, and dynamic response within the model’s assumptions.",
      "results": "The study covers CAD and simulation. Physical validation is pending.",
      "technologies": "Autodesk Inventor • MATLAB • Simulink • OptimumKinematics • Vehicle Dynamics • Mechanical Design"
    },
    "coverSettings": {
      "focusX": 50,
      "focusY": 50,
      "zoom": 1
    },
    "rating": "",
    "reviewTitle": "",
    "reviewText": "",
    "reviewDate": "",
    "featured": false,
    "hidden": false,
    "approvalPending": false,
    "status": "CAD & simulation",
    "statusTone": "neutral",
    "categories": [
      "Mechanical Design"
    ],
    "repository": "formula-student-suspension"
  },
  {
    "id": "hand-gesture-rc",
    "label": "Robotics",
    "title": "Gesture-controlled RC car",
    "description": "I built a glove that steers a car by wrist tilt. The new revision pairs a Nano transmitter with a custom Uno receiver shield.",
    "tags": [
      "Arduino UNO",
      "PCB Design",
      "Embedded Systems"
    ],
    "images": [
      {
        "type": "image",
        "src": "assets/projects/hand-gesture-rc/car-side.webp",
        "alt": "Assembled gesture-controlled car · Side view of the chassis and electronics."
      },
      {
        "type": "image",
        "src": "assets/projects/hand-gesture-rc/car-front.webp",
        "alt": "Front view of the assembled car with the ultrasonic sensor above the chassis."
      },
      {
        "type": "image",
        "src": "assets/projects/hand-gesture-rc/car-rear.webp",
        "alt": "Rear view of the battery holder and drive assembly."
      },
      {
        "type": "image",
        "src": "assets/projects/hand-gesture-rc/glove-top.webp",
        "alt": "Glove V0.2 · Nano transmitter and motion sensor headers in KiCad 3D Viewer."
      },
      {
        "type": "image",
        "src": "assets/projects/hand-gesture-rc/shield-top.webp",
        "alt": "Receiver shield V0.2 · Uno shield with connectors for vehicle electronics."
      },
      {
        "type": "image",
        "src": "assets/projects/hand-gesture-rc/glove-layout.webp",
        "alt": "Glove V0.2 · KiCad routing between the Nano, motion sensor and radio headers."
      },
      {
        "type": "image",
        "src": "assets/projects/hand-gesture-rc/glove-bottom.webp",
        "alt": "Glove V0.2 · Underside of the wearable transmitter showing the through-hole connections."
      },
      {
        "type": "image",
        "src": "assets/projects/hand-gesture-rc/shield-layout.webp",
        "alt": "Receiver shield V0.2 · KiCad routing from the Uno headers to the control interfaces."
      },
      {
        "type": "image",
        "src": "assets/projects/hand-gesture-rc/shield-bottom.webp",
        "alt": "Receiver shield V0.2 · Underside showing the header footprint that mates with the Uno."
      },
      {
        "src": "https://drive.google.com/open?id=1-dadFymKeD62kwnSnRUXCa-0tyz-Z_tt&usp=drive_fs",
        "alt": "Earlier driving demonstration · Wrist gestures controlling the original car.",
        "type": "video",
        "poster": "assets/projects/hand-gesture-rc/drive.webp"
      }
    ],
    "detail": {
      "overview": "A wrist-mounted accelerometer turns tilt into steering commands. The car receives those commands wirelessly and drives the motors. I added startup mode selection and a neutral-position check to the V0.2 firmware. The chassis photos show the assembled prototype. The driving video documents the earlier build.",
      "role": "I designed and developed both the transmitter and receiver systems, including the custom PCB for the gesture-control glove. I implemented the embedded firmware, wireless communication, gesture processing logic, and motor control system for real-time vehicle movement.",
      "highlights": "Hand gesture-based vehicle control\nCustom PCB design for wearable glove module\nAccelerometer sensor integration\nWireless RF/Bluetooth communication\nReal-time motion processing\nEmbedded motor control system\nDirectional command mapping\nLow-latency response handling\nPower regulation and signal routing",
      "challenges": "One of the biggest challenges was reducing noise and unstable readings from the motion sensor while maintaining responsive control. Multiple calibration and filtering techniques were implemented to improve gesture accuracy and communication stability. PCB routing and compact wearable integration were also optimized for reliable operation.",
      "results": "The original vehicle responded to wireless hand gestures. The updated glove and shield require combined road testing.",
      "technologies": "Arduino • Embedded Systems • PCB Design • Accelerometer Sensors • Wireless Communication • Motor Drivers • C++ • Hardware Prototyping",
      "milestones": "Built and drove the first car with a wireless glove.\nDesigned the V0.2 Nano transmitter and Uno receiver shield.\nAdded mode selection and a neutral-position check to the firmware.",
      "deliverables": "Glove transmitter PCB and vehicle receiver shield\nGesture processing and motor control firmware\nDriving demonstration of the first build",
      "objective": "Translate wearable hand motion into reliable low-latency vehicle commands through a custom transmitter PCB and embedded receiver.",
      "decisions": "Separated wearable sensing from vehicle motor control\nApplied calibration and filtering to stabilize gesture recognition\nOptimized the custom glove PCB for compact wearable integration"
    },
    "coverSettings": {
      "focusX": 50,
      "focusY": 50,
      "zoom": 1
    },
    "rating": "",
    "reviewTitle": "",
    "reviewText": "",
    "reviewDate": "",
    "featured": false,
    "hidden": false,
    "approvalPending": false,
    "status": "Working prototype · V0.2 in progress",
    "statusTone": "progress",
    "categories": [
      "Robotics",
      "Embedded Systems",
      "PCB Design"
    ],
    "repository": "gesture-control-rc-car"
  },
  {
    "id": "robosoccer_robot",
    "label": "Robotics",
    "title": "RoboSoccer robot",
    "description": "I worked on drive control and movement logic for a student team’s competition prototype.",
    "tags": [
      "Arduino",
      "Robotics",
      "Autonomous Systems",
      "Sensor Integration"
    ],
    "images": [
      {
        "src": "assets/projects/robosoccer_robot/01.webp",
        "alt": "Team-built chassis with drive motors and electronics installed.",
        "type": "image"
      },
      {
        "src": "assets/projects/robosoccer_robot/02.jpg",
        "alt": "Wiring and wheel arrangement from above.",
        "type": "image"
      },
      {
        "src": "assets/projects/robosoccer_robot/03.jpg",
        "alt": "At the RoboSoccer competition with our robot.",
        "type": "image"
      }
    ],
    "detail": {
      "overview": "A student robotics project built with teammates for a RoboSoccer competition.",
      "objective": "Develop the robot’s movement and control for the competition tasks.",
      "role": "I contributed to the control system and movement logic. Teammates contributed the mechanical structure and assembly.",
      "deliverables": "Team-built competition chassis\nDrive control and movement logic\nCompetition photographs",
      "results": "Our team built the competition robot. My work focused on movement commands and the drive controller.",
      "technologies": "Robotics • Embedded systems • Motor control",
      "decisions": "I separated movement commands from the chassis build so I could concentrate on drive behavior while teammates handled mechanical integration."
    },
    "coverSettings": {
      "focusX": 50,
      "focusY": 50,
      "zoom": 1
    },
    "rating": "",
    "reviewTitle": "",
    "reviewText": "",
    "reviewDate": "",
    "featured": false,
    "hidden": false,
    "approvalPending": false,
    "status": "Competition prototype",
    "statusTone": "complete",
    "categories": [
      "Robotics",
      "Embedded Systems"
    ],
    "repository": "robosoccer-drive-control"
  },
  {
    "id": "sonic-guard",
    "title": "Sonic Guard · Ultrasonic driver",
    "label": "Power Electronics / PCB",
    "tags": [
      "KiCad",
      "H-bridge",
      "PWM"
    ],
    "description": "I laid out a two-layer ultrasonic driver with an H-bridge and integrated boost supply. Power-stage validation is next.",
    "status": "Design review",
    "statusTone": "progress",
    "categories": [
      "PCB Design",
      "Embedded Systems"
    ],
    "images": [],
    "coverSettings": {
      "focusX": 50,
      "focusY": 50,
      "zoom": 1
    },
    "rating": "",
    "reviewTitle": "",
    "reviewText": "",
    "reviewDate": "",
    "hidden": false,
    "featured": false,
    "approvalPending": false,
    "detail": {
      "overview": "The current board combines a boost supply and an H-bridge on two copper layers. The design review focuses on switching paths, input power and the physical load.",
      "role": "I mapped firmware signals, placed the power components and routed the two-layer board.",
      "highlights": "Integrated power conversion and transducer drive\nSingle- and dual-frequency test firmware",
      "decisions": "Transducer selection affects the drive stage, so the output still needs checking against the selected part.",
      "results": "The layout is under review. Measurements on the new design are needed to verify supply behavior, temperature and acoustic output.",
      "technologies": "KiCad, H-bridge, PWM",
      "milestones": "",
      "deliverables": "",
      "challenges": "",
      "objective": "Route the switching stage within a fixed outline and verify the transducer drive experimentally."
    },
    "repository": "sonic-guard-driver"
  },
  {
    "id": "motor360",
    "title": "Motor360 · Position control",
    "label": "Control Systems / System Identification",
    "tags": [
      "MATLAB",
      "Simulink",
      "PID",
      "Arduino"
    ],
    "description": "I fitted a motor model to bench data and tuned a PID loop. Simulated settling time fell from 1.00 s to 0.174 s.",
    "status": "Bench data · Simulation",
    "statusTone": "progress",
    "categories": [
      "Control Systems"
    ],
    "images": [
      {
        "type": "image",
        "src": "assets/projects/motor360/Evidence-CAD.webp",
        "alt": "Mechanical layout of the DC motor position control rig."
      },
      {
        "type": "video",
        "src": "https://drive.google.com/file/d/18BwWPXVnv8zGVxf9AxPL4_5qcITa6V11/view",
        "alt": "Motor position control • Physical rig test",
        "poster": "assets/projects/motor360/test.webp"
      },
      {
        "type": "image",
        "src": "assets/projects/motor360/Evidence-Bench_05.png",
        "alt": "Controller interface during a bench run."
      },
      {
        "type": "image",
        "src": "assets/projects/motor360/Simulation-Diagram.webp",
        "alt": "Simulink position feedback model."
      },
      {
        "type": "image",
        "src": "assets/projects/motor360/Simulation-Original.png",
        "alt": "Simulated response with the original controller."
      },
      {
        "type": "image",
        "src": "assets/projects/motor360/Simulation-Comparison.png",
        "alt": "Comparison of controller responses to the same command."
      },
      {
        "type": "image",
        "src": "assets/projects/motor360/Optimization-Comparison.png",
        "alt": "Recorded response compared with the fitted model."
      },
      {
        "type": "image",
        "src": "assets/projects/motor360/Simulation-Stability.png",
        "alt": "Stability analysis for the modeled loop."
      }
    ],
    "coverSettings": {
      "focusX": 50,
      "focusY": 50,
      "zoom": 1
    },
    "rating": "",
    "reviewTitle": "",
    "reviewText": "",
    "reviewDate": "",
    "hidden": false,
    "featured": false,
    "approvalPending": false,
    "detail": {
      "overview": "The motor rig records angular position over time. I used those traces to compare the bench response with a model, then evaluated alternative controllers under a repeatable simulated command.",
      "role": "I compared the recorded response with the model prediction.",
      "highlights": "The recorded baseline used Kp 3, Ki 1 and Kd 1. The model suggested Kp 4, Ki 3.5 and Kd 0.4 for the next test.",
      "decisions": "I kept the existing controller interface so the two sets of gains can be compared on the same rig.",
      "results": "In simulation the final PID settled in 0.174 s with 1.47% overshoot, versus 0.999 s for the original model. The video documents a separate bench run. The optimized response still needs hardware confirmation.",
      "technologies": "MATLAB, Simulink, PID control, Arduino and encoder feedback",
      "milestones": "Record — Capture position traces from the motor rig.\nModel — Fit the measured response and build a closed loop in Simulink.\nTune — Compare rise time, settling time and overshoot in MATLAB.",
      "deliverables": "Bench recordings and trial plots\nSimulink feedback diagram\nMATLAB tuning and stability plots",
      "challenges": "",
      "objective": "Find a set of gains worth retesting on the real motor."
    },
    "repository": "motor360-position-control"
  },
  {
    "id": "fastener-sorter",
    "title": "Automatic fastener sorter",
    "label": "Mechatronics / Automation",
    "tags": [
      "SOLIDWORKS",
      "ESP32",
      "KiCad",
      "IR sensing"
    ],
    "description": "A rotary feeder and adjustable gap separate nuts from bolts. I worked on motor control, sensor counting and the operator interface.",
    "status": "Prototype built · Bench checks",
    "statusTone": "validated",
    "categories": [
      "Embedded Systems",
      "Control Systems"
    ],
    "images": [
      {
        "type": "image",
        "src": "assets/projects/fastener-sorter/assembly.webp",
        "alt": "SOLIDWORKS assembly with the rotary feeder above the output drawers."
      },
      {
        "type": "image",
        "src": "assets/projects/fastener-sorter/prototype.webp",
        "alt": "Presenting the assembled sorter with its keypad, display and separate collection drawers."
      },
      {
        "type": "image",
        "src": "assets/projects/fastener-sorter/rotor.png",
        "alt": "Rotor and vertical drive shaft below the feeder."
      },
      {
        "type": "image",
        "src": "assets/projects/fastener-sorter/deck.png",
        "alt": "Three pockets carry fasteners across the stationary deck."
      },
      {
        "type": "image",
        "src": "assets/projects/fastener-sorter/rails.png",
        "alt": "The adjustable bridge sets the gap between the guide rails."
      },
      {
        "type": "image",
        "src": "assets/projects/fastener-sorter/carrier.png",
        "alt": "ESP32 carrier • Component side of the 74 × 60 mm A5 board."
      },
      {
        "type": "image",
        "src": "assets/projects/fastener-sorter/solder.png",
        "alt": "ESP32 carrier • Solder side."
      },
      {
        "type": "image",
        "src": "assets/projects/fastener-sorter/filter.png",
        "alt": "Sensor timing illustration. A brief reflection cannot rearm the counter."
      },
      {
        "type": "image",
        "src": "assets/projects/fastener-sorter/sortline.png",
        "alt": "Sortline interface in demo mode with simulated counts."
      },
      {
        "type": "image",
        "src": "assets/projects/fastener-sorter/motor.png",
        "alt": "Motor test at PWM 120. Two ticks were recorded after the duty command returned to zero."
      }
    ],
    "coverSettings": {
      "focusX": 50,
      "focusY": 50,
      "zoom": 1
    },
    "rating": "",
    "reviewTitle": "",
    "reviewText": "",
    "reviewDate": "",
    "hidden": false,
    "featured": true,
    "approvalPending": false,
    "detail": {
      "overview": "We used the shape of each fastener to sort it mechanically. A single motor rotates a three-pocket feeder. Each part slides down a guided ramp, where its length determines which drawer it reaches.",
      "role": "I worked on the ESP32 control logic, sensor counting and the operator interface, then documented how the electronics and mechanical feed work together.",
      "highlights": "An 8 mm lane limits sideways rotation. The initial bridge opening is 10 mm.\nThe keypad selects the operating mode. The OLED reports counts for both drawers.\nThe firmware waits for 35 ms of clear sensor time before counting another part.",
      "decisions": "Moving the bridge changes the opening without cutting another ramp. Widening the gap helps nuts fall but can also catch short bolts.",
      "results": "The physical build and individual checks are documented. A measured batch test is still needed to report sorting accuracy or throughput.",
      "technologies": "SOLIDWORKS, ESP32, C++, OLED, keypad, infrared sensing, PWM and encoder feedback",
      "milestones": "Mechanical design — SOLIDWORKS assembly, feeder, adjustable bridge and removable drawers.\nElectronics — ESP32 carrier, encoder, motor driver and two infrared channels.\nIntegration — Assembled enclosure, keypad and OLED checks, sensor observations and motor logs.",
      "deliverables": "Mechanical assembly views and PCB renders\nESP32 control firmware and Sortline interface\nBench observations and timing diagrams",
      "challenges": "Two touching nuts can produce one long pulse. Slowing the feeder gives the sensor time to clear between parts.",
      "objective": "Track the output of each sorting path while the machine runs."
    },
    "repository": "automatic-fastener-sorter"
  },
  {
    "id": "digital_clock_logic_circuit",
    "label": "Electronics / Digital Logic",
    "title": "Discrete logic clock",
    "description": "I built a digital clock from counters, logic gates and seven-segment displays. The timing circuit runs without a microcontroller.",
    "tags": [
      "Digital Electronics",
      "Logic Gates",
      "74LS90",
      "7-Segment Displays"
    ],
    "images": [
      {
        "src": "assets/projects/digital_clock_logic_circuit/01.webp",
        "alt": "Six seven-segment digits driven by discrete counter circuits.",
        "type": "image"
      },
      {
        "src": "assets/projects/digital_clock_logic_circuit/02.jpg",
        "alt": "Powered breadboard build with the clock running.",
        "type": "image"
      },
      {
        "src": "assets/projects/digital_clock_logic_circuit/04.jpg",
        "alt": "Display and counter wiring on the breadboard.",
        "type": "image"
      },
      {
        "src": "assets/projects/digital_clock_logic_circuit/05.jpg",
        "alt": "Logic circuit simulation in Proteus.",
        "type": "image"
      }
    ],
    "detail": {
      "overview": "An NE555 supplies timing pulses to a chain of 74LS90 counters. Logic gates reset each stage at the right count and advance the next pair of digits.",
      "role": "I designed the complete circuit architecture, implemented the hardware connections on breadboards, created and tested the Proteus simulation, and debugged timing and counter synchronization issues throughout the project.",
      "highlights": "NE555 timer pulse generation\n74LS90 decade counter implementation\n74LS47 BCD-to-7-segment decoding\nSequential logic circuit design\nCarry propagation handling\nCounter reset logic\nReal-time digital clock operation\nHardware debugging and testing\nProteus simulation and validation",
      "challenges": "Synchronizing carry signals between counters\nEliminating unstable counting behavior\nManaging reset conditions for time rollover\nDebugging complex wiring connections on hardware",
      "results": "The breadboard build counted and displayed hours, minutes and seconds.",
      "technologies": "Digital Electronics • Logic Gates • NE555  • Proteus • Breadboard Prototyping • Hardware Debugging",
      "milestones": "Simulated the counter chain in Proteus.\nWired six seven-segment displays on breadboards.\nDebugged carry and reset signals during rollover.",
      "deliverables": "Proteus circuit simulation\nWorking six-digit clock and breadboard wiring photos",
      "objective": "Implement stable hours, minutes, and seconds using discrete sequential logic without a microcontroller.",
      "decisions": "Used NE555 pulse generation with cascaded BCD counters\nImplemented explicit carry and rollover logic\nValidated the architecture in Proteus before hardware debugging"
    },
    "coverSettings": {
      "focusX": 50,
      "focusY": 50,
      "zoom": 1
    },
    "rating": "",
    "reviewTitle": "",
    "reviewText": "",
    "reviewDate": "",
    "featured": false,
    "hidden": false,
    "approvalPending": false,
    "status": "Hardware complete",
    "statusTone": "complete",
    "categories": [
      "Digital Electronics"
    ],
    "repository": "discrete-logic-clock"
  }
];
