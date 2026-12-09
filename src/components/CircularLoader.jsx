const loaderStyles = `
  .rl-wrap {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 18px;
    padding: 56px 24px;
  }

  .rl-ring {
    position: relative;
    width: 46px;
    height: 46px;
  }

  .rl-ring::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 50%;
    border: 2.5px solid rgba(255,255,255,0.08);
    border-top-color: #8B5CF6;
    border-right-color: rgba(167,139,250,0.5);
    animation: rl-spin 0.85s linear infinite;
  }

  .rl-ring::after {
    content: '';
    position: absolute;
    inset: 9px;
    border-radius: 50%;
    border: 2px solid transparent;
    border-bottom-color: #A78BFA;
    animation: rl-spin-reverse 1.3s linear infinite;
  }

  @keyframes rl-spin { to { transform: rotate(360deg); } }
  @keyframes rl-spin-reverse { to { transform: rotate(-360deg); } }

  .rl-label {
    font-family: 'Outfit', ui-sans-serif, system-ui, sans-serif;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: #71717A;
    animation: rl-fade 1.6s ease-in-out infinite;
  }

  @keyframes rl-fade {
    0%, 100% { opacity: 0.45; }
    50% { opacity: 1; }
  }
`;

export default function CircularLoader({ label = 'Preparing your workspace' }) {
  return (
    <div className="rl-wrap">
      <style>{loaderStyles}</style>
      <div className="rl-ring" />
      <span className="rl-label">{label}</span>
    </div>
  );
}
