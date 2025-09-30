import './ConfirmDialog.css';

export default function ConfirmDialog({ onConfirm, onDelete, onClose }) {
  
  return (
    <div className="dialog-overlay">
      <div className="dialog-box">
        <p>אנא בחר האם למחוק את הקבוצה או להשאר בה</p>
        <div className="dialog-buttons">
          <button onClick={onConfirm}>להשאר</button>
          <button onClick={onDelete}>למחוק</button>
        </div>
        <button className="close-btn" onClick={onClose}>✖</button>
      </div>
    </div>
  );
}
