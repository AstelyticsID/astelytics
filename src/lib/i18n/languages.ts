export const LANGUAGES = [
  { code: "en", name: "English", dir: "ltr" },
  { code: "ar", name: "العربية", dir: "rtl" },
  { code: "es", name: "Español", dir: "ltr" },
  { code: "fr", name: "Français", dir: "ltr" },
  { code: "de", name: "Deutsch", dir: "ltr" },
  { code: "pt", name: "Português", dir: "ltr" },
  { code: "ru", name: "Русский", dir: "ltr" },
  { code: "zh", name: "中文", dir: "ltr" },
  { code: "ja", name: "日本語", dir: "ltr" },
  { code: "ko", name: "한국어", dir: "ltr" },
  { code: "tr", name: "Türkçe", dir: "ltr" },
  { code: "hi", name: "हिन्दी", dir: "ltr" },
  { code: "it", name: "Italiano", dir: "ltr" },
  { code: "id", name: "Bahasa Indonesia", dir: "ltr" },
  { code: "ka", name: "ქართული", dir: "ltr" },
  { code: "ms", name: "Bahasa Melayu", dir: "ltr" },
] as const;

export type Language = (typeof LANGUAGES)[number]["code"];
export const DEFAULT_LANGUAGE: Language = "en";
export const LANGUAGE_STORAGE_KEY = "astelytics_lang";

export function isLanguage(value: string | null): value is Language {
  return LANGUAGES.some(language => language.code === value);
}

export function languageDirection(language: Language): "ltr" | "rtl" {
  return LANGUAGES.find(item => item.code === language)?.dir ?? "ltr";
}
  "technology.pillar.vms.title": "Масштабируемая VMS и высокая доступность",
  "technology.pillar.vms.text": "Управление неограниченным числом камер и серверов из единого интерфейса с автоматическим переключением при сбоях (failover), докачкой архива с SD-карт и работой в изолированных закрытых сетях.",
  "technology.pillar.vms.tag1": "On-Premise и гибрид",
  "technology.pillar.vms.tag2": "Auto Failover",
  "technology.pillar.vms.tag3": "Изолированные сети (Air-Gapped)",
  "technology.pillar.streams.title": "Универсальная поддержка камер и потоков",
  "technology.pillar.streams.text": "Подключение практически любых IP-камер и NVR с декодированием на нескольких GPU и ультранизкой задержкой видео в веб-браузере, на десктопе и мобильных устройствах.",
  "technology.pillar.streams.tag1": "ONVIF и RTSP",
  "technology.pillar.streams.tag2": "H.264 / H.265 / AV1",
  "technology.pillar.streams.tag3": "WebRTC",
  "technology.pillar.ai.title": "Локальный ИИ и визуальный поиск",
  "technology.pillar.ai.text": "Встроенный локальный ИИ-ассистент позволяет задавать правила детекции и искать события в архиве на обычном языке — полностью офлайн, с возможностью подключения собственных нейросетей.",
  "technology.pillar.ai.tag1": "Локальный ИИ-ассистент",
  "technology.pillar.ai.tag2": "Собственные модели",
  "technology.pillar.ai.tag3": "Поиск в архиве",
  "technology.pillar.biometrics.title": "Биометрия и кроссплатформенные SDK",
  "technology.pillar.biometrics.text": "Масштабируемое распознавание лиц 1:1 и 1:N, пассивная и активная проверка живости (Liveness), серверный Linux SDK с офлайн-лицензированием и нативные SDK для iOS и Android.",
  "technology.pillar.biometrics.tag1": "Распознавание 1:1 и 1:N",
  "technology.pillar.biometrics.tag2": "Проверка Liveness",
  "technology.pillar.biometrics.tag3": "Linux и Mobile SDK",
  "technology.pillar.automation.title": "No-Code автоматизация и интеграции",
  "technology.pillar.automation.text": "Визуальный конструктор сценариев для мгновенных оповещений, ИИ-верификации тревог и интеграции со СКУД, кассовыми терминалами (POS), домофонией и внешними API.",
  "technology.pillar.automation.tag1": "Визуальные сценарии",
  "technology.pillar.automation.tag2": "REST и вебхуки",
  "technology.pillar.automation.tag3": "СКУД и POS-системы",
  "technology.pillar.security.title": "Корпоративная безопасность и стандарты",
  "technology.pillar.security.text": "Многопользовательский ролевой доступ (RBAC), вход через корпоративный каталог (LDAP) и 2FA, экспорт видео с водяными знаками для защиты от подделки, аудит действий и соответствие GDPR и EU CRA.",
  "technology.pillar.security.tag1": "RBAC и 2FA",
  "technology.pillar.security.tag2": "Защищенный экспорт",
  "technology.pillar.security.tag3": "GDPR и EU CRA",
  "technology.flow1.title": "Камеры и устройства",
  "technology.flow1.text": "Приём видеопотоков с IP-камер и мобильных устройств.",
  "technology.flow2.title": "Ядро VMS и ИИ",
  "technology.flow2.text": "Обработка видеопотоков локальным ИИ и централизованное управление.",
  "technology.flow3.title": "Хранение и отказоустойчивость",
  "technology.flow3.text": "Запись видео с автоматическим переключением при сбоях и защитой от потерь.",
  "technology.flow4.title": "События, API и СКУД",
  "technology.flow4.text": "Передача тревог во внешние системы, API и контроллеры доступа.",
