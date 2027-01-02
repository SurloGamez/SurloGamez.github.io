/**
 * Every exhibit in the gallery, from the bottom of the tree up. Entries
 * alternate left / right, and the tree grows to fit the list.
 *
 * id           unique string
 * title        shown under the frame and in the exhibit view
 * description  shown in the exhibit view
 * video        silent clip in public/videos, e.g. '/videos/my-game.mp4' (or null)
 * poster       16:9 still in public/posters, e.g. '/posters/my-game.png' (or null);
 *              hangs on the canvas in the world and shows while the clip loads
 * link         { label, url } (or null to hide the button)
 */
export const exhibits = [
  {
    id: 'project-1',
    title: 'DA_FLOP',
    description: `Designed the art concept for most of the game's characters, shaping the visual identity and creative direction of the roster.
    Built the CPU opponent using an in-depth simulation approach to evaluate and select optimal moves, rather than relying on nested conditional logic.
    Ran showcase booth at the Boston Indie Developer Festival`,
    video: null,
    poster: '/posters/DaFlopThumbnail.png',
    link: { label: 'View on GitHub', url: 'https://github.com/SurloGamez' },
  },
  {
    id: 'project-2',
    title: 'DS7',
    description: `Drifting game with tandem style scoring system. Custom polygon physics engine and friction physics written from scratch`,
    video: '/videos/DS7.mp4',
    poster: '/posters/DS7_cover.png',
    link: { label: 'Play on Scratch', url: 'https://scratch.mit.edu/projects/1227895319/' },
  },
  {
    id: 'project-3',
    title: 'Project Three',
    description: 'Describe the game here.',
    video: null,
    poster: null,
    link: null,
  },
  {
    id: 'project-4',
    title: 'Project Four',
    description: 'Describe the game here.',
    video: null,
    poster: null,
    link: null,
  },
  {
    id: 'project-5',
    title: 'Project Five',
    description: 'Describe the game here.',
    video: null,
    poster: null,
    link: null,
  },
  {
    id: 'project-6',
    title: 'Project Six',
    description: 'Describe the game here.',
    video: null,
    poster: null,
    link: null,
  },
]
