import React from 'react';
import {
  Copy,
  MessageSquarePlus,
  PanelLeft,
  PanelRight,
  ShieldCheck,
} from 'lucide-react';

export default function Header({
  demoMode,
  onToggleMode,
  threadId,
  onCopyThread,
  onNewChat,
  onToggleLeft,
  onToggleRight,
}) {
  return (
    <header className="header">
      <div className="header-left">
        <div className="brand-icon">
          <ShieldCheck size={16} />
        </div>
        <h1 className="brand-title">Enterprise IT Support RAG AI Agent</h1>
        <button
          type="button"
          onClick={onToggleMode}
          title="Click to toggle Demo Mode / Live APP"
          className={demoMode ? 'mode-pill demo' : 'mode-pill live'}
        >
          <span className="mode-dot" />
          <span>{demoMode ? 'Demo Mode' : 'Live APP'}</span>
        </button>
      </div>

      <div className="header-right">
        <div className="thread-chip">
          <span className="thread-label">thread_id</span>
          <span className="thread-id">{threadId}</span>
          <button
            type="button"
            onClick={onCopyThread}
            className="icon-btn tiny"
            title="Copy thread_id"
          >
            <Copy size={13} />
          </button>
        </div>

        <button
          type="button"
          onClick={onNewChat}
          className="btn-header btn-new-chat"
        >
          <MessageSquarePlus size={14} />
          <span className="btn-label-sm">New Chat</span>
        </button>

        <button
          type="button"
          onClick={onToggleLeft}
          className="icon-btn"
          title="Toggle Left Sidebar"
        >
          <PanelLeft size={16} />
        </button>
        <button
          type="button"
          onClick={onToggleRight}
          className="icon-btn"
          title="Toggle Right Panel"
        >
          <PanelRight size={16} />
        </button>
      </div>
    </header>
  );
}
