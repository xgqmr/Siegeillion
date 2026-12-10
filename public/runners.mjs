// Who you can breach as, and how each one gets through a wall.
//   reach  how far short of the wall the move starts      windup  time until it connects
//   follow how long the finishing frame is held            dash    forward speed during the move
export const RUNNERS = {
  oryx: { name: 'Oryx', move: 'Remah Dash', reach: 0, windup: 0, follow: 0.1, dash: 300, sound: 'crash' },
  sledge: { name: 'Sledge', move: 'Breaching Hammer', reach: 14, windup: 0.17, follow: 0.11, dash: 0, sound: 'hammer' },
  buck: { name: 'Buck', move: 'Skeleton Key', reach: 42, windup: 0.1, follow: 0.14, dash: 0, sound: 'shotgun' },
  aruni: { name: 'Aruni', move: 'Cyber Punch', reach: 12, windup: 0.13, follow: 0.12, dash: 0, sound: 'punch' },
  ram: { name: 'Ram', move: 'BU-GI Breacher', reach: 24, windup: 0.12, follow: 0.05, dash: 0, sound: 'drill' },
  blackbeard: { name: 'Blackbeard', move: 'Shield Bash', reach: 12, windup: 0.07, follow: 0.12, dash: 160, sound: 'bash' },
  ash: { name: 'Ash', move: 'Breaching Round', reach: 58, windup: 0.22, follow: 0.12, dash: 0, sound: 'boom' },
};
export const POSES = ['run0', 'run1', 'run2', 'run3', 'ready', 'strike', 'stand', 'flex', 'smug', 'hurt'];
