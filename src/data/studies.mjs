// Each section cites a key in the corresponding project's source list.
export const studies = {
  "dart-sdk": {
    title: "The missing receiver",
    intro:
      "A Dart method can declare one argument and pass two values to native code. I changed the analyzer to check both.",
    sections: [
      {
        title: "Counting the arguments",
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
        source: "verifier",
      },
      {
        title: "Checking the full type",
        text: [
          "I updated the FFI verifier to model the receiver as the first Dart parameter for instance members of extensions and extension types. The verifier can then compare the complete function type with the Dart signature expected by the native binding.",
          "Counting parameters alone would still miss a mismatch. The test also defines a NativeSendPort extension type backed by an int. Its receiver has the type NativeSendPort. The binding expects an int in that position, so the analyzer must report the mismatch even though the counts agree.",
        ],
        source: "verifier",
      },
      {
        title: "A separate crash",
        text: [
          "While working in the same area, I reported a crash with a smaller example: an extension on int, an external method with no explicit arguments and a native signature taking Pointer<Void>.",
          "The analyzer tried to treat an extension element as an interface element. I filed issue #62716 with a reproducer. My later signature change kept the existing pointer-receiver diagnostic intact. The report and the signature change cover distinct cases.",
        ],
        source: "crash",
      },
      {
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
    title: "The payment went through",
    intro:
      "In a release build, SQLite could save a payment while the form stayed open and the receipt never appeared. The missing piece was an Android notification icon.",
    sections: [
      {
        title: "A ledger on the phone",
        text: [
          "I built Rent Khata for landlords in India who need to track rent, deposits, meter readings and partial payments without signing in or waiting for a connection.",
          "Flutter renders the English and Hindi interfaces. Riverpod connects screens to application state, and Drift stores the ledger in SQLite. A landlord can generate a PDF receipt on the phone and export the ledger as a local ZIP backup.",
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
      },
      {
        title: "Letting the receipt appear",
        text: [
          "I kept the notification icon in the release resources and isolated notification failures from the completed payment. The receipt can appear even when Android cannot deliver a notification.",
          "The regression test substitutes a notification plugin that throws the same platform error. It checks the result the landlord sees: the payment sheet closes and the receipt appears. That test protects the flow even if a different notification failure occurs later.",
        ],
        source: "fix",
      },
    ],
  },
  navix: {
    title: "From nodes to edges",
    intro:
      "Gmsh returns coordinates and lists of identifiers. I built the part of Navix that turns those arrays into a mesh you can inspect over the original geometry.",
    sections: [
      {
        title: "Geometry and connectivity",
        text: [
          "Navix is a collaborative C++ CAD and meshing project. It uses OpenCASCADE for geometry and Gmsh to discretize that geometry for finite element work. My contributions covered mesh extraction, wireframe rendering and interactions in the 3D viewport.",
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
};
