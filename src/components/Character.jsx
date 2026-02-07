import idleGif from '../assets/flchan/idle.gif';
import sessionGif from '../assets/flchan/session.gif';
import deepGif from '../assets/flchan/deep.gif';
import getattentionGif from '../assets/flchan/getattention.gif';

const STATE_GIFS = {
  idle: idleGif,
  session: sessionGif,
  deep: deepGif,
  getattention: getattentionGif,
};

/**
 * FL Chan–inspired character using animated GIFs.
 *
 * Props:
 *   animState: 'idle' | 'session' | 'deep' | 'getattention'
 */
export default function Character({ animState = 'idle' }) {
  const src = STATE_GIFS[animState] || idleGif;

  return (
    <div className="flex flex-col items-center" style={{ width: 150, height: 180 }}>
      <img
        src={src}
        alt="Focus Buddy"
        draggable={false}
        style={{
          width: 150,
          height: 180,
          objectFit: 'contain',
          imageRendering: 'auto',
        }}
      />
    </div>
  );
}
