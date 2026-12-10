// Quiet caption that sits beside the "Your Vibe" heading, one per category.
export const VIBE_CAPTIONS = {
  Music: 'Connect through the beat',
  Movies: 'Lose yourself in the frame',
  Books: 'Wander between the lines',
  Games: 'Play your way through',
  Podcasts: 'Tune into the conversation',
};

export const vibeCaption = (category) => VIBE_CAPTIONS[category] || VIBE_CAPTIONS.Music;