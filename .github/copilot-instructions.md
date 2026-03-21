# Find My Clinic - Copilot Instructions

## Project Overview
A simple MVP prototype for a clinic finder app featuring:
- **Intro page**: Clinic details with embedded video walkthrough and hospital layout map
- **Clinic details page**: Detailed information about the clinic
- **Contact page**: Error handling and contact information

## Tech Stack
- HTML/CSS/JavaScript (vanilla, no frameworks)
- NHS UK Frontend library for styling
- Leaflet.js for OpenStreetMap hospital layout
- Vimeo for video hosting (no ads)

## Development Guidelines
- Use plain HTML, CSS, and JavaScript
- Follow NHS design patterns
- Static content only
- Focus on clean, simple implementation
- Test on desktop browser during development

## Files Structure
```
index.html          - Intro page
clinic.html         - Clinic details page
contact.html        - Contact/error page
css/style.css       - Custom styles and NHS integration
js/script.js        - Navigation and interactive elements
README.md           - Project documentation
```

## Running the Project
Start a local development server (Python 3 or Node http-server):
```bash
python3 -m http.server 8000
# or
npx http-server
```
Visit: http://localhost:8000
