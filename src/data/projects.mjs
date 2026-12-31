const github = "https://github.com/";
const owner = `${github}Shanu-Kumawat/`;
const sdk = `${github}dart-lang/sdk`;
const rent = `${owner}RentKhata`;
const release = "77c5db950e5ea53eb3ee22511ed031509d7e6ff5";
const navix = `${owner}navix`;
const overview = `${owner}quickshell-overview`;
const inspector = `${owner}native_memory_inspector`;
const prototype = `${inspector}/tree/dffccef6e256bde59359bf72e010a2cf24ae5dd9`;

export const featured = ["overview", "dart-sdk", "rent-khata", "navix"];
export const otherWork = ["native-memory-inspector", "quench", "intent", "parallax"];
export const projectOrder = [...featured, ...otherWork];
export const studySlug = (id) => (id === "overview" ? "quickshell-overview" : id);
export const studyPath = (id) => `/work/${studySlug(id)}/`;

// Each source key belongs to one project. Log entries and case studies reuse these destinations.
export const projects = {
  "dart-sdk": {
    title: "Dart SDK",
    role: "Open-source contributor",
    summary:
      "I contribute to Dart’s analyzer and analysis server. My changes cover native function signatures, diagnostic tests and a refactoring that could reverse a condition.",
    action: "Explore contributions",
    home: ["sdk"],
    tags: "Dart / Analyzer / AST / FFI",
    sources: {
      sdk: ["Dart SDK", sdk],
      switch: ["Merged change", `${sdk}/commit/9b482a21ab0c09ac19635a9f0a6062eb82096ebb`],
      report: ["Issue #64909", `${sdk}/issues/64909`],
      review: ["Review CL 579720", "https://dart-review.googlesource.com/c/sdk/+/579720"],
      resolved: ["Daco Harkes’s fix", `${sdk}/commit/8852aa5c19d4d2e19012d1ee43c9db2cda55c95d`],
      verifier: ["Analyzer checks", `${sdk}/commit/dba9cb988cc310930d8e0c976ad4c8f4b7548adf`],
      migration: ["Test migration", `${sdk}/commit/b6920ec07cd928f704b4429b3b4134e5b29cfd0f`],
      crash: ["Issue #62716", `${sdk}/issues/62716`],
    },
  },
  overview: {
    title: "Quickshell Overview",
    role: "Creator and sole maintainer",
    summary:
      "I’m the creator and sole maintainer of a workspace overview for Hyprland. It lets you preview windows, move them between workspaces and switch with the keyboard. It has 500+ GitHub stars.",
    home: ["repo"],
    action: "Explore the project",
    tags: "Wayland / QML / Hyprland / Quickshell",
    sources: {
      repo: ["GitHub", overview],
      effects: ["Issue #43", `${overview}/issues/43`],
      fallback: ["Qt effects fallback", `${overview}/commit/7833bfce8c1f5781779953becfbd62d3f0347249`],
      floating: ["Issue #23", `${overview}/issues/23`],
      geometry: ["Geometry restoration", `${overview}/commit/73768ca3510f2f35583d9e30afac7984d538754d`],
      windows: ["Tot0le’s PR #59", `${overview}/pull/59`],
      trailing: ["PR #58", `${overview}/pull/58`],
      reload: ["PR #56", `${overview}/pull/56`],
      highlight: ["PR #57", `${overview}/pull/57`],
    },
  },
  "native-memory-inspector": {
    title: "Native Memory Inspector",
    role: "Independent prototype",
    action: "Inspect the prototype",
    summary:
      "I built a Flutter debugger prototype that decodes the native data behind a Dart FFI pointer. It was part of my GSoC proposal.",
    tags: "Dart VM / FFI / Flutter / C++",
    home: ["repo"],
    sources: {
      repo: ["GitHub", inspector],
      patches: ["VM patches", `${prototype}/sdk_patches`],
      target: ["Example program", `${prototype}/target_app`],
      client: ["Inspector client", `${prototype}/inspector_app`],
      tests: ["Native read tests", `${prototype}/tests`],
    },
  },
  quench: {
    title: "Quench",
    role: "Creator",
    summary:
      "I wanted to control the fans on my Linux laptop. Quench pairs a Rust daemon with a desktop app and CLI for fan curves, temperature monitoring and performance profiles.",
    tags: "Rust / GPUI / Linux / CLI",
    sources: { repo: ["GitHub", `${owner}quench`] },
  },
  intent: {
    title: "Intent",
    role: "Creator",
    summary:
      "I wanted Vim motions for editing my commitments. Intent’s desktop app and command line share the same task logic and local SQLite database.",
    tags: "Rust / GPUI / SQLite / CLI",
    sources: { repo: ["GitHub", `${owner}intent`] },
  },
  "rent-khata": {
    title: "Rent Khata",
    role: "Creator and publisher",
    summary:
      "My first Google Play release, published under Valgravia. Landlords in India can track rent, meter readings and partial payments offline in English or Hindi.",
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
      sheet: [
        "Payment sheet",
        `${rent}/blob/${release}/lib/presentation/screens/billing/record_payment_sheet.dart`,
      ],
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

export const campus = {
  title: "MNNIT Proxy",
  sources: {
    initial: [
      "Initial release",
      "https://github.com/CC-MNNIT/mnnit-proxy/commit/44faea3fc5c26421dbbf0e8a0fa2e709fc17fdc3",
    ],
  },
};
export const records = { ...projects, campus };
export const log = [
  [
    "2026-12",
    "Merged",
    "overview",
    "windows",
    "Quickshell Overview: merged Tot0le’s fixes for floating windows and workspace refreshes (#59)",
  ],
  ["2026-12", "Release", "rent-khata", "store", "Published Rent Khata on Google Play under Valgravia"],
  [
    "2026-12",
    "Merged",
    "overview",
    "trailing",
    "Quickshell Overview: merged colinmeyer0’s option to skip trailing empty workspaces (#58)",
  ],
  [
    "2026-11",
    "Merged",
    "overview",
    "highlight",
    "Quickshell Overview: merged Aditya-en’s active special workspace highlight (#57)",
  ],
  [
    "2026-11",
    "Merged",
    "overview",
    "reload",
    "Quickshell Overview: merged logicalavi09’s live configuration reloads (#56)",
  ],
  [
    "2026-11-20",
    "Merged",
    "dart-sdk",
    "switch",
    "Dart analysis server: suppressed switch conversion for negated and nullable type tests (CL 579720)",
  ],
  [
    "2026-11",
    "Build",
    "navix",
    "setup",
    "Navix: fixed the Dear ImGui submodule registration and removed obsolete scripts",
  ],
  [
    "2026-09",
    "Release",
    "campus",
    "initial",
    "Computer Coding Club, MNNIT: released MNNIT Proxy for campus connectivity on Linux",
  ],
  [
    "2026-03",
    "Prototype",
    "native-memory-inspector",
    "repo",
    "Built an independent native memory inspector for a Dart VM proposal",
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
