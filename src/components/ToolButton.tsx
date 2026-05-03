type ToolButtonProps = {
  active?: boolean;
  label: string;
  onClick: () => void;
};

export default function ToolButton({ active = false, label, onClick }: ToolButtonProps) {
  return (
    <button className={active ? 'tool-button active' : 'tool-button'} onClick={onClick} type="button">
      {label}
    </button>
  );
}
