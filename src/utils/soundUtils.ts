// Cache audio objects to prevent recreating them each time
const audioCache: { [key: string]: HTMLAudioElement } = {};

export const playSound = async (soundName: 'danger' | 'pomodoro', loop: boolean = false) => {
  try {
    // Try to get cached audio
    let audio = audioCache[soundName];

    // If not cached, create new audio object
    if (!audio) {
      audio = new Audio();
      audio.src = `/${soundName}.mp3`; // Remove 'sounds/' from path since files are in root of public
      audioCache[soundName] = audio;

      // Log the attempted URL
      console.log(`Loading sound from: ${audio.src}`);

      // Wait for audio to be loaded
      await new Promise((resolve, reject) => {
        audio.addEventListener('canplaythrough', resolve, { once: true });
        audio.addEventListener(
          'error',
          e => {
            reject(new Error(`Failed to load audio: ${e.message}`));
          },
          { once: true }
        );

        // Force load the audio
        audio.load();
      });
    }

    // Set loop property
    audio.loop = loop;

    // If the audio is already playing, don't start it again
    if (audio.paused) {
      // Play the sound
      await audio.play();
    }
  } catch (error) {
    console.error(`Failed to play ${soundName} sound:`, error);
    // Log more details about the error
    if (error instanceof Error) {
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name,
      });
    }
  }
};

export const stopSound = (soundName: 'danger' | 'pomodoro') => {
  const audio = audioCache[soundName];
  if (audio) {
    audio.loop = false; // Ensure loop is turned off
    audio.pause();
    audio.currentTime = 0;
  }
};
