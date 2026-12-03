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

  function renderScanNetworkDiagram(container, options) {
    const guides = global.ScanSetupGuides;
    const model = guides.MODEL_SERIES[options.modelId];
    const method = guides.METHODS[options.methodId];
    const selectedNodeId = options.selectedNodeId || (method.id === 'smb' ? 'smb-pc' : 'smtp-relay');
    const isSmb = method.id === 'smb';
    const isIm = model.id === 'im-c2000-2500';

    const nodeMeta = guides.NETWORK_NODES[selectedNodeId] || guides.NETWORK_NODES.mfp;
    const details = nodeMeta.getDetails(model, method);

    container.innerHTML = `
      <div class="scan-diagram-card">
        <div class="scan-diagram-head">
          <div>
            <span class="eyebrow"><span class="eyebrow-line"></span> NETWORK TOPOLOGY &amp; PACKET FLOW</span>
            <h3>${isSmb ? 'MFP → LAN → Windows PC (SMB)' : 'MFP → DNS / Firewall → Cloud Mail Relay (SMTP)'}</h3>
          </div>
          <span class="scan-diagram-hint">Click or tap any node or port pill to inspect firewall &amp; auth rules</span>
        </div>

        <div class="scan-svg-wrap">
          <svg class="scan-svg" viewBox="0 0 880 340" role="img" aria-label="Interactive Ricoh MFP network topology diagram for ${escapeHTML(method.label)}">
            <defs>
              <marker id="arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#176a54"></path>
              </marker>
              <marker id="arrow-muted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#b9c5bd"></path>
              </marker>
            </defs>

            <!-- Base static tracks -->
            <path d="M 225 170 L 330 170" class="flow-track"></path>
            <path d="M 540 150 C 575 150, 575 88, 610 88" class="flow-track"></path>
            <path d="M 540 190 C 575 190, 575 252, 610 252" class="flow-track"></path>

            <!-- Animated active packet paths -->
            <path d="M 225 170 L 330 170" class="flow-line flow-line--active" marker-end="url(#arrow-active)"></path>
            <path d="M 540 150 C 575 150, 575 88, 610 88" class="flow-line ${isSmb ? 'flow-line--active' : 'flow-line--muted'}" marker-end="url(#${isSmb ? 'arrow-active' : 'arrow-muted'})"></path>
            <path d="M 540 190 C 575 190, 575 252, 610 252" class="flow-line ${!isSmb ? 'flow-line--active' : 'flow-line--muted'}" marker-end="url(#${!isSmb ? 'arrow-active' : 'arrow-muted'})"></path>

            <!-- Left Node: Ricoh MFP -->
            <g class="svg-node ${selectedNodeId === 'mfp' ? 'is-selected' : ''}" data-node="mfp" tabindex="0" role="button" aria-pressed="${selectedNodeId === 'mfp'}">
              <rect x="20" y="96" width="205" height="148" rx="12" class="node-box"></rect>
              <rect x="34" y="110" width="98" height="20" rx="5" class="node-badge-bg"></rect>
              <text x="83" y="124" text-anchor="middle" class="node-badge-text">${escapeHTML(model.shortLabel)}</text>
              <text x="34" y="152" class="node-title">Ricoh MFP</text>
              <text x="34" y="171" class="node-sub">${isIm ? 'Smart Operation Panel' : 'Gen 1 / 2 Panel'}</text>
              <text x="34" y="191" class="node-sub">${isIm ? 'Gen 2.5 / Gen 3' : 'User Tools / Web Image'}</text>
              <rect x="34" y="206" width="177" height="24" rx="6" class="node-meta-pill"></rect>
              <text x="122" y="222" text-anchor="middle" class="node-meta-text">${isSmb ? 'Address Book → Folder' : 'Address Book → Email'}</text>
            </g>

            <!-- Center Node: Router / Firewall & DNS -->
            <g class="svg-node ${selectedNodeId === 'router' ? 'is-selected' : ''}" data-node="router" tabindex="0" role="button" aria-pressed="${selectedNodeId === 'router'}">
              <rect x="330" y="96" width="210" height="148" rx="12" class="node-box"></rect>
              <rect x="344" y="110" width="114" height="20" rx="5" class="node-badge-bg node-badge-bg--neutral"></rect>
              <text x="401" y="124" text-anchor="middle" class="node-badge-text node-badge-text--neutral">GATEWAY &amp; DNS</text>
              <text x="344" y="152" class="node-title">Router / Firewall</text>
              <text x="344" y="171" class="node-sub">${isSmb ? 'LAN Switch / VLAN ACL' : 'DNS UDP 53 + WAN Out'}</text>
              <text x="344" y="191" class="node-sub">${isSmb ? 'Permits LAN TCP 445' : 'Resolves Mail Hostname'}</text>
              <rect x="344" y="206" width="182" height="24" rx="6" class="node-meta-pill"></rect>
              <text x="435" y="222" text-anchor="middle" class="node-meta-text">${isSmb ? 'No Internet Needed' : 'DNS UDP 53 Required'}</text>
            </g>

            <!-- Right Top Branch: Windows PC / File Server -->
            <g class="svg-node ${isSmb ? 'is-branch-active' : 'is-branch-dim'} ${selectedNodeId === 'smb-pc' ? 'is-selected' : ''}" data-node="smb-pc" tabindex="0" role="button" aria-pressed="${selectedNodeId === 'smb-pc'}">
              <rect x="610" y="24" width="250" height="128" rx="12" class="node-box"></rect>
              <rect x="624" y="37" width="144" height="20" rx="5" class="node-badge-bg ${isIm ? '' : 'node-badge-bg--warn'}"></rect>
              <text x="696" y="51" text-anchor="middle" class="node-badge-text ${isIm ? '' : 'node-badge-text--warn'}">${escapeHTML(model.smbBadge)}</text>
              <text x="624" y="76" class="node-title">Windows PC / Server</text>
              <text x="624" y="95" class="node-sub">\\\\PC-NAME\\Scans</text>
              <text x="624" y="113" class="node-sub">TCP 445 · Local "Scanner" User</text>
              <rect x="624" y="122" width="222" height="20" rx="5" class="node-meta-pill"></rect>
              <text x="735" y="136" text-anchor="middle" class="node-meta-text">${isIm ? 'Keep SMB 1.0 Disabled' : 'Check Firmware / SP SMBv2'}</text>
            </g>

            <!-- Right Bottom Branch: SMTP Mail Relay -->
            <g class="svg-node ${!isSmb ? 'is-branch-active' : 'is-branch-dim'} ${selectedNodeId === 'smtp-relay' ? 'is-selected' : ''}" data-node="smtp-relay" tabindex="0" role="button" aria-pressed="${selectedNodeId === 'smtp-relay'}">
              <rect x="610" y="188" width="250" height="128" rx="12" class="node-box"></rect>
              <rect x="624" y="201" width="174" height="20" rx="5" class="node-badge-bg ${isIm ? '' : 'node-badge-bg--warn'}"></rect>
              <text x="711" y="215" text-anchor="middle" class="node-badge-text ${isIm ? '' : 'node-badge-text--warn'}">${escapeHTML(model.smtpBadge)}</text>
              <text x="624" y="240" class="node-title">SMTP Mail Relay</text>
              <text x="624" y="259" class="node-sub">smtp.office365.com / gmail.com</text>
              <text x="624" y="277" class="node-sub">TCP 587 STARTTLS / 465 SSL</text>
              <rect x="624" y="286" width="222" height="20" rx="5" class="node-meta-pill"></rect>
              <text x="735" y="300" text-anchor="middle" class="node-meta-text">${isIm ? 'TLS 1.2+ + App Password' : 'Watch Port 587→25 Reset'}</text>
            </g>

            <!-- Interactive Port Pills -->
            <g class="svg-pill ${selectedNodeId === 'port-445' ? 'is-selected' : ''} ${isSmb ? 'is-pill-active' : 'is-branch-dim'}" data-node="port-445" tabindex="0" role="button" aria-pressed="${selectedNodeId === 'port-445'}">
              <rect x="525" y="64" width="78" height="24" rx="12" class="port-pill-bg"></rect>
              <text x="564" y="80" text-anchor="middle" class="port-pill-text">TCP 445</text>
            </g>

            <g class="svg-pill ${selectedNodeId === 'port-587' ? 'is-selected' : ''} ${!isSmb ? 'is-pill-active' : 'is-branch-dim'}" data-node="port-587" tabindex="0" role="button" aria-pressed="${selectedNodeId === 'port-587'}">
              <rect x="514" y="254" width="92" height="24" rx="12" class="port-pill-bg"></rect>
              <text x="560" y="270" text-anchor="middle" class="port-pill-text">587 / DNS 53</text>
            </g>
          </svg>
        </div>

        <div class="scan-hop-inspector" aria-live="polite">
          <div class="hop-inspector-head">
            <div>
              <span class="hop-tag">${escapeHTML(nodeMeta.portPill)}</span>
              <h4>${escapeHTML(nodeMeta.title)}</h4>
              <p class="hop-role">${escapeHTML(details.role)}</p>
            </div>
            <div class="hop-quick-pills">
              <button type="button" class="hop-pill-btn ${selectedNodeId === 'mfp' ? 'is-active' : ''}" data-node="mfp">Ricoh MFP</button>
              <button type="button" class="hop-pill-btn ${selectedNodeId === 'router' ? 'is-active' : ''}" data-node="router">Router / DNS</button>
              <button type="button" class="hop-pill-btn ${selectedNodeId === 'port-445' ? 'is-active' : ''}" data-node="port-445">TCP 445</button>
              <button type="button" class="hop-pill-btn ${selectedNodeId === 'smb-pc' ? 'is-active' : ''}" data-node="smb-pc">Windows PC</button>
              <button type="button" class="hop-pill-btn ${selectedNodeId === 'port-587' ? 'is-active' : ''}" data-node="port-587">SMTP / DNS 53</button>
              <button type="button" class="hop-pill-btn ${selectedNodeId === 'smtp-relay' ? 'is-active' : ''}" data-node="smtp-relay">Mail Relay</button>
            </div>
          </div>
          <div class="hop-grid">
            <div class="hop-cell">
              <strong>Firewall &amp; Protocol Rules</strong>
              <p>${escapeHTML(details.rules)}</p>
            </div>
            <div class="hop-cell">
              <strong>Authentication &amp; Credentials</strong>
              <p>${escapeHTML(details.auth)}</p>
            </div>
            <div class="hop-cell">
              <strong>Common Failure Symptoms</strong>
              <p>${escapeHTML(details.symptoms)}</p>
            </div>
          </div>
        </div>
      </div>
    `;

    const triggers = container.querySelectorAll('[data-node]');
    triggers.forEach(function (el) {
      el.addEventListener('click', function () {
        if (typeof options.onSelectNode === 'function') {
          options.onSelectNode(el.getAttribute('data-node'));
        }
      });
      el.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          if (typeof options.onSelectNode === 'function') {
            options.onSelectNode(el.getAttribute('data-node'));
          }
        }
      });
    });
  }

  global.ScanNetworkDiagram = {
    render: renderScanNetworkDiagram
  };
})(window);
