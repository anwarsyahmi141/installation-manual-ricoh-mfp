(function (global) {
  'use strict';

  const MODEL_SERIES = {
    'im-c2000-2500': {
      id: 'im-c2000-2500',
      label: 'Ricoh IM C2000 / IM C2500',
      shortLabel: 'IM C2000 / 2500',
      panelGeneration: 'Gen 2.5 / Gen 3 Smart Operation Panel',
      panelPath: 'Settings → System Settings → Network/Interface / Settings for Administrator',
      smbBadge: 'SMBv2 / SMBv3',
      smbStatus: 'Native out-of-the-box support',
      smtpBadge: 'TLS 1.2+ (STARTTLS / SSL)',
      smtpStatus: 'Modern cipher & cert validation',
      summary:
        'Modern Android-based Smart Operation Panel with native SMBv2/SMBv3 and TLS 1.2+ support for Windows 10/11 and cloud mail relays.'
    },
    'mp-c3503-3504': {
      id: 'mp-c3503-3504',
      label: 'Ricoh MP C3503 / MP C3504',
      shortLabel: 'MP C3503 / 3504',
      panelGeneration: 'Gen 1 / Gen 2 Operation Panel',
      panelPath: 'User Tools → System Settings → Interface Settings / Administrator Tools → Address Book Management',
      smbBadge: 'SMBv1 / Firmware SMBv2',
      smbStatus: 'Firmware or SP check often required',
      smtpBadge: 'STARTTLS · Verify Cert: Off',
      smtpStatus: 'Watch port-reset quirk & legacy TLS',
      summary:
        'Older generation controller; requires careful attention to SMBv2 firmware/SP enablement, TLS certificate verification, and the SSL port-reset quirk.'
    }
  };

  const METHODS = {
    smb: {
      id: 'smb',
      label: 'Scan to Folder (SMB)',
      shortLabel: 'SMB · TCP 445',
      summary: 'Delivers scanned PDFs directly to a shared Windows folder over the local network.'
    },
    smtp: {
      id: 'smtp',
      label: 'Scan to Email (SMTP)',
      shortLabel: 'SMTP · TCP 587 / 465',
      summary: 'Sends scanned documents as email attachments through Microsoft 365, Gmail, or an internal relay.'
    }
  };

  const CALLOUTS = {
    'im-c2000-2500': {
      smb: [
        {
          tone: 'info',
          title: 'Native SMBv2 / SMBv3 — Keep SMB 1.0 Disabled',
          body: 'IM C2000 and IM C2500 support SMBv2/SMBv3 natively. Do not enable legacy SMB 1.0/CIFS on Windows 10/11. Always use a local Windows user account with a non-blank password.'
        },
        {
          tone: 'warn',
          title: 'Blank Windows Passwords Always Fail SMB Auth',
          body: 'Windows blocks network logons for accounts with empty passwords by default. Create a dedicated local "Scanner" account with a strong, non-expiring password.'
        }
      ],
      smtp: [
        {
          tone: 'info',
          title: 'Modern TLS 1.2+ & App Passwords',
          body: 'IM C2000 / IM C2500 support TLS 1.2+ on TCP 587 (STARTTLS) and TCP 465 (SSL). For Microsoft 365 or Gmail with MFA enabled, use an App Password or authenticated SMTP relay.'
        },
        {
          tone: 'warn',
          title: 'DNS Server Is Mandatory on the MFP',
          body: 'If the MFP lacks a valid Primary DNS Server (e.g., router IP or 8.8.8.8), it cannot resolve smtp.office365.com or smtp.gmail.com and fails immediately.'
        }
      ]
    },
    'mp-c3503-3504': {
      smb: [
        {
          tone: 'danger',
          title: 'Security Warning: SMBv1 vs. Firmware SMBv2 on MP C3503 / C3504',
          body: 'Unpatched MP C3503 (and early MP C3504) firmware defaults to SMBv1 only. Update system/network firmware first, or verify SMBv2/v3 via SP/Telnet (smb client protocol) before resorting to legacy SMBv1 compatibility on an isolated VLAN. Never expose SMBv1 to untrusted networks.'
        },
        {
          tone: 'warn',
          title: 'Blank Windows Passwords Always Fail SMB Auth',
          body: 'Windows rejects SMB logons from accounts without a password. Create a dedicated local "Scanner" account with a non-blank password and grant Full Control on the share.'
        }
      ],
      smtp: [
        {
          tone: 'danger',
          title: 'Ricoh UI Quirk: Toggling SSL/Encryption Resets Port 587 to 25',
          body: 'In Web Image Monitor on MP C3503 / MP C3504, changing "Use Secure Connection (SSL)" or Encryption automatically resets the SMTP Port Number back to 25. Always select Encryption/SSL FIRST, then re-enter Port 587 (or 465) right before clicking OK.'
        },
        {
          tone: 'warn',
          title: 'Older Firmware TLS & Certificate Validation Caveat',
          body: 'If cloud mail relays reject the connection due to outdated root CAs on older MP C3503/C3504 firmware, open Web Image Monitor → Configuration → Device Settings → Email and set "Verify Server Certificate" to Off (or update firmware to support TLS 1.2).'
        }
      ]
    }
  };

  const GUIDES = {
    'im-c2000-2500': {
      smb: [
        {
          step: '01',
          title: 'Create a dedicated Windows local "Scanner" account',
          tag: 'WINDOWS PC',
          description:
            'Open Computer Management (lusrmgr.msc) or Settings → Accounts → Other users → Add account ("I don\'t have this person\'s sign-in information" → "Add a user without a Microsoft account"). Create user "Scanner" with a non-blank password and set "Password never expires".',
          details: [
            'Avoid Microsoft/PIN-only accounts; local accounts authenticate reliably over SMB.',
            'Blank passwords are rejected by Windows Local Security Policy.'
          ]
        },
        {
          step: '02',
          title: 'Share C:\\Scans with Full Control & check Firewall',
          tag: 'WINDOWS PC',
          description:
            'Create C:\\Scans. Right-click → Properties → Sharing → Advanced Sharing → check "Share this folder". Click Permissions, add "Scanner" with Full Control (and do the same under the Security tab).',
          details: [
            'Verify Windows Defender Firewall allows "File and Printer Sharing (SMB-In)" on Private/Domain profiles (TCP 445).',
            'Confirm your PC\'s network profile is set to Private or Domain, not Public.'
          ]
        },
        {
          step: '03',
          title: 'Verify MFP Network & SMBv2/SMBv3 settings',
          tag: 'IM C2000 / 2500',
          description:
            'On the Smart Operation Panel, open Settings → System Settings → Network/Interface (or Settings for Administrator) to confirm the MFP IPv4 address, Subnet Mask, and Gateway match the PC\'s subnet.',
          details: [
            'IM C2000 / IM C2500 support SMBv2 and SMBv3 natively—keep SMB 1.0 disabled on Windows 10/11.'
          ]
        },
        {
          step: '04',
          title: 'Add the user in Web Image Monitor Address Book',
          tag: 'WEB IMAGE MONITOR',
          description:
            'Open http://<MFP-IP> in a browser and log in as admin (default password is usually blank on older installs or set during commissioning). Go to Device Management → Address Book → Add User.',
          details: [
            'Enter the display Name (e.g., "Front Desk PC") and Key Display.'
          ]
        },
        {
          step: '05',
          title: 'Configure Auth Info & Folder UNC path',
          tag: 'WEB IMAGE MONITOR',
          description:
            'In the Folder tab, select Protocol: SMB. Enter Path as \\\\PC-NAME\\Scans (or \\\\192.168.1.50\\Scans if NetBIOS/DNS name resolution is unreliable). Under Folder Authentication, choose "Specify other Auth info", enter Login User Name "Scanner" (or PC-NAME\\Scanner) and the password, then click Connection Test.',
          details: [
            'Connection Test should return "Connection with the server succeeded."'
          ]
        }
      ],
      smtp: [
        {
          step: '01',
          title: 'Confirm MFP IPv4, Gateway, and DNS Server',
          tag: 'IM C2000 / 2500',
          description:
            'On the Smart Operation Panel, navigate to Settings → System Settings → Network/Interface. Verify the Default Gateway and Primary DNS Server (e.g., local router IP, internal AD DNS, or 8.8.8.8 / 1.1.1.1).',
          details: [
            'Without a working DNS server (UDP 53), the MFP cannot resolve smtp.office365.com or smtp.gmail.com.'
          ]
        },
        {
          step: '02',
          title: 'Configure SMTP Server in Web Image Monitor',
          tag: 'WEB IMAGE MONITOR',
          description:
            'Log in to http://<MFP-IP> as admin → Device Management → Configuration → Device Settings → Email. Enter Administrator Email Address, SMTP Server Name (e.g., smtp.office365.com or smtp.gmail.com), and Port Number (587 for STARTTLS or 465 for SSL).',
          details: [
            'Set Use Secure Connection (SSL) / Encryption to On (STARTTLS for 587, SSL/TLS for 465).'
          ]
        },
        {
          step: '03',
          title: 'Enable SMTP Authentication',
          tag: 'WEB IMAGE MONITOR',
          description:
            'Enable SMTP Authentication under the Email settings. Enter the full sender email address as the SMTP Auth User Name and provide the account password (or App Password if MFA is enabled on Gmail / Microsoft 365).',
          details: [
            'Ensure the Administrator Email Address matches the authenticated mailbox to avoid relay rejection.'
          ]
        },
        {
          step: '04',
          title: 'Add recipient in Address Book → Email tab',
          tag: 'WEB IMAGE MONITOR',
          description:
            'Go to Device Management → Address Book → Add User. Enter the user\'s Name, open the Email tab, enter the destination Email Address, and save.',
          details: [
            'Test a scan from the Smart Operation Panel → Scanner → select the recipient → Start.'
          ]
        }
      ]
    },
    'mp-c3503-3504': {
      smb: [
        {
          step: '01',
          title: 'Create local "Scanner" user with non-blank password',
          tag: 'WINDOWS PC',
          description:
            'Create a local Windows account named "Scanner" with a non-blank password and "Password never expires" enabled. Windows blocks SMB authentication for blank passwords.',
          details: [
            'On Windows Home editions, use Settings → Accounts → Other users → Add account without a Microsoft account.'
          ]
        },
        {
          step: '02',
          title: 'Share C:\\Scans & allow TCP 445 in Windows Firewall',
          tag: 'WINDOWS PC',
          description:
            'Create C:\\Scans → Properties → Sharing → Advanced Sharing → Share this folder → Permissions: add "Scanner" with Full Control. Repeat under the Security tab. Ensure Windows Firewall allows "File and Printer Sharing (SMB-In)" on Private/Domain networks.',
          details: [
            'Use a static IP or DHCP reservation for the PC so \\\\IP-ADDRESS\\Scans stays consistent.'
          ]
        },
        {
          step: '03',
          title: 'Check MP C3503 / C3504 SMBv2 firmware & SP setting',
          tag: 'MP C3503 / 3504',
          description:
            'On the Operation Panel, check User Tools → System Settings → Interface Settings for IPv4 settings. Older MP C3503 (and unpatched MP C3504) firmware defaults to SMBv1 only; update firmware or verify SMBv2/v3 is enabled via SP / Telnet ("smb client protocol").',
          details: [
            'If firmware cannot be updated in an isolated legacy environment, only enable SMB 1.0/CIFS Client on Windows as a last resort on a segmented VLAN.'
          ]
        },
        {
          step: '04',
          title: 'Open Web Image Monitor → Address Book Management',
          tag: 'WEB IMAGE MONITOR',
          description:
            'Browse to http://<MFP-IP>, log in as admin, and open Device Management → Address Book → Add User (or User Tools → System Settings → Administrator Tools → Address Book Management on the panel).',
          details: [
            'Enter the display Name and select Save/Next.'
          ]
        },
        {
          step: '05',
          title: 'Set Folder UNC Path & "Specify other Auth info"',
          tag: 'WEB IMAGE MONITOR',
          description:
            'Open the Folder tab → Protocol: SMB. Enter Path as \\\\192.168.1.50\\Scans (IP-based UNC avoids NetBIOS issues on older Gen 1/2 panels). Select "Specify other Auth info", enter "Scanner" and its password, then run Connection Test.',
          details: [
            'If Connection Test fails immediately, check TCP 445 firewall rules and SMBv1/v2 compatibility.'
          ]
        }
      ],
      smtp: [
        {
          step: '01',
          title: 'Verify Gateway & DNS on Operation Panel',
          tag: 'MP C3503 / 3504',
          description:
            'On the MFP panel, open User Tools → System Settings → Interface Settings. Confirm IPv4 Address, Subnet Mask, Default Gateway, and Primary DNS Server are populated.',
          details: [
            'Missing DNS is the #1 cause of immediate SMTP failures when using hostnames like smtp.office365.com.'
          ]
        },
        {
          step: '02',
          title: 'Configure Email & avoid the Port-Reset Quirk',
          tag: 'WEB IMAGE MONITOR',
          description:
            'Log in to http://<MFP-IP> as admin → Configuration → Device Settings → Email. Select Encryption / Use Secure Connection (SSL) FIRST, then type Port 587 (STARTTLS) or 465 (SSL) AFTERWARDS—toggling SSL resets the port back to 25.',
          details: [
            'Double-check that Port 587 remains in the box right before clicking OK.'
          ]
        },
        {
          step: '03',
          title: 'Set "Verify Server Certificate" & SMTP Auth',
          tag: 'WEB IMAGE MONITOR',
          description:
            'In Configuration → Device Settings → Email, enable SMTP Authentication with the sender email and App Password. On older MP C3503/C3504 firmware with outdated root certificates, set "Verify Server Certificate" to Off if TLS handshake fails.',
          details: [
            'Keep TLS 1.2 firmware up to date whenever possible for Microsoft 365 / Exchange Online.'
          ]
        },
        {
          step: '04',
          title: 'Register destination in Address Book → Email tab',
          tag: 'WEB IMAGE MONITOR',
          description:
            'Open Device Management → Address Book → Add User, enter the recipient Name, switch to the Email tab, enter the Email Address, and save. Perform a test scan from the Operation Panel.',
          details: [
            'Check Job History in Web Image Monitor if a transmission fails to inspect the exact Ricoh status code.'
          ]
        }
      ]
    }
  };

  const NETWORK_NODES = {
    mfp: {
      id: 'mfp',
      title: 'Ricoh MFP (Client)',
      portPill: 'MFP NIC · IPv4',
      getDetails: function (model, method) {
        const isIm = model.id === 'im-c2000-2500';
        return {
          role: model.label + ' (' + model.panelGeneration + ')',
          rules:
            method.id === 'smb'
              ? isIm
                ? 'Initiates outbound SMBv2/SMBv3 session to TCP 445 using Address Book "Specify other Auth info" credentials.'
                : 'Initiates outbound SMB session to TCP 445. Older MP C3503/C3504 firmware may default to SMBv1 unless updated or enabled via SP/Telnet.'
              : isIm
                ? 'Resolves mail host via DNS (UDP 53), then opens TLS 1.2+ SMTP session on TCP 587/465.'
                : 'Resolves mail host via DNS (UDP 53), then opens SMTP on TCP 587/465. Watch the SSL-toggle port reset to 25 and Verify Server Certificate setting.',
          auth: 'Web Image Monitor (http://<MFP-IP>) → admin → Device Management → Address Book.',
          symptoms:
            method.id === 'smb'
              ? '"Connection with PC has failed" if gateway/subnet is wrong or credentials are missing.'
              : '"Transmission failed" immediately if Primary DNS is blank on the MFP.'
        };
      }
    },
    router: {
      id: 'router',
      title: 'Local Router / Firewall & DNS',
      portPill: 'LAN TCP 445 · DNS UDP 53 · WAN TCP 587/465',
      getDetails: function (model, method) {
        return {
          role: 'Gateway, LAN Switch / Firewall & DNS Resolver',
          rules:
            method.id === 'smb'
              ? 'Allows intra-LAN / VLAN traffic on TCP 445 (SMB) between MFP IP and Target PC IP. No internet/WAN routing required.'
              : 'Allows outbound DNS (UDP 53) to resolve mail relay hostname and outbound TCP 587 (STARTTLS) or TCP 465 (SSL) to WAN.',
          auth: 'No MFP credentials stored here; router/firewall ACLs or VLAN rules must permit the ports.',
          symptoms:
            method.id === 'smb'
              ? 'Timeouts across different office VLANs if TCP 445 is blocked by inter-VLAN ACLs.'
              : 'SMTP hostname lookup fails if UDP 53 is blocked, or connection times out if ISP/firewall blocks outbound TCP 587/465.'
        };
      }
    },
    'smb-pc': {
      id: 'smb-pc',
      title: 'Windows PC / File Server',
      portPill: 'TCP 445 · SMB',
      getDetails: function (model) {
        const isIm = model.id === 'im-c2000-2500';
        return {
          role: 'Target SMB Share (\\\\PC-NAME\\Scans or \\\\192.168.1.50\\Scans)',
          rules:
            'Windows Defender Firewall must allow inbound TCP 445 ("File and Printer Sharing (SMB-In)") on Private/Domain profile. ' +
            (isIm ? 'Uses SMBv2 / SMBv3.' : 'Ensure firmware supports SMBv2 or check legacy SMB compatibility.'),
          auth: 'Local "Scanner" account with a non-blank password + Full Control on both Sharing Permissions and NTFS Security tab.',
          symptoms:
            '"Connection with PC has failed" or "Access denied" if Windows profile is Public, TCP 445 is blocked, or Scanner password is blank.'
        };
      }
    },
    'smtp-relay': {
      id: 'smtp-relay',
      title: 'SMTP Mail Relay / Cloud Mail',
      portPill: 'TCP 587 STARTTLS / TCP 465 SSL',
      getDetails: function (model) {
        const isIm = model.id === 'im-c2000-2500';
        return {
          role: 'smtp.office365.com / smtp.gmail.com / Internal Relay',
          rules:
            'Accepts authenticated SMTP on TCP 587 (STARTTLS) or TCP 465 (SSL). ' +
            (isIm
              ? 'IM C2000/2500 negotiates TLS 1.2+ cleanly.'
              : 'MP C3503/3504 may require "Verify Server Certificate: Off" on older firmware.'),
          auth: 'SMTP Auth enabled with full mailbox username + password (or App Password when MFA is active).',
          symptoms:
            'Authentication failure (535) with MFA accounts lacking an App Password, or TLS handshake failure if port reset to 25.'
        };
      }
    },
    'port-445': {
      id: 'port-445',
      title: 'Port Rule: TCP 445 & Windows Firewall',
      portPill: 'TCP 445 · Windows Firewall',
      getDetails: function (model) {
        return {
          role: 'SMB File Sharing Transport (' + model.smbBadge + ')',
          rules: 'Inbound TCP 445 must be open on the destination Windows PC for Private/Domain networks. NetBIOS (137-139) is optional when using IP UNC paths.',
          auth: 'NTLM / Kerberos authentication using the local "Scanner" user.',
          symptoms: 'Connection Test hangs for ~10-20 seconds then fails when Windows Firewall drops inbound TCP 445 packets.'
        };
      }
    },
    'port-587': {
      id: 'port-587',
      title: 'Port Rule: DNS UDP 53 & SMTP TCP 587/465',
      portPill: 'DNS 53 · SMTP 587 / 465',
      getDetails: function (model) {
        const isIm = model.id === 'im-c2000-2500';
        return {
          role: 'Name Resolution + Encrypted Mail Submission',
          rules:
            'UDP 53 resolves smtp.office365.com / smtp.gmail.com to an IPv4 address. TCP 587 (STARTTLS) or TCP 465 (SSL) encrypts the mail session. ' +
            (isIm ? '' : 'Reminder: re-enter 587 after toggling SSL on MP C3503/3504.'),
          auth: 'SMTP AUTH LOGIN with sender address and App Password.',
          symptoms: 'Immediate failure if DNS is missing; TLS/auth error if port silently reverted to 25.'
        };
      }
    }
  };

  const QUICK_SNIPPETS = [
    {
      label: 'UNC Path (IP-based, recommended)',
      value: '\\\\192.168.1.50\\Scans'
    },
    {
      label: 'UNC Path (Hostname)',
      value: '\\\\PC-NAME\\Scans'
    },
    {
      label: 'Microsoft 365 SMTP',
      value: 'smtp.office365.com | Port 587 | STARTTLS'
    },
    {
      label: 'Gmail SMTP (App Password)',
      value: 'smtp.gmail.com | Port 587 (STARTTLS) or 465 (SSL)'
    }
  ];

  const TROUBLESHOOTING = [
    {
      symptom: 'Connection with PC has failed (Scan to Folder)',
      cause: 'Windows Firewall blocking inbound TCP 445, Public network profile, blank Windows password, or SMBv1/SMBv2 mismatch.',
      fix: 'Set Windows network to Private, allow "File and Printer Sharing (SMB-In)", verify non-blank "Scanner" password, and use \\\\IP-ADDRESS\\Scans. On MP C3503/C3504, verify SMBv2 firmware/SP setting.'
    },
    {
      symptom: 'SMTP Transmission failed immediately (No DNS lookup)',
      cause: 'Primary DNS Server is blank or unreachable on the MFP, or firewall blocks UDP 53.',
      fix: 'Set Primary DNS Server on the MFP (e.g., router IP or 8.8.8.8) under Network/Interface Settings and verify Gateway.'
    },
    {
      symptom: 'Transmission failed after enabling SSL on MP C3503 / C3504',
      cause: 'Ricoh Web Image Monitor UI quirk resets SMTP Port 587 back to Port 25 when SSL/Encryption is toggled.',
      fix: 'Open Configuration → Device Settings → Email, enable Encryption/SSL FIRST, then manually re-type Port 587 (or 465) before saving.'
    },
    {
      symptom: 'SMTP 535 Authentication / TLS Handshake Error',
      cause: 'MFA-enabled Microsoft 365/Gmail account using regular password, or older MP C3503/C3504 firmware failing certificate validation.',
      fix: 'Generate an App Password for the sender account. On older MP C3503/C3504 firmware, set "Verify Server Certificate" to Off (or update firmware).'
    }
  ];

  global.ScanSetupGuides = {
    MODEL_SERIES: MODEL_SERIES,
    METHODS: METHODS,
    CALLOUTS: CALLOUTS,
    GUIDES: GUIDES,
    NETWORK_NODES: NETWORK_NODES,
    QUICK_SNIPPETS: QUICK_SNIPPETS,
    TROUBLESHOOTING: TROUBLESHOOTING
  };
})(window);
