<div align="center">
    <img src="public/logo.png" alt="Year in Code" width="120" height="120">
    <h1>Year in Code</h1>
    <p><strong>Discover your coding journey — from your very first commit to today</strong></p>

[![GitHub](https://img.shields.io/github/stars/isaadgulzar/year-in-code?style=social)](https://github.com/isaadgulzar/year-in-code)
[![Website](https://img.shields.io/badge/website-live-orange)](https://saadgulzar.dev/projects/wrapped)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

</div>

<div align="center">
    <img src="public/year-in-code-og-image-git.png" alt="Year in Code Screenshot" width="600">
</div>

<div align="center">
    <img src="public/year-in-code-og-image.png" alt="Year in Code Screenshot" width="600">
</div>

---

> Turn your GitHub contributions and AI coding usage into a shareable year-in-review card. Your usage JSON is processed in your browser.

## ✨ Features

- **🎯 GitHub Wrapped**: Discover how many years you've been coding, from your first commit to now
- **🤖 GitHub × AI Wrapped**: See GitHub contributions and AI token activity side by side
- **📊 Beautiful Visualizations**: Year-long activity heatmaps, contribution streaks, top languages
- **⚡ Simple & Fast**: Enter your GitHub username and, for the combined recap, upload a ccusage JSON export
- **📸 Share Ready**: Download or copy your wrapped summary as a shareable image
- **🔒 Private usage export**: Your JSON is processed in your browser; GitHub activity comes from public data
- **💯 Free & Open Source**: Create a recap without a paid account
- **🎨 Responsive Design**: Works beautifully on desktop and mobile

## 🚀 Quick Start

### Option 1: GitHub × AI Wrapped

To create the combined recap:

1. 🌐 Visit **[saadgulzar.dev/projects/wrapped](https://saadgulzar.dev/projects/wrapped)**
2. 📝 Enter your public GitHub username
3. 📦 Choose a package manager, platform, and AI agent; run the displayed ccusage command
4. 📤 Upload the exported JSON and generate your recap

Choose **GitHub** on the same page for a recap that only needs your username.

The combined card shows your top language, AI tokens, GitHub contributions, and separate activity heatmaps.

### Option 2: GitHub Wrapped

Select **GitHub**, enter your public username, and generate the recap. No JSON export is needed.

**What you'll discover:**

- **Years in Code**: See which year of coding you're in (calculated from your very first commit!)
- **Total Contributions**: All your commits, PRs, and issues for the year
- **Longest Streak**: Your best consecutive contribution days
- **Top Languages**: Your most-used programming languages
- **Peak Activity**: Your most productive month and day of the week
- **Total Stars**: Stars earned across all your repositories

### Exporting AI usage

The setup guide generates a command for all supported agents or a selected agent, including Claude Code and Codex.

#### Prerequisites

You need [ccusage](https://github.com/ryoppippi/ccusage) to generate your usage data. No installation needed:

```bash
# Check the available usage data
npx -y ccusage@latest daily --by-agent
```

#### Step 1: Generate Your Data

Export your AI coding usage as JSON:

```bash
# For 2026 data from all supported agents (macOS/Linux)
npx -y ccusage@latest daily --sections daily,monthly,session --by-agent --since 20260101 --until 20261231 --json > ~/Desktop/my-wrapped-2026.json

# For 2026 data (Windows PowerShell)
npx -y ccusage@latest daily --sections daily,monthly,session --by-agent --since 20260101 --until 20261231 --json > "$HOME\Desktop\my-wrapped-2026.json"
```

> 💡 **Tip**: Always include `@latest` to ensure you're using the newest version of ccusage

#### Step 2: Get Your Wrapped Report

1. 🌐 Visit **[saadgulzar.dev/projects/wrapped](https://saadgulzar.dev/projects/wrapped)**
2. 🔄 Keep **GitHub × AI** selected and choose your AI agent in Quick Setup
3. 📝 Enter your GitHub username and upload the JSON file
4. 🎉 Generate your wrapped report

**What you'll get:** AI token totals, GitHub contribution totals, year-long heatmaps, and a card you can copy or download.

<div align="center">
    <img src="public/2025-cc-wrapped-preview-image-github.png" alt="Year in Code Screenshot" width="600">
</div>

<div align="center">
    <img src="public/2025-cc-wrapped-preview-image.png" alt="Year in Code Screenshot" width="600">
</div>

---

## Why Year in Code?

Year in Code transforms your coding data into an engaging year-in-review experience:

- 🎁 **Wrapped Experience**: Inspired by Spotify Wrapped and GitHub Wrapped
- 🎯 **Unique Insight**: Discover which year of coding you're in — from your very first commit!
- 🚀 **Multi-Tool Support**: Works with GitHub and ccusage-supported AI agents
- 🔧 **Simple to Use**: No complex setup, just a username or a file upload
- 💝 **Open Source**: Free for everyone to use and contribute

---

## Development Setup

### Prerequisites

- Node.js 20.9+ installed

### Installation

```bash
# Clone the repository
git clone https://github.com/isaadgulzar/year-in-code.git
cd year-in-code

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app!

## How It Works

### Privacy First 🔒

- **GitHub Mode**: Fetches public data from GitHub's API using the public [GitHub Contributions API](https://github-contributions-api.jogruber.de/)
- **GitHub × AI Mode**: Processes your JSON file **client-side in your browser** — your usage export is not uploaded to our servers.

The recap uses public GitHub data and processes the usage export in your browser.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS
- **Language**: TypeScript
- **Deployment**: Vercel
- **APIs**: GitHub Contributions API (public data only)

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## Deployment

The production app uses Next.js `basePath: '/projects/wrapped'`. Deploy it to Vercel or another host that supports Next.js server routes; the app is served at `https://<origin>/projects/wrapped`. The branded site at [saadgulzar.dev/projects/wrapped](https://saadgulzar.dev/projects/wrapped) proxies that path without stripping the prefix.

If you deploy your own copy, update the base path, canonical URLs, and legacy redirects in `vercel.json` for your domain. The wrapped recap needs no database; the optional leaderboard requires `MONGODB_URI`.

## Environment Variables

The wrapped recap needs no environment variables. Set `MONGODB_URI` to enable the optional leaderboard.

## FAQ & Tips

### How does "Xth Year In Code" work?

When you use GitHub mode, we find your very first commit date across all your public repositories and calculate how many years have passed since then. This gives you a unique perspective on your coding journey!

### Is my data private?

**Yes!**

- **GitHub mode**: Only fetches public contribution data that's already visible on your GitHub profile
- **Claude Code mode**: Processes files entirely in your browser — nothing is uploaded to our servers

### How do I get my Claude Code usage data?

You need the [ccusage](https://github.com/ryoppippi/ccusage) CLI. No installation required:

```bash
# Check your usage first
npx -y ccusage@latest daily

# Then export as JSON for the 2026 recap
npx -y ccusage@latest daily --sections daily,monthly,session --by-agent --since 20260101 --until 20261231 --json > ~/Desktop/my-wrapped-2026.json
```

### Can I use data from multiple years?

Currently, each upload processes one year at a time. Multi-year comparison is on the roadmap!

### How do I share my wrapped report?

Click the "Download" button to save your summary card as PNG, or use "Copy" to copy it to your clipboard for easy sharing on social media. You can also use "Share on X" for direct Twitter sharing!

### Can I share my GitHub wrapped with a direct link?

Yes! Use this format: `https://saadgulzar.dev/projects/wrapped/2026/github/your-username`

Example: `https://saadgulzar.dev/projects/wrapped/2026/github/isaadgulzar`

## Roadmap

- [x] GitHub integration with "Years in Code" feature
- [x] Direct link sharing for GitHub wrapped
- [ ] Support for more ccusage output formats
- [ ] Multi-year comparison view
- [ ] More detailed analytics (hourly breakdown, commit patterns)
- [ ] Custom color themes
- [ ] PDF export option
- [ ] More AI coding tools (Cursor, Copilot)

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

MIT License - see [LICENSE](LICENSE) file for details

## Acknowledgments

This project wouldn't exist without:

- 🎵 **Spotify Wrapped & GitHub Wrapped**: Inspiration for the wrapped experience
- 🌐 **[GitHub Contributions API](https://github-contributions-api.jogruber.de/)**: Powers our GitHub integration
- 🔧 **[ccusage](https://github.com/ryoppippi/ccusage)** by [@ryoppippi](https://github.com/ryoppippi): The amazing CLI that powers Claude Code data generation
- 💜 **Claude Code Community**: For making AI-assisted coding amazing
- 🙏 **Open Source**: Built on the shoulders of giants (Next.js, Tailwind, html-to-image)

Special thanks to **[@winXzorin](https://x.com/winXzorin)** (Eren) for requesting the GitHub wrapped feature!

## Support & Community

- 🐛 [Report a bug](https://github.com/isaadgulzar/year-in-code/issues)
- 💡 [Request a feature](https://github.com/isaadgulzar/year-in-code/issues)
- 💬 [Join discussions](https://github.com/isaadgulzar/year-in-code/discussions)
- ⭐ [Star on GitHub](https://github.com/isaadgulzar/year-in-code) - Show your support!

## Related Projects

- 📊 [ccusage](https://github.com/ryoppippi/ccusage) - The official Claude Code usage analyzer CLI
- 🌐 [GitHub Contributions API](https://github-contributions-api.jogruber.de/) - Public GitHub contribution data
- 🌐 [saadgulzar.dev/projects/wrapped](https://saadgulzar.dev/projects/wrapped) - Live demo and usage

---

<div align="center">
    <p><strong>Built with ❤️ for developers worldwide</strong></p>
    <p>
        <a href="https://github.com/isaadgulzar/year-in-code">GitHub</a> •
        <a href="https://saadgulzar.dev/projects/wrapped">Website</a> •
        <a href="https://x.com/isaadgulzar">Twitter</a>
    </p>
</div>
