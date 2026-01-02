# PoemMyPoem - AI-Powered Creative Content Generator

A comprehensive, monetizable web application that creates world-class poems, stories, and kids coloring books based on user inputs. The app uses AI to generate content and allows users to review and fine-tune the results.

## Features

- **Poem Generation**: Create beautiful, emotionally resonant poetry from minimal input (even one word)
- **Story Generation**: Generate captivating stories with customizable genre, age group, and length
- **Coloring Book Creation**: Design fun, age-appropriate coloring book concepts with multiple scenes
- **Review System**: Rate and provide feedback on generated content
- **Fine-Tuning**: Refine content based on user feedback using AI
- **Content History**: View and manage all your generated content
- **Favorites**: Save your favorite creations
- **Credits System**: Monetization through a credit-based system
- **User Authentication**: Secure registration and login system

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: SQLite (better-sqlite3)
- **AI**: OpenAI GPT-4 Turbo
- **Authentication**: JWT tokens with bcrypt password hashing

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- OpenAI API key

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd poemypoem
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```env
OPENAI_API_KEY=your_openai_api_key_here
JWT_SECRET=your_jwt_secret_here_change_in_production
DATABASE_PATH=./data/poemypoem.db
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
poemypoem/
├── app/
│   ├── api/              # API routes
│   │   ├── auth/         # Authentication endpoints
│   │   ├── generate/     # Content generation endpoints
│   │   └── content/      # Content management endpoints
│   ├── dashboard/        # User dashboard
│   ├── login/            # Login page
│   ├── register/         # Registration page
│   └── page.tsx          # Homepage
├── components/            # React components
│   ├── GeneratePoem.tsx
│   ├── GenerateStory.tsx
│   ├── GenerateColoringBook.tsx
│   ├── ContentDisplay.tsx
│   └── ContentHistory.tsx
├── lib/                  # Utility functions
│   ├── db.ts             # Database setup
│   ├── auth.ts           # Authentication utilities
│   └── openai.ts         # OpenAI integration
└── data/                 # Database files (auto-created)
```

## Usage

1. **Register/Login**: Create an account or sign in
2. **Choose Content Type**: Select poem, story, or coloring book
3. **Enter Input**: Provide at least one word (e.g., "sunset", "adventure")
4. **Customize** (Optional): Set style, genre, length, etc.
5. **Generate**: Click generate (uses 1 credit)
6. **Review**: Rate and provide feedback
7. **Refine**: Use feedback to improve content (uses 1 credit)
8. **Save**: Add favorites and view history

## Monetization

The app uses a credit-based system:
- **Free Tier**: 10 credits on registration
- **Pro Tier**: 100 credits/month ($9.99/month)
- **Premium Tier**: 500 credits/month ($19.99/month)

Each generation and refinement uses 1 credit.

## Database Schema

- **users**: User accounts with credits and subscription tiers
- **content**: Generated content (poems, stories, coloring books)
- **reviews**: User ratings and feedback
- **fine_tuning_data**: Refinement history
- **subscription_plans**: Available subscription tiers

## Environment Variables

- `OPENAI_API_KEY`: Your OpenAI API key (required)
- `JWT_SECRET`: Secret for JWT token signing (change in production)
- `DATABASE_PATH`: Path to SQLite database file

## Production Deployment

1. Set secure environment variables
2. Use a production database (PostgreSQL recommended for scale)
3. Configure proper CORS and security headers
4. Set up SSL/TLS
5. Consider using a CDN for static assets

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

