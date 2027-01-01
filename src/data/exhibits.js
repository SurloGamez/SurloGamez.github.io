/**
 * Every exhibit in the gallery, in walking order. Entries alternate
 * left / right down the road, and the road grows to fit the list.
 *
 * id           unique string
 * title        shown on the plaque and in the exhibit view
 * description  shown in the exhibit view
 * video        silent clip in public/videos, e.g. '/videos/my-game.mp4' (or null)
 * poster       16:9 still in public/posters, e.g. '/posters/my-game.png' (or null);
 *              hangs on the canvas in the world and shows while the clip loads
 * link         { label, url } (or null to hide the button)
 */
export const exhibits = [
  {
    id: 'project-1',
    title: 'Project One',
    description: 'Describe the game here: what the player does, and what you built.',
    video: null,
    poster: null,
    link: { label: 'View on GitHub', url: 'https://github.com/SurloGamez' },
  },
  {
    id: 'project-2',
    title: 'Project Two',
    description: 'Describe the game here. This template has no link, so no button is shown.',
    video: null,
    poster: null,
    link: null,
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
