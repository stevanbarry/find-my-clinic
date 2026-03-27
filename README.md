# Find My Clinic - Prototype

A single-page prototype that helps patients prepare for an appointment with clear guidance, directions, facility information, and accessibility details.

This version uses:
- NHS.UK Frontend for core styling/components
- NHS App Frontend styles for card treatments
- Leaflet + OpenStreetMap for the map
- Vanilla JavaScript for interactions

## Current Scope

The app is currently a prototype and not connected to a live NHS booking system.

Implemented features:
- Appointment summary panel
- Prototype disclaimer callout
- Expandable content sections (Welcome, Getting Here, Additional Resources)
- Directions map with geolocation support
- Video walkthrough with custom controls
- Language selector with client-side translation attempt
- Appointment actions:
  - Add to calendar (`.ics` download)
  - Browser device notification prompt

## Tech Stack

- HTML, CSS, JavaScript (no framework)
- `nhsuk-frontend@10`
- `nhsapp-frontend@5`
- `leaflet@1.9`

## Run Locally

From the project root, start a local server:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

Alternative:

```bash
npx http-server
```

## Project Structure

```text
find-my-clinic/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── LICENSE
└── README.md
```

## Key Files

- `index.html`
  - Main page structure
  - Appointment summary and disclaimer
  - Expanders, map container, video container, footer

- `css/style.css`
  - App-specific styling overrides
  - Appointment card and actions styling
  - Video controls and responsive layout tweaks

- `js/script.js`
  - Expander/map setup
  - Geolocation + map route marker logic
  - Video control state logic
  - Translation helpers and cached translation results
  - Calendar (`.ics`) and notification actions

## Notes and Limitations

- Translation is best-effort and depends on an external free translation endpoint.
- Browser notifications require user permission and browser support.
- Calendar export uses prototype appointment values currently defined in JavaScript.
- This is not a production clinical system.

## Production Readiness (High-Level)

Before production use, you should add:
- Real backend/API integration for appointment data
- Authentication and authorization
- Audit logging and monitoring
- Accessibility and security testing
- Formal NHS governance and compliance checks

## Useful Links

- NHS design system: https://service-manual.nhs.uk/design-system
- NHS App Frontend: https://github.com/nhsuk/nhsapp-frontend
- Leaflet: https://leafletjs.com/
- OpenStreetMap: https://www.openstreetmap.org/

## Version

- Status: Prototype
- Last updated: March 2026
- This prototype was joint winner of NHS Health Hack #30 in Cardiff.