import { featured } from "./projects.mjs";
export const readingOrder = [...featured, "native-memory-inspector"];

export const studies = {
  overview: {
    title: "Keeping a window floating",
    intro:
      "Drag a floating window to another workspace. When you get there, it should still be floating, in the same place and at the same size. Getting that last part right took more than one patch.",
    links: ["repo"],
    sections: [
      {
        title: "A desktop in miniature",
        text: [
          "I started Quickshell Overview in October 2025. It’s a QML overview for Hyprland that shows live window previews across regular and special workspaces. I can cycle through them with the keyboard, or pick up a window and drop it somewhere else.",
          "The preview makes moving a window look like a single operation. Hyprland owns the actual window, though. It can change how that window is laid out as part of the move.",
        ],
        source: "repo",
      },
      {
        title: "Where the rectangle went",
        text: [
          "A user reported that moving a floating window could turn it into a tile. On the Lua path in Hyprland 0.55+, asking the compositor to move a window could make it join the destination’s tiling layout. The position and size the user had chosen were gone.",
          "I saved the geometry before moving the window. Restoring it immediately wasn’t reliable: the compositor could ignore the request to float for a short time after the move. My change polled for the floating state before restoring the rectangle.",
          "There was another trap in the request itself. Tot0le found that Hyprland treated the action “set” as a toggle. A retry could undo the state we wanted. Their patch used “on” instead. I merged it in December 2026 along with three other fixes.",
        ],
        source: "floating",
        more: ["geometry", "windows"],
      },
      {
        title: "An optional shadow",
        text: [
          "Issue #43 came from a system without QtQuick.Effects. The overview used that module for shadows and rounded previews. An import could prevent the component from loading before it had a chance to draw a single window.",
          "I made the effects optional. Without the module, the windows still appear with square corners and no shadows. On the other path I had to fix how I supplied the effect: Qt 6 expects a Component for layer.effect, whereas Loader.item gives you an instance.",
        ],
        source: "effects",
        more: ["fallback"],
      },
      {
        title: "Maintaining the project",
        text: [
          "I’m the sole maintainer. Some of the most useful changes come from people whose desktops work differently from mine. I merged logicalavi09’s live configuration reloads, Aditya-en’s highlight for the active special workspace and colinmeyer0’s option to skip empty workspaces at the end of the list.",
        ],
        source: "reload",
        more: ["highlight", "trailing"],
      },
    ],
  },
  "dart-sdk": {
    title: "Contributing to Dart tooling",
    intro:
      "I’ve contributed to the Dart SDK since February 2026. Two questions behind my changes: what actually crosses a native call boundary, and when can an editor safely rewrite a condition?",
    links: ["sdk"],
    related: "native-memory-inspector",
    sections: [
      {
        anchor: "switch-conversion",
        date: "20 November 2026",
        title: "A refactoring that flipped the branch",
        text: [
          "deakjahn reported that “Convert to switch statement” could reverse the meaning of an if statement. The conversion read the type but ignored the negation token. It generated the same pattern for is! and is, leaving both branch bodies in their original order.",
          "Brian Wilkerson chose to withhold the assist for negated tests and for nullable types, which raised a separate pattern problem. The nullable check is deliberately broad. The change merged upstream with three regression tests checking that no assist is offered.",
          "I directed and cross-checked the investigation, rewrote the public explanation and submitted the change. AI agents wrote the reproduction harness, exploratory probes, implementation and tests. Brian Wilkerson and Samuel Rawlins reviewed the change.",
        ],
        source: "report",
        more: ["switch", "review"],
        example: {
          caption: "Before the fix · if (x is! int) a(); else b();",
          rows: [
            ["x = 7", "Original: b()  →  generated switch: a()"],
            ["x = “seven”", "Original: a()  →  generated switch: b()"],
          ],
        },
      },
      {
        anchor: "native-receiver",
        date: "3 March 2026",
        title: "The missing receiver",
        text: [
          "Dart’s foreign function interface lets a declaration describe a function implemented outside Dart. An @Native annotation gives the native signature. The analyzer checks whether the Dart declaration agrees with it.",
          "Take the extension on int in the regression test. The call passes a message to postInteger. The integer to the left of the dot is the receiver, and it also travels across the boundary. Reading only the parameters inside the parentheses misses the first value.",
        ],
        example: {
          caption: "An extension on int · simplified from the regression test",
          rows: [
            ["Call", "port.postInteger(message)"],
            ["Dart inputs", "int port, int message"],
            ["Native inputs", "Int64, Int64"],
          ],
        },
        after: [
          "I updated the FFI verifier to model the receiver as the first Dart parameter for instance members of extensions and extension types. The verifier can then compare the complete function type with the Dart signature expected by the native binding.",
          "Counting parameters alone would still miss a mismatch. The test also defines a NativeSendPort extension type backed by an int. Its receiver has the type NativeSendPort. The binding expects an int in that position, so the analyzer must report the mismatch even though the counts agree.",
        ],
        source: "verifier",
      },
      {
        anchor: "analyzer-crash",
        date: "18 February 2026",
        title: "A separate crash",
        text: [
          "While working in the same area, I reported a crash with a smaller example: an extension on int, an external method with no explicit arguments and a native signature taking Pointer<Void>.",
          "The analyzer tried to treat an extension element as an interface element. I filed issue #62716 with a reproducer. Daco Harkes fixed the crash on February 24. My March change kept the existing pointer-receiver diagnostic intact.",
        ],
        source: "crash",
        more: ["resolved"],
      },
      {
        anchor: "ffi-diagnostics",
        date: "11 February 2026",
        title: "Making failures explicit",
        text: [
          "In a separate change, I migrated nine VM FFI static-check tests from the older multitest format. The new format records the expected analyzer and common front end diagnostics next to the declaration that triggers them.",
          "That distinction matters when checking agreement between two tools. A test can now say which tool should object, where it should point and what it should report.",
        ],
        source: "migration",
      },
    ],
  },
  "rent-khata": {
    title: "An offline rental ledger",
    intro:
      "I published Rent Khata under Valgravia in December 2026. My first Google Play release taught me how a missing Android icon could make a successful payment look unfinished.",
    links: ["store", "repo"],
    sections: [
      {
        title: "A ledger on the phone",
        text: [
          "I built Rent Khata for landlords in India who need to track rent, deposits, meter readings and partial payments without signing in or waiting for a connection.",
          "Flutter renders the English and Hindi interfaces. Riverpod connects screens to application state, and Drift stores the ledger in SQLite. A landlord can generate PDF receipts and export a ZIP backup. Recovering the ledger after losing a phone means keeping a usable copy somewhere else.",
        ],
        source: "repo",
      },
      {
        title: "Keeping the original date",
        text: [
          "A tenant who moves in on the 15th can have a rental month that ends on the 14th. The tricky case is a move-in date that disappears from a shorter month.",
          "For a January 31 start, February’s last day is a temporary adjustment. Reusing that adjusted day as the starting point for March would move the tenant’s billing cycle earlier. The calculation keeps the original day so March can recover it.",
        ],
        example: {
          caption: "Cycle starts · January 31 move-in, non-leap year",
          rows: [
            ["January", "31  /  Original day"],
            ["February", "28  /  Last available day"],
            ["March", "31  /  Original day restored"],
          ],
        },
        source: "cycles",
      },
      {
        title: "After the database write",
        text: [
          "In a release build, Android resource shrinking removed the drawable used for notifications. The payment write succeeded. Then the notification plugin raised invalid_icon, interrupting the screen before it could close and show the receipt.",
          "An open form invites a second tap. At that point the ledger already contains the payment. Retrying the entire operation would risk recording it twice.",
        ],
        source: "payment",
        visual: "invoice",
      },
      {
        title: "Letting the receipt appear",
        text: [
          "I kept the notification icon in the release resources and isolated notification failures from the completed payment. The receipt can appear even when Android cannot deliver a notification.",
          "The regression test substitutes a notification plugin that throws the same platform error. It checks the result the landlord sees: the payment sheet closes and the receipt appears. That test protects the flow even if a different notification failure occurs later.",
        ],
        source: "fix",
        more: ["sheet"],
        visual: "payment",
      },
    ],
  },
  navix: {
    title: "From nodes to edges",
    intro:
      "Gmsh returns coordinates and lists of identifiers. I built the part of Navix that turns those arrays into a mesh you can inspect over the original geometry.",
    links: ["repo"],
    sections: [
      {
        title: "Geometry and connectivity",
        text: [
          "Suyash Jain and I worked on Navix under Dr. Ashutosh Mishra in the Department of Applied Mechanics at MNNIT Allahabad. We used OpenCASCADE for geometry and Gmsh to discretize it for finite element work. My part included mesh extraction, wireframe rendering and viewport interactions.",
          "A point cloud tells you where the nodes are. To draw a mesh, you also need to know which nodes belong to each element. That second piece of information is the connectivity.",
        ],
        source: "repo",
      },
      {
        title: "Reading the arrays",
        text: [
          "I built an extractor that pairs each Gmsh node tag with three coordinates. It then reads elements in groups by type. Each group contains element identifiers and a flat list of the node tags they reference.",
          "The extractor asks Gmsh how many nodes each element of that type uses. That count gives the length of each slice in the flat list. It stores the element tag, type and node references together in Navix’s mesh representation.",
        ],
        example: {
          caption: "Illustrative connectivity · two three-node triangles",
          rows: [
            ["Node tags", "1, 2, 3, 2, 4, 3"],
            ["Triangle A", "1, 2, 3"],
            ["Triangle B", "2, 4, 3"],
            ["Shared edge", "2 ↔ 3"],
          ],
        },
        source: "extract",
        visual: "mesh",
      },
      {
        title: "Drawing the result",
        text: [
          "In the example, triangles A and B share the edge between nodes 2 and 3. The renderer can look up the positions associated with those tags to place the edge on screen.",
          "I added a wireframe drawing path to the renderer and connected it to the canvas controls. The user can overlay the generated mesh on the model and inspect the boundaries in the same view. This step shows the discretization; a stress result would require a separate analysis.",
        ],
        source: "render",
      },
      {
        title: "Showing what will change",
        text: [
          "I also changed how the viewport handles selection. Clicking a sketch line highlights the sketch in yellow and makes it available to the Extrude and Revolve tools. That lets a user return to an earlier sketch without relying on whichever one was active last.",
          "For fillets, the viewport highlights hovered and selected edges. The tool panel reports how many edges are selected and lets the user clear the selection before applying the operation.",
        ],
        source: "selection",
      },
    ],
  },
  "native-memory-inspector": {
    title: "What’s behind a pointer?",
    intro:
      "A pointer can tell me where a struct starts. To read the next 32 bytes, I also need to know where one field ends and the next begins.",
    links: ["repo"],
    related: "dart-sdk",
    sections: [
      {
        title: "Following a tree node",
        text: [
          "I built this independent proof of concept in March 2026 for a Google Summer of Code proposal. It runs against my patched Dart VM. My upstream SDK contributions are separate.",
          "The target program builds a binary tree with Dart FFI. The root’s id is 99. The first four bytes read 63 00 00 00 in hexadecimal on the little-endian machine I used. Starting the next field immediately at byte four would put the inspector in the padding.",
        ],
        source: "target",
      },
      {
        title: "Two sides of the debugger",
        text: [
          "I added VM service support for declared types, pointer metadata and reading native memory. The Flutter desktop client uses that information to put field names and offsets next to the raw bytes. Following the left pointer takes me to another node with the same layout.",
          "The three pointers occupy 24 bytes in this struct. The objects they point to live elsewhere. That distinction is much easier to see when I can switch between the field view and the object graph.",
        ],
        source: "patches",
        more: ["client"],
      },
      {
        title: "Where I tested it",
        text: [
          "I ran the prototype on Arch Linux and Windows 11, both on x86-64. In the cases I tested, an unmapped address produced a structured error and the VM kept running. I haven’t validated the full inspector on macOS.",
        ],
        source: "tests",
      },
    ],
  },
};
