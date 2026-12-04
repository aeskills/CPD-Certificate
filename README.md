# CPD Certificate Generation Portal

A lightweight, pure client-side web application (HTML, CSS, vanilla JavaScript — no build step required) for the **Adobe Express for Education — Continuous Professional Development (CPD)** Series.

**Live Portal:** https://aeskills.github.io/CPD-Certificate/

---

## Features

- **CPD Quick Access Guide for Teachers**: Step-by-step instructions and important guidelines right at the top of the page.
- **Teacher Details Form**: Collects educator name, school details, personal email ID, grades taught (`Balvatika / Grade 1 / Grade 2` through `Grades 11–12`), and certificate usage consent.
- **Series 1 & Series 2 CPD Modules**:
  - **Series 1 CPD 1** (`1.5 Hours`): *NEP 2020 and SDGs in Practice: A Digital Creativity–Driven Approach for Schools*
  - **Series 1 CPD 2** (`1 Hour`): *Classroom Planning & Organization Skills*
  - **Series 1 CPD 3** (`1.5 Hour`): *Building Socio-Emotional Learning (SEL) Skills in the Classroom*
  - **Series 2 CPD 1** (`2.0 Hours`): *Leveraging Creative Thinking and AI-Enabled Pedagogies to Enhance Classroom Learning Outcomes*
  - **Series 2 CPD 2** (`2.0 Hours`): *Socio-Emotional Learning 2.0: Deepening Impact with Digital Creativity & AI*
- **Direct Resources & Official Link Validation**: Each CPD card provides its YouTube **Watch Video Tutorial** link, **Open Sample Remixable Template** link, and an optional activity link submission field strictly validated against official Adobe prefixes (`https://new.express.adobe.com/...`, `https://express.adobe.com/...`, `https://go.adobe.com/...`).
- **Custom Per-CPD Certificates & Multi-Certificate Export**: Generates individual 3x-resolution landscape PDF certificates for every completed CPD session (each with its own `CPD-1`/`CPD-2`/`CPD-3` shield badge, duration, title, and official description), plus a one-click **Download All Certificates (PDF)** option when multiple CPDs are submitted.
- **Google Sheets Response Logging**: Automatically logs timestamped (IST) teacher submissions and tracks both download status (`YES` / `NO`) and which specific CPD certificates were downloaded via Google Apps Script (`google-apps-script/Code.gs`).

---

## File Structure

```text
/
├── index.html                        # Main single-page interface (Guide, Form, CPDs & Preview)
├── assets/
│   └── cpd_certificate_base.png      # Master 1109 x 794 certificate background template
├── css/
│   └── style.css                     # Responsive portal styling & certificate layout
├── js/
│   └── script.js                     # CPD_MODULES config, validation, multi-cert export & sheet sync
├── google-apps-script/
│   └── Code.gs                       # Google Apps Script Web App for CPD Responses sheet
└── README.md                         # Project documentation
```

---

## Updating CPD Links or Sheet Endpoint

All CPD titles, tutorial URLs, template URLs, durations, descriptions, and the Google Apps Script endpoint (`GOOGLE_SCRIPT_URL`) are centralized at the top of `js/script.js`.
