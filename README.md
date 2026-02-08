# Xstronomer - Global Events Dashboard

A clean, terminal-inspired dashboard for tracking global events, markets, crypto, and news in real-time.

## 🚀 Quick Start Guide (No Coding Required!)

### Step 1: Get Your Free API Keys

You need two free API keys to get started:

#### 1. NewsAPI (for news feeds)
- Go to https://newsapi.org/register
- Sign up with your email
- Copy your API key (it looks like: `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6`)

#### 2. Alpha Vantage (for stock market data)
- Go to https://www.alphavantage.co/support/#api-key
- Enter your email and get your free key
- Copy your API key

**Note:** Crypto data (Bitcoin, Ethereum, etc.) works automatically - no API key needed!

### Step 2: Deploy to Vercel (Free & Easy)

1. **Create a Vercel Account**
   - Go to https://vercel.com
   - Click "Sign Up" and use your GitHub, GitLab, or email

2. **Deploy Your Site**
   - Click "Add New Project"
   - Choose "Import Git Repository" OR drag and drop this entire folder
   - Click "Deploy"
   - Wait 30 seconds - Done! ✨

3. **Connect Your Domain**
   - In Vercel dashboard, go to your project
   - Click "Settings" → "Domains"
   - Add your domain name
   - Follow the instructions to point your domain to Vercel

### Step 3: Configure Your Dashboard

1. Open your live website
2. Click the **⚙️ Admin** button in the top right
3. Paste your API keys:
   - NewsAPI Key
   - Alpha Vantage Key
4. Choose your news sources (all are checked by default)
5. Set auto-refresh interval (5 minutes recommended)
6. Click **Save Settings**

That's it! Your dashboard is now live! 🎉

## 📊 Features

- **Real-time News** - From Reuters, Bloomberg, BBC, WSJ, Financial Times, AP
- **Live Market Data** - S&P 500, NASDAQ, DOW indices
- **Crypto Tracking** - Bitcoin, Ethereum, BNB with 24h changes
- **Auto-Refresh** - Automatically updates every 1-60 minutes (you choose)
- **Search** - Filter news by keywords
- **Clean Design** - Minimal terminal aesthetic, easy to read
- **Mobile Friendly** - Works great on phones and tablets

## 🎨 Customization

### Change News Sources
In the Admin panel, check/uncheck sources to customize your feed.

### Adjust Refresh Rate
- 1 minute = Most current (uses more API calls)
- 5-10 minutes = Balanced (recommended)
- 30-60 minutes = Less frequent updates

### Free Tier Limits
- **NewsAPI**: 100 requests/day (plenty for personal use)
- **Alpha Vantage**: 25 requests/day (refreshes every few minutes is fine)
- **CoinGecko**: Unlimited for basic data

## 🔧 File Structure

```
xstronomer/
├── index.html      # Main page
├── styles.css      # All styling
├── app.js          # Functionality & API calls
└── README.md       # This file
```

## 🌐 Alternative Hosting Options

### Netlify (Alternative to Vercel)
1. Go to https://netlify.com
2. Sign up
3. Drag and drop this folder
4. Done!

### GitHub Pages (Free, requires GitHub account)
1. Create a GitHub account
2. Create a new repository
3. Upload these files
4. Enable GitHub Pages in settings

## 🛠️ Troubleshooting

### "No news available"
- Check that you've entered your NewsAPI key correctly
- Make sure you've selected at least one news source
- Free tier has a daily limit - try again tomorrow if exceeded

### Market data not loading
- Verify your Alpha Vantage API key is correct
- Free tier has rate limits - if you refresh too often, wait a few minutes

### API keys not saving
- Make sure you clicked "Save Settings"
- Try clearing your browser cache and re-entering keys

## 📝 API Documentation

- **NewsAPI**: https://newsapi.org/docs
- **Alpha Vantage**: https://www.alphavantage.co/documentation
- **CoinGecko**: https://www.coingecko.com/en/api/documentation

## 🎯 Future Enhancements (Upgrade Later)

Once you have traffic and want more features:
- Premium API keys for more data
- Twitter/X feed integration
- Custom RSS feeds
- Email alerts for breaking news
- More crypto coins
- Forex data
- Economic calendars

## 💡 Tips

1. **Start with 5-minute refresh** - It's the sweet spot for free tiers
2. **Select 3-4 news sources** - More sources = more API calls
3. **Clear search often** - Keeps the feed fresh
4. **Check admin panel first** - Most issues are API key related

## 🆘 Need Help?

1. Check that all API keys are entered correctly
2. Make sure you're on the free tier of each service
3. Try clearing browser cache
4. Check browser console (F12) for error messages

## 📜 License

Free to use and modify for personal or commercial projects.

---

Built with ❤️ for clean, accessible information
