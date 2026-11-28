import type { MessageKey } from "@/lib/i18n/locales/en";

export const TECHNOLOGY_PILLARS = [
  {
    key: "vms",
    title: "technology.pillar.vms.title",
    text: "technology.pillar.vms.text",
    tags: ["technology.pillar.vms.tag1", "technology.pillar.vms.tag2", "technology.pillar.vms.tag3"],
  },
  {
    key: "streams",
    title: "technology.pillar.streams.title",
    text: "technology.pillar.streams.text",
    tags: ["technology.pillar.streams.tag1", "technology.pillar.streams.tag2", "technology.pillar.streams.tag3"],
  },
  {
    key: "ai",
    title: "technology.pillar.ai.title",
    text: "technology.pillar.ai.text",
    tags: ["technology.pillar.ai.tag1", "technology.pillar.ai.tag2", "technology.pillar.ai.tag3"],
  },
  {
    key: "biometrics",
    title: "technology.pillar.biometrics.title",
    text: "technology.pillar.biometrics.text",
    tags: ["technology.pillar.biometrics.tag1", "technology.pillar.biometrics.tag2", "technology.pillar.biometrics.tag3"],
  },
  {
    key: "automation",
    title: "technology.pillar.automation.title",
    text: "technology.pillar.automation.text",
    tags: ["technology.pillar.automation.tag1", "technology.pillar.automation.tag2", "technology.pillar.automation.tag3"],
  },
  {
    key: "security",
    title: "technology.pillar.security.title",
    text: "technology.pillar.security.text",
    tags: ["technology.pillar.security.tag1", "technology.pillar.security.tag2", "technology.pillar.security.tag3"],
  },
] as const satisfies readonly { key: string; title: MessageKey; text: MessageKey; tags: readonly MessageKey[] }[];

export const ARCHITECTURE_FLOW = [
  { title: "technology.flow1.title", text: "technology.flow1.text" },
  { title: "technology.flow2.title", text: "technology.flow2.text" },
  { title: "technology.flow3.title", text: "technology.flow3.text" },
  { title: "technology.flow4.title", text: "technology.flow4.text" }
] as const satisfies readonly { title: MessageKey; text: MessageKey }[];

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
