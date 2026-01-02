# Quick Start Guide

## Prerequisites
- Node.js 18+ installed
- OpenAI API key

## Setup Steps

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create environment file:**
   Create a `.env` file in the root directory:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   JWT_SECRET=your_random_secret_key_here
   DATABASE_PATH=./data/poemypoem.db
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

5. **Create an account:**
   - Click "Get Started" or "Sign Up"
   - Register with your email and password
   - You'll receive 10 free credits

6. **Start creating:**
   - Go to Dashboard
   - Choose poem, story, or coloring book
   - Enter at least one word (e.g., "sunset", "adventure")
   - Click Generate!

## Features to Try

- **Minimal Input**: Try generating with just one word like "love" or "ocean"
- **Customization**: Use style, genre, length options for better results
- **Review**: Rate your generated content (1-5 stars)
- **Refine**: Provide feedback to improve content
- **Favorites**: Save your best creations
- **History**: View all your past generations

## Troubleshooting

- **Database errors**: The database auto-creates on first run. Make sure the `data/` directory is writable.
- **OpenAI errors**: Verify your API key is correct and you have credits in your OpenAI account.
- **Port already in use**: Change the port by running `PORT=3001 npm run dev`

## Next Steps

- Upgrade to Pro or Premium for more credits
- Explore different content types
- Fine-tune your creations with feedback
- Build up your content library

Enjoy creating! 🎨✨

