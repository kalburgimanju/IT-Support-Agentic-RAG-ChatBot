import React from 'react';
import {
  BookOpenCheck,
  Check,
  ExternalLink,
  FileSearch,
  FileText,
  GitBranch,
} from 'lucide-react';
import { INDEX_NAME, MODEL_NAME } from '../config';

function getDomain(url) {
  try {
    return new URL(url).hostname.replace('www.', '');
  } catch {
    return url;
  }
}

function getSafeUrl(url) {
  return /^https?:\/\//i.test(url) ? url : '#';
}

export default function RightPanel({
  rightTab,
  setRightTab,
  citeFilter,
  setCiteFilter,
  workflowSteps,
  workflowDone,
  citations,
}) {
  const visibleCitations = citations.filter(
    (c) => citeFilter === 'all' || c.type === citeFilter
  );

  return (
    <aside className="right-panel">
      <div className="tabs-wrap">
        <div className="tabs-grid">
          <button
            type="button"
            className={rightTab === 'workflow' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => setRightTab('workflow')}
          >
            <GitBranch size={14} className="tab-icon-blue" />
            <span>Workflow Track</span>
          </button>
          <button
            type="button"
            className={rightTab === 'citations' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => setRightTab('citations')}
          >
            <BookOpenCheck size={14} />
            <span>Citations ({citations.length})</span>
          </button>
        </div>
      </div>

      {rightTab === 'workflow' ? (
        <div className="panel-scroll">
          <div className="workflow-wrap">
            <div>
              <p className="workflow-label">
                {workflowDone ? 'Latest Execution Trace' : 'Ready for query'}
              </p>
              <div className="timeline">
                {workflowSteps.map((step, idx) => (
                  <div key={idx} className="timeline-item">
                    {idx < workflowSteps.length - 1 && <div className="timeline-line" />}
                    <div className={workflowDone ? 'timeline-node done' : 'timeline-node'}>
                      {workflowDone ? <Check size={12} /> : <span className="timeline-dot" />}
                    </div>
                    <div className="timeline-content">
                      <h4 className="timeline-heading">{step.heading}</h4>
                      <p className="timeline-text">{step.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <p className="model-meta">
              Model: {MODEL_NAME} · Index: {INDEX_NAME}
            </p>
          </div>
        </div>
      ) : (
        <div className="panel-scroll">
          <div className="filter-row">
            <button
              type="button"
              className={citeFilter === 'all' ? 'filter-btn active' : 'filter-btn'}
              onClick={() => setCiteFilter('all')}
            >
              All
            </button>
            <button
              type="button"
              className={citeFilter === 'pinecone' ? 'filter-btn active' : 'filter-btn'}
              onClick={() => setCiteFilter('pinecone')}
            >
              Pinecone (KB)
            </button>
            <button
              type="button"
              className={citeFilter === 'tavily' ? 'filter-btn active' : 'filter-btn'}
              onClick={() => setCiteFilter('tavily')}
            >
              Tavily (Web)
            </button>
          </div>

          {visibleCitations.length === 0 ? (
            <div className="cite-empty">
              <FileSearch size={24} style={{ margin: '0 auto 8px', color: '#cbd5e1' }} />
              <p style={{ margin: 0 }}>Submit a query to inspect Pinecone &amp; Tavily citations.</p>
            </div>
          ) : (
            <div className="cite-list">
              {visibleCitations.map((c) => {
                const isKb = c.type === 'pinecone';
                const pct = Math.min(100, Math.max(0, Number(c.score_pct) || 0));
                const barCls =
                  pct >= 55 ? 'score-bar-fill high' : pct >= 45 ? 'score-bar-fill mid' : 'score-bar-fill low';

                return (
                  <div key={c.id} className="cite-card">
                    <div className="cite-card-top">
                      <div className="cite-card-left">
                        <span className={isKb ? 'cite-badge kb' : 'cite-badge wb'}>
                          [{isKb ? 'KB' : 'WB'}-{pct}%]
                        </span>
                        <span className="cite-source-label">
                          {isKb ? 'Pinecone #' + c.id : 'Tavily #' + c.id}
                        </span>
                      </div>
                      <span className="cite-score">{pct}% match</span>
                    </div>

                    <div className="score-bar-track">
                      <div className={barCls} style={{ width: pct + '%' }} />
                    </div>

                    {isKb ? (
                      <div>
                        <div className="cite-doc-row">
                          <FileText size={12} color="#0d9488" />
                          <span className="cite-doc-name">{c.title}</span>
                        </div>
                        <p className="cite-ref">{c.ref}</p>
                      </div>
                    ) : (
                      <div>
                        <a
                          href={getSafeUrl(c.ref)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="cite-link"
                        >
                          <ExternalLink size={12} color="#0284c7" style={{ flexShrink: 0, marginTop: 2 }} />
                          <span>{c.title}</span>
                        </a>
                        <p className="cite-domain">{getDomain(c.ref)}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
