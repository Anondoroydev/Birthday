import { SurpriseConfig } from '../types';

export const DEFAULT_CONFIG: SurpriseConfig = {
  recipientName: 'My Girl',
  senderName: 'Yours Forever',
  age: 20,
  birthDate: 'November 9',
  relationship: 'My favorite person',
  curtainNotice: 'DO NOT LIFT UNTIL 20 YEARS 🎀',
  introMessage: 'My girl was born 20 years ago today! 💖 Yes, it\'s YOU! A magical little surprise awaits inside...',
  cakeMessage: 'Happy Birthday, My Girl! 💖',
  letterSalutation: 'My favorite person 💖',
  letterBody: `You know, having you in my life makes everything feel a little brighter and a lot more beautiful 💕

I love the way you make me smile, the way you make ordinary moments feel special, and the way you somehow make my heart feel at home 🏡

I want us to share unlimited laughs, love, silly fights, late-night talks, and countless beautiful memories together 🌸💫

Thank you for being my comfort, my happiness, and my favorite person in every single sense.

Happy Birthday, beautiful! Today and every day, you deserve all the magic in the universe 💕`,
  letterClosing: 'I love you forever and ever and ever 💖🎉',
  finalMessage: `May this year bring you as much happiness as you bring into my life every day. 
You are one of a kind, truly unforgettable, and loved beyond words. Happy 20th Birthday! 🎂💖`,
  photos: [
    {
      id: 'photo-1',
      url: '/src/assets/images/romantic_sunset_couple_1794235533246.jpg',
      caption: 'Golden hour moments with you 🌅',
      date: 'Summer memories',
      rotation: -2,
    },
    {
      id: 'photo-2',
      url: '/src/assets/images/romantic_coffee_date_1794235533810.jpg',
      caption: 'Cozy coffee dates & endless talks ☕💕',
      date: 'Our favorite morning',
      rotation: 3,
    },
    {
      id: 'photo-3',
      url: '/src/assets/images/romantic_sparkler_night_1794235534993.jpg',
      caption: 'That radiant smile that lights up everything 💕',
      date: 'Celebration night',
      rotation: -1,
    },
    {
      id: 'photo-4',
      url: '/src/assets/images/romantic_birthday_gift_1794235535860.jpg',
      caption: 'Every gift is small compared to having you 🎁',
      date: 'Special surprises',
      rotation: 2,
    },
  ],
  timeline: [
    {
      id: 'time-1',
      title: 'The First Time We Met',
      date: 'Day 1',
      description: 'The exact moment I realized my life was about to become infinitely sweeter and more colorful.',
      emoji: '🌸',
      imageUrl: '/src/assets/images/romantic_coffee_date_1794235533810.jpg',
    },
    {
      id: 'time-2',
      title: 'Our First 3AM Phone Call',
      date: 'Month 2',
      description: 'Talking about everything and nothing until the birds started chirping outside. I never wanted it to end.',
      emoji: '🌙',
      imageUrl: '/src/assets/images/romantic_sunset_couple_1794235533246.jpg',
    },
    {
      id: 'time-3',
      title: 'That Unforgettable Adventure',
      date: 'Special Day',
      description: 'Getting lost together, laughing till our stomachs hurt, and taking hundreds of silly pictures.',
      emoji: '🌸',
      imageUrl: '/src/assets/images/romantic_sparkler_night_1794235534993.jpg',
    },
    {
      id: 'time-4',
      title: 'Today: Your 20th Birthday! 🎂',
      date: 'Today',
      description: 'Celebrating 20 years of you gracing this world with your beauty, grace, and huge warm heart.',
      emoji: '🎉',
      imageUrl: '/src/assets/images/romantic_birthday_gift_1794235535860.jpg',
    },
  ],
  wishes: [
    {
      id: 'wish-1',
      title: 'Infinite Happiness',
      message: 'May your days be filled with endless smiles, pure peace of mind, and reasons to dance.',
      emoji: '🌟',
    },
    {
      id: 'wish-2',
      title: 'Dreams Fulfilled',
      message: 'May every ambitious dream and silent wish in your heart blossom into reality this year.',
      emoji: '🎯',
    },
    {
      id: 'wish-3',
      title: 'Endless Love & Care',
      message: 'Know that no matter where life leads, someone will always cherish you unconditionally.',
      emoji: '💖',
    },
    {
      id: 'wish-4',
      title: 'Health & Radiance',
      message: 'Stay healthy, stay glowing, and keep spreading that infectious energy wherever you go.',
      emoji: '🌺',
    },
  ],
  reasonsToLove: [
    'Your sweet laugh that instantly brightens up my worst days',
    'The cute crinkle in your nose when you smile',
    'How deeply you care about the people around you',
    'Our silly inside jokes that no one else understands',
    'The comfort and peace I feel whenever we are together',
    'Your warmth, kindness, and beautiful heart',
  ],
  themeColor: 'pink',
  customAudioUrl: null,
  customAudioName: null,
};
