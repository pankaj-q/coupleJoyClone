import { PrismaClient, IdeaCategory, Difficulty } from '@prisma/client';

const prisma = new PrismaClient();

const IDEAS: {
  category: IdeaCategory;
  title: string;
  description: string;
  emojis: string[];
  steps: string[];
  difficulty: Difficulty;
  duration: string;
  season?: string;
}[] = [
  // Date Night
  {
    category: 'DATE_NIGHT',
    title: 'Cooking Together Challenge',
    description: 'Pick a recipe you\'ve never made before and cook it together. No takeout allowed!',
    emojis: ['👩‍🍳', '👨‍🍳', '🍝'],
    steps: [
      'Pick a cuisine or recipe neither of you has tried',
      'Shop for ingredients together',
      'Cook together — split tasks',
      'Set the table nicely with candles',
      'Enjoy your meal and rate it!',
    ],
    difficulty: 'EASY',
    duration: '2 hours',
  },
  {
    category: 'DATE_NIGHT',
    title: 'Stargazing Picnic',
    description: 'Pack snacks, blankets, and head to a quiet spot to watch the stars.',
    emojis: ['🌟', '🌙', '🧺'],
    steps: [
      'Check the weather and find a dark spot',
      'Pack a picnic basket with snacks and drinks',
      'Bring blankets and pillows',
      'Use a stargazing app to identify constellations',
      'Make a wish together on a shooting star',
    ],
    difficulty: 'EASY',
    duration: '2-3 hours',
  },
  {
    category: 'DATE_NIGHT',
    title: 'At-Home Spa Night',
    description: 'Transform your home into a relaxing spa for two.',
    emojis: ['🛁', '🕯️', '💆'],
    steps: [
      'Set up candles and dim the lights',
      'Prepare face masks and treatments',
      'Take turns giving massages',
      'Play relaxing music',
      'End with a warm bath together',
    ],
    difficulty: 'EASY',
    duration: '2 hours',
  },

  // Valentine
  {
    category: 'VALENTINE',
    title: 'Love Letter Exchange',
    description: 'Write heartfelt letters to each other and read them aloud by candlelight.',
    emojis: ['💌', '✍️', '🕯️'],
    steps: [
      'Get nice paper and pens',
      'Write a letter describing your favorite memories together',
      'Write about what you love about each other',
      'Write about your hopes for the future',
      'Exchange letters and read them aloud',
      'Keep the letters in a special box',
    ],
    difficulty: 'EASY',
    duration: '1 hour',
    season: 'valentine',
  },
  {
    category: 'VALENTINE',
    title: 'DIY Valentine Gifts',
    description: 'Create handmade gifts for each other — no store-bought allowed!',
    emojis: ['🎨', '✂️', '🎁'],
    steps: [
      'Decide on a theme (scrapbook, painting, playlist, etc.)',
      'Gather materials',
      'Work on your gifts side by side',
      'Exchange and explain your creations',
      'Display your gifts somewhere special',
    ],
    difficulty: 'MEDIUM',
    duration: '2-3 hours',
    season: 'valentine',
  },

  // Random Acts
  {
    category: 'RANDOM_ACT',
    title: 'Surprise Love Notes',
    description: 'Hide little love notes around the house for your partner to find.',
    emojis: ['📝', '💕', '🔍'],
    steps: [
      'Write 10 small love notes',
      'Hide them in unexpected places (lunch bag, pillow, shoes, book)',
      'Send a clue text letting them know',
      'Watch them discover each note',
    ],
    difficulty: 'EASY',
    duration: '30 min',
  },
  {
    category: 'RANDOM_ACT',
    title: 'Breakfast in Bed',
    description: 'Surprise your partner with a beautiful breakfast served in bed.',
    emojis: ['🥞', '☕', '🌹'],
    steps: [
      'Plan the menu (their favorites!)',
      'Wake up earlier than them',
      'Prepare everything quietly',
      'Arrange on a tray with a flower',
      'Serve with a smile and a kiss',
    ],
    difficulty: 'EASY',
    duration: '45 min',
  },

  // Emoji Games
  {
    category: 'EMOJI_GAME',
    title: 'Emoji Movie Challenge',
    description: 'Guess the movie from a series of emojis — take turns!',
    emojis: ['🎬', '🤔', '🎯'],
    steps: [
      'One person thinks of a movie',
      'Describe it using only emojis (max 6)',
      'The other person has 3 guesses',
      'Switch roles after each correct guess',
      'Keep score — loser makes dinner!',
    ],
    difficulty: 'EASY',
    duration: '20-30 min',
  },
  {
    category: 'EMOJI_GAME',
    title: 'Emoji Storytelling',
    description: 'Tell a story using only emojis, then guess what the other person is saying.',
    emojis: ['📖', '😄', '❓'],
    steps: [
      'Take turns telling a story with 10 emojis',
      'The other person interprets the story',
      'Rate how close they got out of 10',
      'The funniest interpretation wins!',
    ],
    difficulty: 'EASY',
    duration: '15-20 min',
  },

  // Question Games
  {
    category: 'QUESTION_GAME',
    title: '20 Questions: Deep Edition',
    description: 'Ask each other 20 deep questions to learn something new.',
    emojis: ['❓', '💭', '💞'],
    steps: [
      'Take turns asking questions',
      'No judgment — be completely honest',
      'Questions: What\'s your biggest fear? What\'s a dream you haven\'t told me?',
      'Keep going until you\'ve asked 20 each',
      'End with a hug',
    ],
    difficulty: 'MEDIUM',
    duration: '45 min',
  },
  {
    category: 'QUESTION_GAME',
    title: 'Would You Rather: Couple Edition',
    description: 'Fun "Would You Rather" questions made for couples.',
    emojis: ['🤔', '🔄', '😆'],
    steps: [
      'One person reads a "Would You Rather" question',
      'Both answer and explain why',
      'The most interesting answer gets a point',
      'Best of 10 wins a massage!',
    ],
    difficulty: 'EASY',
    duration: '15 min',
  },

  // Photo Challenges
  {
    category: 'PHOTO_CHALLENGE',
    title: 'Recreate Your First Photo',
    description: 'Find your first photo together and recreate it as closely as possible.',
    emojis: ['📸', '🔄', '💑'],
    steps: [
      'Find the first photo you ever took together',
      'Go to the same location (or approximate it)',
      'Wear similar clothes',
      'Recreate the exact pose and expression',
      'Take the new photo and compare side by side',
    ],
    difficulty: 'MEDIUM',
    duration: '1-2 hours',
  },
  {
    category: 'PHOTO_CHALLENGE',
    title: '365 Days Photo Collage',
    description: 'Take one photo a day for a month and make a collage at the end.',
    emojis: ['📅', '📸', '🎨'],
    steps: [
      'Commit to taking one photo together every day',
      'It can be anything — a selfie, your food, a view',
      'At the end of the month, gather all photos',
      'Create a collage using a photo app',
      'Use it as your phone wallpaper!',
    ],
    difficulty: 'MEDIUM',
    duration: '30 days',
  },
];

async function main() {
  console.log('[Seed] Starting...');

  for (const idea of IDEAS) {
    await prisma.idea.upsert({
      where: {
        id: idea.title.toLowerCase().replace(/\s+/g, '-'),
      },
      update: {},
      create: {
        id: idea.title.toLowerCase().replace(/\s+/g, '-'),
        category: idea.category,
        title: idea.title,
        description: idea.description,
        emojis: idea.emojis,
        steps: idea.steps,
        difficulty: idea.difficulty,
        duration: idea.duration,
        season: idea.season || null,
      },
    });
  }

  console.log(`[Seed] Created ${IDEAS.length} ideas`);
  console.log('[Seed] Done!');
}

main()
  .catch((e) => {
    console.error('[Seed] Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
