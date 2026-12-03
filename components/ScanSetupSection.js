(function (global) {
  'use strict';

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[ch];
    });
  }

  const state = {
    container: null,
    modelId: 'im-c2000-2500',
    methodId: 'smb',
    selectedNodeId: 'smb-pc',
    copiedIndex: -1
  };

  function copyText(text, index) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        markCopied(index);
      }).catch(function () {
        fallbackCopy(text, index);
      });
    } else {
      fallbackCopy(text, index);
    }
  }

  function fallbackCopy(text, index) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      markCopied(index);
    } finally {
      document.body.removeChild(textarea);
    }
  }

  function markCopied(index) {
    state.copiedIndex = index;
    const buttons = state.container ? state.container.querySelectorAll('.copy-snippet-btn') : [];
    buttons.forEach(function (btn) {
      const btnIdx = Number(btn.getAttribute('data-copy-idx'));
      btn.textContent = btnIdx === index ? 'Copied ✓' : 'Copy';
      btn.classList.toggle('is-copied', btnIdx === index);
    });
    window.setTimeout(function () {
      if (state.copiedIndex === index) {
        state.copiedIndex = -1;
        buttons.forEach(function (btn) {
          btn.textContent = 'Copy';
          btn.classList.remove('is-copied');
        });
      }
    }, 1800);
  }

  function render() {
    if (!state.container || !global.ScanSetupGuides || !global.ScanNetworkDiagram) return;

    const guides = global.ScanSetupGuides;
    const model = guides.MODEL_SERIES[state.modelId];
    const method = guides.METHODS[state.methodId];
    const callouts = guides.CALLOUTS[state.modelId][state.methodId] || [];
    const steps = guides.GUIDES[state.modelId][state.methodId] || [];

    state.container.innerHTML = `
      <div class="section-head scan-section-head">
        <div>
          <div class="eyebrow"><span class="eyebrow-line"></span> SCANNING &amp; NETWORK SETUP</div>
          <h2>Scan to Folder &amp; Scan to Email Setup</h2>
          <p>Compare model-specific SMB and SMTP requirements, inspect firewall ports, and follow step-by-step Web Image Monitor configuration.</p>
        </div>
        <div class="step-count"><span>${escapeHTML(model.shortLabel)} · ${escapeHTML(method.shortLabel)}</span></div>
      </div>

      <div class="scan-controls">
        <div class="scan-control-group" role="group" aria-label="Ricoh MFP Model Series">
          <span class="scan-control-label">1. SELECT MODEL SERIES</span>
          <div class="scan-model-grid">
            ${Object.values(guides.MODEL_SERIES).map(function (entry) {
              const active = entry.id === state.modelId;
              return `
                <button type="button" class="scan-model-btn ${active ? 'is-active' : ''}" data-model-series="${escapeHTML(entry.id)}" aria-pressed="${active}">
                  <div class="scan-model-btn-top">
                    <strong>${escapeHTML(entry.label)}</strong>
                    <span class="scan-panel-pill">${escapeHTML(entry.panelGeneration)}</span>
                  </div>
                  <span class="scan-model-meta">${escapeHTML(entry.summary)}</span>
                  <span class="scan-model-path"><strong>Panel path:</strong> ${escapeHTML(entry.panelPath)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <div class="scan-control-group" role="tablist" aria-label="Scan Protocol Method">
          <span class="scan-control-label">2. SELECT SCAN METHOD</span>
          <div class="scan-method-tabs">
            ${Object.values(guides.METHODS).map(function (m) {
              const active = m.id === state.methodId;
              return `
                <button type="button" role="tab" aria-selected="${active}" class="scan-method-tab ${active ? 'is-active' : ''}" data-scan-method="${escapeHTML(m.id)}">
                  <span class="scan-tab-title">${escapeHTML(m.label)}</span>
                  <span class="scan-tab-sub">${escapeHTML(m.shortLabel)} — ${escapeHTML(m.summary)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <div id="scan-diagram-mount"></div>

      <div class="scan-callouts">
        ${callouts.map(function (item) {
          return `
            <div class="scan-callout scan-callout--${escapeHTML(item.tone)}">
              <span class="scan-callout-badge">${item.tone === 'danger' ? '!' : item.tone === 'warn' ? '⚠' : 'i'}</span>
              <div>
                <strong>${escapeHTML(item.title)}</strong>
                <p>${escapeHTML(item.body)}</p>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="scan-steps-wrap">
        <div class="scan-subhead">
          <h3>${escapeHTML(method.label)} Steps for ${escapeHTML(model.label)}</h3>
          <span>${steps.length} STEPS</span>
        </div>
        <div class="scan-steps-grid">
          ${steps.map(function (s) {
            return `
              <article class="scan-step-card">
                <div class="scan-step-top">
                  <span class="step-number">${escapeHTML(s.step)}</span>
                  <span class="scan-step-tag">${escapeHTML(s.tag)}</span>
                </div>
                <h4>${escapeHTML(s.title)}</h4>
                <p>${escapeHTML(s.description)}</p>
                ${s.details && s.details.length ? `
                  <ul class="scan-step-notes">
                    ${s.details.map(function (d) {
                      return `<li>${escapeHTML(d)}</li>`;
                    }).join('')}
                  </ul>
                ` : ''}
              </article>
            `;
          }).join('')}
        </div>
      </div>

      <div class="scan-bottom-grid">
        <div class="scan-quickref">
          <div class="scan-subhead">
            <h3>Technician Quick-Reference</h3>
            <span>COPY PATHS &amp; RELAYS</span>
          </div>
          <div class="snippet-list">
            ${guides.QUICK_SNIPPETS.map(function (snip, idx) {
              return `
                <div class="snippet-row">
                  <div class="snippet-copy">
                    <small>${escapeHTML(snip.label)}</small>
                    <code>${escapeHTML(snip.value)}</code>
                  </div>
                  <button type="button" class="copy-snippet-btn" data-copy-idx="${idx}" data-copy-value="${escapeHTML(snip.value)}">Copy</button>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="scan-troubleshoot">
          <div class="scan-subhead">
            <h3>Troubleshooting Matrix</h3>
            <span>COMMON SCAN ERRORS</span>
          </div>
          <div class="troubleshoot-list">
            ${guides.TROUBLESHOOTING.map(function (row, idx) {
              return `
                <details class="manual-step"${idx === 0 ? ' open' : ''}>
                  <summary>
                    <span class="manual-no">${String(idx + 1).padStart(2, '0')}</span>
                    <span class="manual-step-title">
                      <strong>${escapeHTML(row.symptom)}</strong>
                      <small>Click to view root cause &amp; fix</small>
                    </span>
                    <span class="manual-step-toggle" aria-hidden="true">+</span>
                  </summary>
                  <div class="manual-step-content">
                    <p><strong>Likely Cause:</strong> ${escapeHTML(row.cause)}</p>
                    <p><strong>Resolution:</strong> ${escapeHTML(row.fix)}</p>
                  </div>
                </details>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    const diagramMount = state.container.querySelector('#scan-diagram-mount');
    function handleSelectNode(nodeId) {
      state.selectedNodeId = nodeId;
      global.ScanNetworkDiagram.render(diagramMount, {
        modelId: state.modelId,
        methodId: state.methodId,
        selectedNodeId: state.selectedNodeId,
        onSelectNode: handleSelectNode
      });
    }
    global.ScanNetworkDiagram.render(diagramMount, {
      modelId: state.modelId,
      methodId: state.methodId,
      selectedNodeId: state.selectedNodeId,
      onSelectNode: handleSelectNode
    });

    state.container.querySelectorAll('[data-model-series]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextModel = btn.getAttribute('data-model-series');
        if (nextModel && nextModel !== state.modelId) {
          state.modelId = nextModel;
          render();
        }
      });
    });

    state.container.querySelectorAll('[data-scan-method]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextMethod = btn.getAttribute('data-scan-method');
        if (nextMethod && nextMethod !== state.methodId) {
          state.methodId = nextMethod;
          state.selectedNodeId = nextMethod === 'smb' ? 'smb-pc' : 'smtp-relay';
          render();
        }
      });
    });

    state.container.querySelectorAll('.copy-snippet-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        copyText(btn.getAttribute('data-copy-value'), Number(btn.getAttribute('data-copy-idx')));
      });
    });
  }

  function init(container) {
    if (!container) return;
    state.container = container;
    render();
  }

  function setModelSeries(modelId) {
    if (global.ScanSetupGuides && global.ScanSetupGuides.MODEL_SERIES[modelId]) {
      state.modelId = modelId;
      render();
    }
  }

  global.ScanSetupSection = {
    init: init,
    setModelSeries: setModelSeries
  };
})(window);
