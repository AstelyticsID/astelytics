export const PRODUCT_PAGES = {
  "vms": {
    "label": "VMS Software",
    "title": "Enterprise VMS Software & Video Management — Astelytics",
    "description": "Explore enterprise video management with ONVIF and RTSP, multi-camera monitoring and AI analytics. Evaluate Astelytics VMS through an interactive demonstration.",
    "heading": "Enterprise video management system (VMS)",
    "intro": "Bring camera monitoring and video analytics into one operator experience. Explore how Astelytics presents multiple video sources, incident context and security workflows, then discuss the requirements of your own deployment.",
    "tags": [
      "Video management",
      "ONVIF · RTSP",
      "Control room"
    ],
    "sections": [
      [
        "What is enterprise VMS software?",
        "A video management system helps security teams view camera streams, review recordings and investigate incidents. Enterprise evaluation goes beyond the number of visible cameras: operators need usable layouts, clear access permissions and a practical way to move from an alert to the relevant video. Astelytics brings video management into a broader visual intelligence platform, alongside biometric, traffic and retail demonstrations. This page is a starting point for assessing that operator experience, not a substitute for a deployment-specific technical specification."
      ],
      [
        "Multi-camera monitoring and incident context",
        "The website demonstrates a four-source video wall with camera focus and event filtering. Operators can explore different views without losing the surrounding scene context. The supplied footage and annotated events illustrate a control-room workflow; they are not connected customer cameras or live incident detections. Use the demonstration to assess presentation, navigation and investigation flow. For a production project, define the number of simultaneous views, recording requirements, operator workstations and the actions each role needs to perform."
      ],
      [
        "ONVIF, RTSP and your existing cameras",
        "Camera compatibility matters when replacing or extending an existing video system. The Astelytics technical overview includes ONVIF and RTSP, with WebRTC as part of its video technology presentation. Support should be assessed against your exact camera models, firmware, codecs and network conditions rather than assumed from a protocol name. Bring a representative camera inventory to the evaluation. Recording retention, stream resolution, bandwidth and integration with existing storage should be discussed together before choosing the final architecture."
      ],
      [
        "Connect video management with AI analytics",
        "A camera view becomes more useful when an operator can understand why it deserves attention. The platform showcase includes traffic, retail and public-safety scenarios, plus Visual LLM search and a digital twin demonstration. These examples show how video, event context and an operational view can sit together. Demonstration overlays and automation outcomes are simulations. They do not establish that every analytic module or third-party control system is already connected in a customer installation."
      ],
      [
        "Plan security, storage and deployment",
        "Start your evaluation with the practical constraints: where footage may be stored, who may review it, how long it is retained and what happens during a network interruption. The site describes role-based access control and authentication in its technical standards overview. Availability, recovery objectives and camera capacity must be validated for the proposed deployment. Ask for an architecture review based on your environment rather than relying on universal camera-count, latency or compliance claims."
      ],
      [
        "How to evaluate Astelytics VMS",
        "First, explore the interactive platform showcase to understand the operator interface. Next, prepare a camera list, recording policy, site topology and priority incident types. A focused evaluation can then compare the required workflows with the proposed system configuration. The request form is the place to describe these needs and arrange a product discussion. For complementary capabilities, review our AI video analytics overview; biometric matching and liveness have their own pages so that each evaluation stays focused."
      ]
    ],
    "faqs": [
      [
        "Is the website wall connected to live cameras?",
        "No. It uses demonstration footage and annotated events to illustrate monitoring and investigation workflows."
      ],
      [
        "Can I assume compatibility with every ONVIF camera?",
        "No. Confirm the required profiles, firmware, codecs and recording behavior for the specific camera models during evaluation."
      ]
    ],
    "biometric": false
  },
  "facial-recognition-sdk": {
    "label": "Facial Recognition SDK",
    "title": "Facial Recognition SDK & 1:1 / 1:N Matching — Astelytics",
    "description": "Evaluate facial recognition for 1:1 verification and 1:N identification. Explore the Astelytics web demo, Android app and Telegram bot, and discuss SDK integration.",
    "heading": "Facial recognition SDK and biometric matching",
    "intro": "Evaluate face verification and identification before planning your integration. Try the Astelytics web demonstration, explore the Android experience or open the Telegram bot on a compatible device.",
    "tags": [
      "1:1 verification",
      "1:N identification",
      "SDK evaluation"
    ],
    "sections": [
      [
        "Choose verification or identification",
        "Face verification compares two faces to assess whether they belong to the same person. It is commonly called 1:1 matching. Identification compares a query face against a gallery of enrolled identities and returns candidate matches; this is 1:N search. The distinction affects enrollment, threshold selection and the way results should be reviewed. Astelytics provides separate demonstration workflows for these tasks so that you can evaluate the appropriate interaction instead of treating every biometric use case as the same operation."
      ],
      [
        "Explore the web demonstration",
        "The browser playground includes face detection, verification, search and recognition workflows. It also includes dedicated liveness checks. Connected face workflows use a server-side provider connection; illustrative analytics and showcase scenes are separate demonstrations. A similarity score is not a guarantee of identity, and provider errors must not be read as a successful result. Evaluate both matches and non-matches, and use the displayed thresholds to understand how your acceptance policy changes the outcome."
      ],
      [
        "Evaluate gallery enrollment and search",
        "A 1:N application needs more than a matching endpoint. Plan how reference images are collected, how an identity is enrolled, how records are updated and how authorized deletion works. The web search demonstration lets you explore gallery queries and threshold-based results. Its supplied scene gallery is a test resource, not your customer identity database. For a real integration, define gallery ownership, duplicate handling, image quality requirements and the review process for candidates before selecting an operating threshold."
      ],
      [
        "SDK integration and deployment questions",
        "Prepare your target environment, preferred integration language, expected gallery size and request volume before requesting an SDK evaluation. Ask which interfaces and deployment options apply to that environment, and test the full capture-to-result path on representative hardware. This page does not promise a specific language binding, offline mode or latency on your devices. Those requirements should be confirmed in the technical evaluation, including how credentials, consent, enrollment ownership and error handling are managed."
      ],
      [
        "NIST facial recognition benchmarks: ask for the source",
        "NIST FRTE results can inform a biometric evaluation, but a ranking must be tied to a named algorithm submission, report date and specific test track. The website’s supplied benchmark figures currently await that dated source attribution. We therefore do not present this page as independent proof of a verified rank or a NIST certification. Request the algorithm-specific report and compare the relevant accuracy conditions with your own population, image quality and operational requirements."
      ],
      [
        "Try web, Android or Telegram",
        "Use the web playground for browser-based matching experiments. The Android page provides the Astelytics ID download and an overview of its biometric scenarios. The Telegram bot offers another entry point for people using iOS or desktop devices with Telegram. These channels help you explore the product experience; they are not interchangeable deployment guarantees. Before using real personal data, review the privacy notice and the processing information for the channel you choose."
      ]
    ],
    "faqs": [
      [
        "What is the difference between 1:1 and 1:N?",
        "1:1 compares a pair of faces. 1:N searches a face against a gallery and returns candidate identities."
      ],
      [
        "Does NIST certify this product?",
        "A benchmark result is not product certification. The supplied site figures still need a dated, algorithm-specific NIST report for attribution."
      ]
    ],
    "biometric": true
  },
  "liveness-detection": {
    "label": "Liveness Detection",
    "title": "Passive & Active Liveness Detection — Astelytics",
    "description": "Explore passive and active liveness detection for biometric workflows. Compare capture experiences, review anti-spoofing requirements and try Astelytics demonstrations.",
    "heading": "Passive and active liveness detection",
    "intro": "Add a dedicated liveness step to your biometric evaluation. Compare passive capture with guided active checks, and assess usability, error handling and the threats your application needs to address.",
    "tags": [
      "Passive liveness",
      "Active liveness",
      "Anti-spoofing evaluation"
    ],
    "sections": [
      [
        "Why liveness and face matching are different",
        "Face matching asks whether faces correspond to the same identity. Liveness detection asks a different question: whether the capture appears to come from a live person rather than an attack presentation. A strong identity workflow considers both, but success in one check does not establish success in the other. Astelytics presents passive and active liveness alongside face matching so that teams can evaluate capture and review steps separately instead of treating a similarity score as evidence of liveness."
      ],
      [
        "Passive liveness: a less guided capture experience",
        "Passive liveness generally evaluates a capture without requiring a prescribed sequence of user movements. It can reduce interaction complexity, but the capture requirements depend on the implementation. The website’s dedicated passive camera panel uses a cancellable five-frame sequence with camera-readiness guards. It should not be described as a guaranteed single-image result or an instant check. Provider failures preserve an error state rather than creating a fallback verdict, which is important when assessing both usability and reliable failure handling."
      ],
      [
        "Active liveness: guided user actions",
        "Active checks ask a person to follow capture instructions or respond to a challenge. The site’s portrait-based eKYC showcase illustrates head-turn and blink interactions, but that showcase is a client-side simulation, not a real verification service. Use the Android and Telegram entry points to explore the offered product experiences, and confirm the available active challenges for your intended integration. Do not infer challenge support or measured attack resistance from an animated website sequence."
      ],
      [
        "Evaluate presentation attacks and digital injection separately",
        "Printed images, screen replays, masks and manipulated video represent different threats. A presentation attack in front of a camera and a digitally injected video feed may also require different defenses. Define the attacks in scope, supported capture devices and failure behavior before evaluating anti-spoofing or deepfake detection. The site introduces these capabilities, but this page does not claim that every attack type has passed an independent test. Ask for evidence that matches the threats your application faces."
      ],
      [
        "Standards and independent evidence",
        "When a project requires ISO/IEC 30107-related assessment or an external laboratory report, request the exact document, tested product version and evaluation scope. A reference to a standard is not proof of certification, and a demonstration is not a measured presentation-attack test. Compare any supplied evidence with your intended devices and capture channels. Also assess what happens when the camera is unavailable, image quality is insufficient, a request times out or the provider cannot return a verdict."
      ],
      [
        "Build an evaluation around your users",
        "Test normal captures as well as poor lighting, camera permission denial and interrupted sessions. Review how clearly the experience explains retrying or stopping, and whether an unsuccessful check is handled without confusing it with an approved identity. Combine this with the facial recognition evaluation when matching is also required. You can start from the web playground, Android page or Telegram bot, then describe your capture environment and verification requirements in the request form."
      ]
    ],
    "faqs": [
      [
        "Is passive liveness always a single-frame check?",
        "No. Capture requirements vary. The website’s passive panel uses a five-frame sequence."
      ],
      [
        "Are the animated eKYC checks a real identity verdict?",
        "No. The portrait-based showcase is a client-side demonstration. Connected checks and provider results are separate workflows."
      ]
    ],
    "biometric": true
  },
  "video-analytics": {
    "label": "AI Video Analytics",
    "title": "AI Video Analytics & Visual LLM — Astelytics",
    "description": "Explore AI video analytics for traffic, retail and security, with Visual LLM search, PSIM workflows and digital twin demonstrations in the Astelytics platform.",
    "heading": "AI video analytics and Visual LLM",
    "intro": "Explore video intelligence through security, traffic and retail scenarios. See how scene context, search and operational views can work together, then define the analytics your project actually needs.",
    "tags": [
      "AI video analytics",
      "Visual LLM",
      "PSIM · Digital Twin"
    ],
    "sections": [
      [
        "From camera views to operational questions",
        "Video analytics helps teams interpret footage rather than simply watch it. A useful evaluation begins with a question: which event matters, who reviews it and what action follows? Traffic monitoring, retail operations and perimeter security have different definitions of success. Astelytics brings these scenarios into a shared platform showcase, allowing visitors to explore how video views, event context and dashboards can be presented together. The website demonstrates workflows; it does not measure your site or establish production detection accuracy."
      ],
      [
        "Visual LLM and natural-language video search",
        "The Visual LLM demonstration lets visitors explore example commands and keyword searches against reviewed scene annotations. A result highlights relevant boxes and timeline markers within the demonstration. This is a simulated search over an indexed scenario, not an unrestricted live model analyzing arbitrary camera streams. Use it to assess the search experience and the questions operators might ask. In a production evaluation, confirm searchable attributes, supported languages, time ranges, evidence retrieval and how ambiguous or unsupported requests are handled."
      ],
      [
        "Traffic analytics and license plate recognition",
        "The traffic showcase combines footage, illustrative vehicle records, period metrics and evidence filters. It introduces the role of license plate recognition, also called LPR or ANPR, in a broader investigation workflow. Supplied records and footage crops are demonstrations, not confirmed identities or measured traffic violations. Before evaluating a deployment, specify the countries and plate formats in scope, camera positions, lighting conditions and the review policy for uncertain results. These conditions matter more than a generic accuracy statement."
      ],
      [
        "Retail analytics and public-safety workflows",
        "Retail scenarios illustrate footfall, audience and conversion dashboards alongside scene views. Public-safety examples show annotated objects and incident context. Their metrics, event schedules and overlays are simulated or based on reviewed demonstration annotations; they should not be interpreted as live customer measurements. Use the interface to discuss which insights are useful to your team. For a real project, agree on event definitions, reporting periods, coverage gaps and how to validate dashboard totals against an appropriate reference."
      ],
      [
        "PSIM workflows and the digital twin",
        "The unified showcase links video context with a digital twin, access-control illustrations, safety zones and automation pipelines. These demonstrate the idea of a physical security information management workflow: bring information together and show the operator a next step. Website controls do not operate physical barriers, industrial sensors or fire systems. Any production connection to those systems needs its own integration design, authorization controls and safety review. Distinguish the proposed workflow from the third-party connections actually implemented."
      ],
      [
        "Evaluate analytics before scaling",
        "Choose a small number of priority events and representative camera views. Define what counts as a correct alert, how false positives are reviewed and which action is allowed. Then assess processing location, retention of extracted data and operator access alongside video management requirements. Start with the interactive platform showcase to explore presentation, then request a discussion using your scene conditions and operational goals. The VMS overview provides the complementary monitoring context; biometric matching and liveness have separate evaluation pages."
      ]
    ],
    "faqs": [
      [
        "Are the overlays live AI detections?",
        "No. Website footage overlays follow reviewed annotations, and showcase searches and automation outcomes are simulations."
      ],
      [
        "Can website automation operate my physical systems?",
        "No. Controls illustrate workflows only. Real integrations require a separate implementation and safety review."
      ]
    ],
    "biometric": false
  }
} as const;

export type ProductPageId = keyof typeof PRODUCT_PAGES;

export function productPageHead(id: ProductPageId) {
  const page = PRODUCT_PAGES[id];
  const url = `https://astelytics.com/${id}`;
  return {
    meta: [
      { title: page.title },
      { name: "description", content: page.description },
      { property: "og:title", content: page.title },
      { property: "og:description", content: page.description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { property: "og:image", content: "https://astelytics.com/og-image.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: page.title },
      { name: "twitter:description", content: page.description },
      { name: "twitter:image", content: "https://astelytics.com/og-image.jpg" },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify({
      "@context": "https://schema.org", "@type": "WebPage",
      name: page.title, description: page.description, url, inLanguage: "en",
      isPartOf: { "@id": "https://astelytics.com/#website" },
    }) }],
  };
}
