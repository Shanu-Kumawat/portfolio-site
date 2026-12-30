const github = "https://github.com/";
const owner = `${github}Shanu-Kumawat/`;
const sdk = `${github}dart-lang/sdk`;
const rent = `${owner}RentKhata`;
const release = "77c5db950e5ea53eb3ee22511ed031509d7e6ff5";
const navix = `${owner}navix`;
const overview = `${owner}quickshell-overview`;

// Each source key belongs to one project. Log entries and case studies reuse these destinations.
export const projects = {
  "dart-sdk": {
    title: "Dart SDK",
    role: "Open-source contributor",
    summary:
      "I contribute to the Dart SDK. I added analyzer checks for @Native on extension members, migrated nine FFI tests and reported an analyzer crash.",
    tags: "Dart / Analyzer / AST / FFI",
    sources: {
      verifier: ["Analyzer checks", `${sdk}/commit/dba9cb988cc310930d8e0c976ad4c8f4b7548adf`],
      migration: ["Test migration", `${sdk}/commit/b6920ec07cd928f704b4429b3b4134e5b29cfd0f`],
      crash: ["Issue #62716", `${sdk}/issues/62716`],
    },
  },
  overview: {
    title: "Quickshell Overview",
    role: "Creator and sole maintainer",
    summary:
      "I’m the creator and sole maintainer of this Hyprland workspace overview with 500+ GitHub stars. I review and merge community contributions, including live configuration reloads and workspace highlighting.",
    tags: "Wayland / QML / Hyprland / Quickshell",
    sources: {
      repo: ["GitHub", overview],
      reload: ["PR #56", `${overview}/pull/56`],
      highlight: ["PR #57", `${overview}/pull/57`],
    },
  },
  quench: {
    title: "Quench",
    role: "Creator",
    summary:
      "I built a Linux laptop utility for tuning fan curves, switching performance profiles and monitoring temperatures. A Rust daemon handles thermal safeguards.",
    tags: "Rust / GPUI / Linux / CLI",
    sources: { repo: ["GitHub", `${owner}quench`] },
  },
  intent: {
    title: "Intent",
    role: "Creator",
    summary:
      "I built a keyboard-first commitment tracker with Vim-style commands. The desktop app and CLI share the same business logic and local SQLite database.",
    tags: "Rust / GPUI / SQLite / CLI",
    sources: { repo: ["GitHub", `${owner}intent`] },
  },
  "rent-khata": {
    title: "Rent Khata",
    role: "Creator and publisher",
    summary:
      "I built an offline rental ledger for landlords in India and published it on Google Play under Valgravia. It handles billing, meter readings and payment receipts in English and Hindi.",
    tags: "Flutter / Riverpod / Drift / Android",
    sources: {
      repo: ["GitHub", rent],
      store: ["Play Store", "https://play.google.com/store/apps/details?id=com.valgravia.rentkhata"],
      cycles: ["Billing cycle tests", `${rent}/blob/${release}/test/e2e/t2_billing_cycle_math_test.dart`],
      payment: [
        "Payment regression test",
        `${rent}/blob/${release}/test/e2e/t16_payment_notification_failure_test.dart`,
      ],
      fix: ["Release fix", `${rent}/commit/${release}`],
    },
    home: ["repo", "store"],
  },
  parallax: {
    title: "Parallax",
    role: "Private experiment",
    summary:
      "I’m exploring how to run coding agents in isolated Linux KVM microVMs. The repository is currently private.",
    tags: "KVM / MicroVM / Linux / Systems",
    status: "Experimental / Repo coming soon",
    sources: {},
  },
  navix: {
    title: "Navix",
    role: "CAD and meshing contributor",
    summary:
      "I worked on sketch selection, edge picking and mesh rendering in a collaborative C++ CAD project. Navix connects OpenCASCADE geometry to Gmsh and displays the mesh in the viewport.",
    tags: "C++ / Dear ImGui / OpenCASCADE / Gmsh",
    sources: {
      repo: ["GitHub", navix],
      selection: ["Sketch and edge selection", `${navix}/commit/754c545dcf85adf41a5866ccd511516017807c6e`],
      extract: ["Mesh extraction", `${navix}/commit/ed0a2b487212af6df44a92bf746120a7017258c9`],
      render: ["Wireframe renderer", `${navix}/commit/d18c2d6c69af0f42dfb2b66ff6492a53937d51f6`],
      setup: ["Build cleanup", `${navix}/commit/16db11b724a8a12cccea141ab8717a88ca194253`],
    },
    home: ["repo"],
  },
};

export const log = [
  ["2026-12", "Release", "rent-khata", "store", "Published Rent Khata on Google Play under Valgravia"],
  [
    "2026-11",
    "Merged",
    "overview",
    "highlight",
    "Quickshell Overview: merged Aditya-en’s fix for active workspace highlighting (#57)",
  ],
  [
    "2026-11",
    "Merged",
    "overview",
    "reload",
    "Quickshell Overview: merged logicalavi09’s live configuration reloads (#56)",
  ],
  [
    "2026-11",
    "Build",
    "navix",
    "setup",
    "Navix: fixed the Dear ImGui submodule registration and removed obsolete scripts",
  ],
  [
    "2026-03",
    "Merged",
    "dart-sdk",
    "verifier",
    "Dart analyzer: checked @Native signatures on extension members (CL 482160)",
  ],
  [
    "2026-02",
    "Issue",
    "dart-sdk",
    "crash",
    "Reported a Dart analyzer crash on a native extension method (#62716)",
  ],
  [
    "2026-02",
    "Merged",
    "dart-sdk",
    "migration",
    "Dart VM: migrated nine FFI static checks to explicit diagnostic expectations (CL 478460)",
  ],
];
