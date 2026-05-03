type ExportControlsProps = {
  onCopy: () => void;
  onExport: () => void;
};

export default function ExportControls({ onCopy, onExport }: ExportControlsProps) {
  return (
    <div className="floating-export-controls">
      <button onClick={onCopy} type="button">
        Copy
      </button>
      <button onClick={onExport} type="button">
        Export
      </button>
    </div>
  );
}
