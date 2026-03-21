# Find My Clinic - MVP Prototype

A simple, accessible clinic finder app built with HTML/CSS/JavaScript and the NHS UK Frontend library. This prototype helps patients understand clinic layout and facilities before visiting.

## Features

- **Intro Page** - Welcome screen with clinic information and quick access to video and map
- **Clinic Details Page** - Detailed clinic information with interactive OpenStreetMap hospital layout
- **Contact & Help Page** - Contact information, FAQs, and accessibility details
- **Video Walkthrough** - Embedded instructional video hosted on Vimeo (ad-free)
- **Interactive Map** - OpenStreetMap showing hospital layout with facility markers
- **Multi-language Support** - Translate the entire app into 10+ languages using Google Translate
- **NHS Design** - Built using NHS UK Frontend library for familiar, accessible styling
- **Responsive Design** - Works on desktop and mobile devices

## Using the Translation Feature

The app includes built-in translation support for multiple languages commonly spoken in Wales and the UK:

- **English** (default)
- **Cymraeg** (Welsh)
- **العربية** (Arabic)
- **اردو** (Urdu)
- **Polski** (Polish)
- **中文** (Chinese)
- **Soomaali** (Somali)
- **বাংলা** (Bengali)
- **हिन्दी** (Hindi)
- **ਪੰਜਾਬੀ** (Punjabi)

### How to Use Translation

1. Look for the "Translate:" dropdown in the top-right corner of the header
2. Select your preferred language from the dropdown
3. The entire page will be automatically translated by Google Translate
4. Your language preference is remembered for future visits

### Translation Notes

- Translation requires an internet connection
- Some medical terminology may not translate perfectly
- The translation is powered by Google Translate
- If translation doesn't work, try refreshing the page
- Language preference is saved in your browser's local storage

### Installation

1. Navigate to the project directory:
```bash
cd /Users/stevanbarry/Sites/health-hack/find-my-clinic
```

2. Start a local development server:

**Option A: Using Python 3**
```bash
python3 -m http.server 8000
```

**Option B: Using Node.js (http-server)**
```bash
npm install -g http-server
http-server .
```

**Option C: Using VS Code Live Server Extension**
- Install the "Live Server" extension in VS Code
- Right-click `index.html` and select "Open with Live Server"

3. Open your browser and visit:
```
http://localhost:8000
```

## Project Structure

```
find-my-clinic/
├── index.html           # Intro page with clinic overview
├── clinic.html          # Clinic details with interactive map
├── contact.html         # Contact information and FAQs
├── css/
│   └── style.css        # Custom styles and NHS Frontend integration
├── js/
│   └── script.js        # JavaScript for map and interactions
├── .github/
│   └── copilot-instructions.md  # Development instructions
└── README.md            # This file
```

## File Descriptions

### HTML Pages

**index.html** - Main landing page
- Clinic introduction and key information
- Video walkthrough section (embedded)
- Navigation buttons to other sections

**clinic.html** - Clinic details and map
- Detailed clinic information
- Interactive hospital layout map
- Services and facilities list
- Accessibility information

**contact.html** - Support and help
- Contact details
- Opening hours
- FAQ section (collapsible details)
- Accessibility statement

### CSS (css/style.css)
- Custom styling for all components
- NHS UK Frontend integration
- Responsive grid system
- Interactive element styles
- Print-friendly styles

### JavaScript (js/script.js)
- Leaflet map initialization
- Hospital layout map with markers
- Smooth scrolling behavior
- Utility functions for common tasks

## Configuration

### Setting Up the Video

1. Upload your clinic walkthrough video to [Vimeo](https://vimeo.com)
   - Vimeo offers ad-free hosting with free and paid plans
   - Alternative: YouTube, self-hosted video

2. Get the video ID from the Vimeo embed code

3. Update `index.html` line ~120:
```html
<iframe src="https://player.vimeo.com/video/REPLACE_WITH_VIDEO_ID" ...>
```

Replace `REPLACE_WITH_VIDEO_ID` with your actual video ID.

### Updating Clinic Information

Edit the following files to customize clinic details:

- **index.html** - Opening hours and phone number (lines ~65-70)
- **clinic.html** - Address and services (lines ~60-80)
- **contact.html** - Contact information (lines ~50-65)

### Customizing the Map

In `js/script.js`, update these values (around line 25):

```javascript
const mapCenter = [51.5074, -0.1278]; // Change to your clinic coordinates
```

Find your coordinates at [OpenStreetMap.org](https://www.openstreetmap.org):
1. Search for your clinic location
2. Note the coordinates (latitude, longitude)
3. Update the array values

To add facility markers, edit the `facilities` array in `script.js` (around line 75).

## Using External Resources

### CDN Libraries Used
- **NHS UK Frontend CSS** - NHS design system styling
- **Leaflet.js** - Interactive map library
- **OpenStreetMap** - Free map tile data

All resources are loaded via CDN (Content Delivery Network), so no installation is needed.

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Accessibility

This prototype follows NHS accessibility guidelines:
- Semantic HTML structure
- ARIA labels and landmarks
- Skip-to-content link
- Keyboard navigation support
- Color contrast compliance
- Responsive text sizing

## Troubleshooting

### Map not displaying?
- Check internet connection
- Ensure JavaScript is enabled
- Try refreshing the page
- Check browser console for errors (F12)

### Video not playing?
- Verify Vimeo video ID is correct
- Check internet connection
- Try a different browser
- Ensure Vimeo is not blocked

### Styling looks broken?
- Clear browser cache (Ctrl+Shift+Delete)
- Check internet connection for CDN resources
- Verify CSS file is loading (F12 → Network tab)

## Development

### Making Changes

1. Edit HTML files directly in your editor
2. Modify CSS in `css/style.css`
3. Update JavaScript in `js/script.js`
4. Refresh browser to see changes (or use Live Server auto-refresh)

### Adding New Pages

1. Create new HTML file in project root
2. Copy structure from `index.html`
3. Update navigation links in footer and headers
4. Add CSS for new components in `style.css`

## Deployment

### Hosting Options

**Static Hosting (Recommended for MVP)**
- GitHub Pages (free)
- Netlify (free tier)
- Vercel (free tier)
- AWS S3 + CloudFront
- Your own web server

### Simple Deployment Steps

1. Upload all files to your hosting service
2. Ensure `index.html` is the default page
3. Test all links and video embed
4. Share the public URL

## Video Hosting Recommendations

### Vimeo (Recommended)
- No ads in videos
- Clean embed player
- Good quality streaming
- Free and paid plans available
- Visit: https://vimeo.com

### Other Options
- YouTube (privacy practices)
- Self-hosted video (with appropriate server)
- Wistia (professional video hosting)

## Performance Tips

1. Keep video file size reasonable (under 500MB recommended)
2. Use optimized images (where needed)
3. Minimize CSS/JS files for production
4. Test on slower internet connections

## Next Steps for Production

- [ ] Replace all placeholder text with real clinic information
- [ ] Upload walkthrough video to Vimeo
- [ ] Update map coordinates and facility markers
- [ ] Test all links and interactive elements
- [ ] Check accessibility with browser tools
- [ ] Test on mobile devices
- [ ] Set up analytics (optional)
- [ ] Configure proper domain name
- [ ] Add HTTPS/SSL certificate
- [ ] Set up monitoring

## Support & Troubleshooting

For issues or questions:
1. Check the FAQ section on `contact.html`
2. Review this README
3. Check browser console (F12) for errors
4. Test in a different browser
5. Clear cache and refresh

## License

This project is provided as-is. Ensure you have rights to use NHS UK Frontend library and other resources.

## Resources

- [NHS UK Frontend Documentation](https://service-manual.nhs.uk/design-system)
- [Leaflet.js Documentation](https://leafletjs.com/)
- [OpenStreetMap](https://www.openstreetmap.org/)
- [Vimeo Embed Documentation](https://developer.vimeo.com/player/embedding)
- [MDN Web Docs](https://developer.mozilla.org/)

---

**Version:** 1.0.0 MVP  
**Last Updated:** March 2026  
**Status:** Prototype - Ready for User Testing
