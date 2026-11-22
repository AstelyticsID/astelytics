export const TECHNOLOGY_PILLARS = [
  {
    key: "vms",
    title: "Scalable VMS & High Availability",
    text: "Manage unlimited cameras and servers from one interface with automatic failover, camera SD-card recovery after outages, and offline deployment for closed networks.",
    tags: ["On-Premise & Hybrid", "Auto Failover", "Air-Gapped Ready"],
  },
  {
    key: "streams",
    title: "Universal Camera & Stream Support",
    text: "Connects to virtually any IP camera or NVR with multi-GPU decoding and ultra-low-latency live viewing directly in web, desktop, and mobile apps.",
    tags: ["ONVIF & RTSP", "H.264 / H.265 / AV1", "WebRTC"],
  },
  {
    key: "ai",
    title: "On-Premise AI & Visual Search",
    text: "Built-in local AI assistant lets teams create custom detection rules and search video archives using plain language—completely offline, with support for custom AI models.",
    tags: ["Local AI Assistant", "Custom Models", "Forensic Search"],
  },
  {
    key: "biometrics",
    title: "Biometrics & Cross-Platform SDKs",
    text: "High-scale 1:1 & 1:N facial recognition, passive and active liveness detection, server-side Linux SDK with offline licensing, and native iOS/Android Mobile SDKs.",
    tags: ["1:1 & 1:N Recognition", "Liveness Detection", "Linux & Mobile SDK"],
  },
  {
    key: "automation",
    title: "No-Code Automation & Integrations",
    text: "Visual drag-and-drop workflow builder to trigger alerts, verify events with AI, and connect seamlessly with access control, POS/ATM, intercoms, and third-party APIs.",
    tags: ["Visual Workflows", "REST & Webhooks", "Access Control & POS"],
  },
  {
    key: "security",
    title: "Enterprise Security & Compliance",
    text: "Multi-tenant role-based access, directory login (LDAP) & 2FA, tamper-proof watermarked video exports, audit logs, and full EU GDPR & Cyber Resilience Act alignment.",
    tags: ["RBAC & 2FA", "Tamper-Proof Export", "GDPR & EU CRA"],
  },
] as const;

export const ARCHITECTURE_FLOW = [
  "Cameras & Mobile",
  "AI & VMS Core",
  "Storage & Failover",
  "Alerts, API & Access Control",
] as const;

export const CRA_PRINCIPLES = [
  {
    title: "Security by Design",
    text: "Security requirements are defined from the start of development, with threat modelling, secure defaults and minimal exposed services on every release.",
  },
  {
    title: "Access Control",
    text: "Multi-tenant role-based access control (RBAC), directory login via LDAP and multi-factor authentication restrict every action to authorised operators.",
  },
  {
    title: "Encryption in Transit",
    text: "Client, API and inter-service traffic is protected with TLS 1.2 or later; exported video carries tamper-evident watermarks.",
  },
  {
    title: "Air-Gapped Deployment",
    text: "The platform can optionally run fully on-premise in closed networks with offline licensing and no dependency on external cloud services.",
  },
  {
    title: "Vulnerability & Patch Lifecycle",
    text: "Reported vulnerabilities are tracked against CVE identifiers, assessed, fixed and distributed as security updates throughout the supported product lifetime.",
  },
  {
    title: "Audit Logging",
    text: "Operator actions, configuration changes and security events are recorded in audit logs that can be forwarded to SIEM platforms.",
  },
] as const;

export const CRA_REQUIREMENTS = [
  ["Secure by default configuration", "Hardened defaults, mandatory credential change, unused services disabled"],
  ["Protection from unauthorised access", "RBAC, LDAP directory login, MFA / 2FA"],
  ["Confidentiality & integrity of data", "TLS 1.2+ encryption, watermarked tamper-proof exports"],
  ["Minimised attack surface", "Optional air-gapped on-premise deployment"],
  ["Vulnerability handling", "CVE tracking, coordinated disclosure, security patch releases"],
  ["Logging & monitoring", "Audit logs with SIEM forwarding"],
] as const;

export const CRA_CONTACT = "support@astelytics.com";

export const TECHNICAL_STANDARDS = [
  {
    group: "Video & ONVIF",
    items: [
      "ONVIF Profile S (streaming)",
      "ONVIF Profile G (recording/storage)",
      "ONVIF Profile T (advanced streaming incl. H.265)",
      "ONVIF Profile M (analytics metadata & events)",
      "ITU-T H.264 / ISO-IEC 14496-10",
      "ITU-T H.265 / ISO-IEC 23008-2",
      "Alliance for Open Media AV1 Bitstream and Decoding Process Specification",
    ],
  },
  {
    group: "Streaming & Telemetry",
    items: [
      "IETF RFC 2326 (RTSP)",
      "IETF RFC 3550 (RTP)",
      "IETF RFC 8216 (HLS)",
      "W3C WebRTC",
      "IETF RFC 6455 (WebSocket)",
      "OASIS MQTT Version 3.1.1 or later",
    ],
  },
  { group: "Security & Identity", items: ["IETF RFC 4511 (LDAP)", "FIPS 180-4 (Secure Hash Standard, SHA-2 family)"] },
  {
    group: "EU Regulatory Alignment",
    items: ["Regulation (EU) 2016/679 (GDPR)", "Regulation (EU) 2024/2847 (Cyber Resilience Act)"],
  },
] as const;
