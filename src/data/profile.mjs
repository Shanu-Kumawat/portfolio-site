import { campus, projects } from "./projects.mjs";

export const profile = {
  name: "Shanu Kumawat",
  title: "Systems & Software Engineer",
  email: "hello@shanukumawat.com",
  github: "github.com/Shanu-Kumawat",
  degree: "B.Tech in Engineering & Computational Mechanics",
  university: "Motilal Nehru National Institute of Technology (MNNIT) Allahabad",
  graduation: "June 2027",
};

export const revision = "2026-12-31";
export const resume = [
  {
    title: "Education",
    entries: [
      {
        name: profile.university,
        period: `2023 – ${profile.graduation} (expected)`,
        text: profile.degree,
      },
    ],
  },
  {
    title: "Open source",
    entries: [
      {
        name: "Dart SDK",
        role: "Open-source contributor",
        href: projects["dart-sdk"].sources.verifier[1],
        period: "February 2026 – present",
        points: [
          "Updated the analyzer to check the implicit receiver in native signatures for extension members. Migrated nine FFI tests to explicit analyzer and front end diagnostics.",
          "Reported an analyzer crash with a reproducer. Directed and verified an AI-assisted fix for a separate refactoring bug that could reverse a condition during switch conversion.",
        ],
      },
      {
        name: "Quickshell Overview",
        role: "Creator and sole maintainer",
        href: projects.overview.sources.repo[1],
        period: "October 2025 – present",
        points: [
          "Built a QML workspace overview for Hyprland with live previews, drag-and-drop and keyboard navigation. The project has over 500 GitHub stars.",
          "Added a fallback for systems without QtQuick.Effects, restored floating window geometry across workspaces and merged community patches for configuration reloads and workspace navigation.",
        ],
      },
    ],
  },
  {
    title: "Selected projects",
    entries: [
      {
        name: "Native Memory Inspector",
        href: projects["native-memory-inspector"].sources.repo[1],
        period: "March 2026",
        text: "Built an independent prototype for a Google Summer of Code proposal. Extended the Dart VM service and built a Flutter client to inspect native fields, byte offsets and pointer graphs on Linux and Windows.",
      },
      {
        name: "Rent Khata",
        href: projects["rent-khata"].sources.store[1],
        period: "December 2026",
        text: "Published an offline Android rental ledger in English and Hindi on Google Play under Valgravia. Used Flutter and SQLite for billing and partial payments. Added a regression test for receipt display after notification failure.",
      },
      {
        name: "Navix",
        href: projects.navix.sources.repo[1],
        period: "2025 – 2026",
        text: "Collaborated with Suyash Jain on a C++ CAD and meshing application. Implemented Gmsh mesh extraction, wireframe rendering, sketch selection and edge picking in the 3D viewport.",
      },
    ],
  },
  {
    title: "Campus involvement",
    entries: [
      {
        name: "Computer Coding Club, MNNIT",
        href: campus.sources.initial[1],
        period: "December 2025 – present",
        text: "Built and maintained MNNIT Proxy, a Linux utility for campus connectivity. Worked on installation, updates, tests and CI across Arch, Debian and Fedora families.",
      },
    ],
  },
  {
    title: "Technical skills",
    entries: [
      { name: "Languages", text: "Dart, Rust, C++, QML, SQL" },
      { name: "Frameworks", text: "Flutter, Riverpod, GPUI, OpenCASCADE" },
      { name: "Tools and platforms", text: "Linux, SQLite, Gmsh, Git, Gerrit, CMake" },
    ],
  },
];
