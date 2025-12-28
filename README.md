# FlixVerse 🎬

A modern streaming platform built with vanilla JavaScript, HTML, and CSS. Stream unlimited movies and TV shows with a Netflix-like experience.

## ✨ Features

### 🎯 Core Features
- **Authentication System** - User login with profile management
- **Multi-Profile Support** - Create and manage up to 5 profiles per account
- **Smart Recommendations** - Content suggestions based on viewing history
- **Advanced Search** - Search movies and TV shows with filters
- **Watchlist Management** - Save favorite content for later viewing
- **Continue Watching** - Resume where you left off
- **Video Player** - Integrated video player with playback controls

### 🌐 Languages & Localization
- **Multi-language Support** - English, Hindi, Spanish, French, German, Japanese, Korean, Portuguese
- **Real-time Language Switching** - Change language without page refresh

### ♿ Accessibility
- **WCAG Compliant** - High contrast mode support
- **Keyboard Navigation** - Full keyboard support throughout the app
- **Screen Reader Friendly** - Proper ARIA labels and semantic HTML
- **Skip Links** - Skip to main content functionality

### 📱 Responsive Design
- **Mobile-First Approach** - Works perfectly on all devices
- **Tablet Optimized** - Enhanced layouts for tablet users
- **Desktop Experience** - Full-featured experience on large screens

### 🔄 Additional Features
- **Offline Detection** - Alerts when internet connection is lost
- **Download Management** - Track downloaded content
- **Live Streaming** - Live content support
- **Kids Mode** - Age-restricted profile protection
- **Smart Caching** - Efficient API response caching
- **Request Deduplication** - Prevents duplicate API calls

## 🛠️ Technology Stack

### Frontend
- **HTML5** - Semantic markup and structure
- **CSS3** - Modern styling with CSS variables and Grid/Flexbox
- **JavaScript (ES6+)** - Modular architecture with ES modules

### APIs & Services
- **TMDb API** - Movie and TV show database
- **LocalStorage API** - Client-side data persistence
- **Fetch API** - HTTP requests with AbortController

### Architecture
- **Modular Design** - Separated concerns with dedicated modules
- **Component-Based** - Reusable UI components
- **Event-Driven** - Efficient event handling

## 📋 Project Structure

```
FlixVerse/
├── index.html              # Home page
├── login.html              # Authentication page
├── profiles.html           # Profile selection
├── movies.html             # Movies catalog
├── series.html             # TV shows catalog
├── player.html             # Video player
├── search.html             # Search interface
├── my-list.html            # Watchlist page
├── live.html               # Live streaming
├── downloads.html          # Download manager
├── details.html            # Content details
├── 404.html                # Error page
├── assets/                 # Static assets
│   ├── avatars/           # Profile avatars
│   └── subtitles/         # Video subtitles (VTT)
├── css/                    # Stylesheets
│   ├── main.css           # Main styles
│   ├── components.css     # Component styles
│   ├── player.css         # Player styles
│   └── responsive.css     # Responsive styles
├── js/                     # JavaScript modules
│   ├── app.js             # App initialization
│   ├── api.js             # TMDb API client
│   ├── auth.js            # Authentication & profiles
│   ├── config.js          # Configuration
│   ├── content.js         # Content management
│   ├── language.js        # Language support
│   ├── player.js          # Video player
│   ├── search.js          # Search functionality
│   ├── recommendations.js # Recommendation engine
│   ├── watchlist.js       # Watchlist management
│   └── utils.js           # Utility functions
├── demo-video/            # Demo video files
└── README.md              # This file
```

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- TMDb API key (free, requires registration)
- Local web server (for development)

### Installation

1. **Clone or Download the Project**
```bash
git clone <repository-url>
cd FlixVerse
```

2. **Get TMDb API Key**
   - Visit [https://www.themoviedb.org/settings/api](https://www.themoviedb.org/settings/api)
   - Sign up for a free account
   - Generate an API key
   - Copy your API key

3. **Configure API Key**
   - Open `js/config.js`
   - Replace the empty `TMDB_API_KEY` with your actual API key:
   ```javascript
   export const TMDB_API_KEY = 'your-api-key-here';
   ```

4. **Run Local Server**
   - **Using Python 3:**
   ```bash
   python -m http.server 8000
   ```
   - **Using Node.js (http-server):**
   ```bash
   npx http-server
   ```
   - **Using PHP:**
   ```bash
   php -S localhost:8000
   ```

5. **Access the Application**
   - Open your browser and navigate to `http://localhost:8000`
   - Login with any email address (demo authentication)
   - Select or create a profile
   - Start exploring!

## 📖 Usage Guide

### Authentication Flow
1. Access the login page
2. Enter any email address (no actual authentication needed for demo)
3. Click "Login" to proceed
4. You'll be redirected to profile selection

### Profile Management
1. Click the profile avatar in the top-right corner
2. Select an existing profile or click "Create Profile"
3. Add profile name and avatar
4. Configure profile settings (Kids Mode, Age Limit)
5. Click to activate the profile

### Browsing Content
- **Home** - Featured and trending content
- **Movies** - Browse all movies with filters
- **Series** - Browse all TV shows
- **Search** - Find specific content
- **My List** - Your saved watchlist

### Watching Content
1. Click on any movie or series thumbnail
2. Read the details page
3. Click "Play" to watch
4. Use player controls for playback
5. Click "Add to List" to save for later

### Language Selection
- Use the language dropdown in the navbar
- Select your preferred language
- Content details update in real-time

### Accessibility
- Press `Tab` to navigate
- Press `Enter` or `Space` to activate elements
- Enable "High Contrast" mode for better readability
- Use screen readers for audio descriptions

## ⚙️ Configuration

### API Configuration (`js/config.js`)
- **TMDB_API_KEY** - Your TMDb API key (required)
- **TMDB_BASE_URL** - API endpoint
- **TMDB_IMAGE_BASE_URL** - Image CDN URL
- **IMAGE_SIZES** - Available image dimensions
- **CACHE_TTL** - Cache duration (default: 1 hour)

### App Settings (`js/config.js`)
- **defaultLanguage** - Default UI language
- **maxProfiles** - Maximum profiles per account (default: 5)
- **searchDebounceDelay** - Search input delay (ms)
- **autoplayNextEpisodeDelay** - Autoplay delay (seconds)

### Storage Keys
All user data is stored locally in browser:
- `flixverse_auth_token` - Authentication token
- `flixverse_profiles` - User profiles
- `flixverse_current_profile` - Active profile
- `flixverse_language` - Language preference
- `flixverse_high_contrast` - Accessibility setting
- `flixverse_downloads` - Downloaded content tracking

## 📱 Browser Support

| Browser | Version | Support |
|---------|---------|---------|
| Chrome | Latest | ✅ Full Support |
| Firefox | Latest | ✅ Full Support |
| Safari | 12+ | ✅ Full Support |
| Edge | Latest | ✅ Full Support |
| IE 11 | - | ❌ Not Supported |
| Mobile Chrome | Latest | ✅ Full Support |
| Mobile Safari | Latest | ✅ Full Support |

## 🔒 Security & Privacy

- **No Backend Servers** - All data stored locally in browser
- **No User Tracking** - No analytics or telemetry
- **API Key Protection** - Keep your API key secure, never commit to public repos
- **Local Storage Only** - No data sent to external servers except TMDb API calls
- **HTTPS Recommended** - Use HTTPS in production

### Important Security Notes
1. Never commit your API key to version control
2. Use environment variables for API keys in production
3. Consider using a proxy server for API calls in production
4. Implement rate limiting on your server if needed

## 🐛 Troubleshooting

### "API key not configured" Error
- Solution: Add your TMDb API key to `js/config.js`
- Verify the key is valid at https://www.themoviedb.org/settings/api

### Content Not Loading
- Check if you have an internet connection
- Verify TMDb API key is correct
- Check browser console for error messages
- Try clearing browser cache and localStorage

### Video Player Not Working
- Ensure browser supports HTML5 video
- Check video file format compatibility
- Verify video file paths in demo-video folder

### Language Not Switching
- Clear browser cache and localStorage
- Check if language is supported in the dropdown
- Verify `js/language.js` configuration

### Profile Issues
- Clear localStorage and login again
- Check browser console for errors
- Ensure LocalStorage is enabled in browser settings

## 📚 Key JavaScript Modules

### `api.js`
- TMDb API client with caching
- Request deduplication
- Error handling
- Rate limit management

### `auth.js`
- User authentication
- Profile management
- Session handling
- Storage persistence

### `player.js`
- Video playback controls
- Subtitle management
- Keyboard shortcuts
- Full-screen support

### `search.js`
- Search functionality
- Debounced input
- Filter options
- Result rendering

### `language.js`
- Multi-language support
- Dynamic content translation
- Language persistence

### `watchlist.js`
- Watchlist CRUD operations
- Continue watching tracking
- Local data management

### `utils.js`
- Formatting utilities
- Debounce/throttle functions
- Storage helpers
- ID generation

## 🎨 Customization

### Styling
- Edit CSS files in `css/` folder
- Use CSS variables for theming
- Modify colors in `main.css`
- Adjust responsive breakpoints in `responsive.css`

### Adding New Features
1. Create new JS module in `js/` folder
2. Use ES6 modules and imports
3. Follow existing code patterns
4. Add appropriate error handling
5. Update relevant HTML pages

## 🤝 Contributing

We welcome contributions! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📖 Resources

- **TMDb API Documentation** - https://www.themoviedb.org/settings/api
- **MDN Web Docs** - https://developer.mozilla.org/
- **WCAG Accessibility** - https://www.w3.org/WAI/WCAG21/quickref/
- **CSS Variables** - https://developer.mozilla.org/en-US/docs/Web/CSS/--*

## 🙋 Support

For issues and questions:
1. Check the troubleshooting section above
2. Review browser console errors
3. Verify configuration settings
4. Check TMDb API status

## ⭐ Credits

- **TMDb** - Movie and TV show database API
- **HTML5, CSS3, JavaScript** - Core technologies
- **Modern Web APIs** - Fetch, localStorage, etc.

## 🎯 Future Enhancements

- [ ] User ratings and reviews
- [ ] Social sharing features
- [ ] Personalized recommendations using ML
- [ ] Progressive Web App (PWA) support
- [ ] Offline viewing with service workers
- [ ] Dark/Light theme toggle
- [ ] Parent controls improvements
- [ ] Advanced filtering and sorting
- [ ] Watchlist sharing
- [ ] Multi-device synchronization

---

**Happy Streaming! 🍿** Enjoy FlixVerse and feel free to customize it according to your needs.
