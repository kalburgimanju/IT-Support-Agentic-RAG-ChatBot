import React from 'react';
import { Braces, Copy, X } from 'lucide-react';

export default function PayloadModal({ payload, onCopy, onClose }) {
  const jsonText = JSON.stringify(payload, null, 2);

  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <div className="modal-header">
          <div className="modal-title-group">
            <Braces size={16} color="#2563eb" />
            <h3 className="modal-title">/api/chat Payload Preview</h3>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <pre className="modal-pre">{jsonText}</pre>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={() => onCopy(jsonText)}>
            <Copy size={14} />
            <span>Copy JSON</span>
          </button>
          <button type="button" className="btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
