type CaptureOverlayProps = {
  isCapturing: boolean;
  onCapture: () => void;
};

export default function CaptureOverlay({ isCapturing, onCapture }: CaptureOverlayProps) {
  return (
    <div className="empty-state">
      <div className="empty-card">
        <div className="empty-kicker">Cmd+Shift+2</div>
        <h1>Capture, annote, colle dans ChatGPT.</h1>
        <p>Sélectionne une zone de l’écran. L’image s’ouvrira ici automatiquement pour l’annotation.</p>
        <button className="primary-button" disabled={isCapturing} onClick={onCapture} type="button">
          {isCapturing ? 'Sélection en cours...' : 'Lancer une capture'}
        </button>
      </div>
    </div>
  );
}
