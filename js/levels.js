// Red Play — 3 Park Levels × 3 Areas (9 distinct, varied platforming layouts!)
// Platform styles: 'grass' (blocky park ledge), 'wood' (timber bridge),
// 'moving' (horizontal/vertical glider), 'crumble' (drop-away plank), 'bounce' (spring pad!)
// Standard jump peak = 87.2px (1.5x hero height); bounce pad jump peak = ~158px!

window.RedPlayLevels = (() => {
  const GROUND_Y = 472;

  const COIN_VALUES = {
    black: 1,
    red: 100,
    green: 500,
    gold: 1000,
    white: 50000
  };

  const WORLDS = [
    { worldNum: 1, name: 'Sunny Park',  theme: 'park', levelIndices: [0, 1, 2] },
    { worldNum: 2, name: 'Gaming Hard', theme: 'mine', levelIndices: [3, 4, 5] }
  ];

  const LEVEL_BLUEPRINTS = [
    // ======================== WORLD 1: SUNNY PARK ========================
    {
      worldNum: 1,
      worldName: 'Sunny Park',
      theme: 'park',
      levelNum: 1,
      name: 'Level 1: Sunny Park Entrance',
      sceneryExtra: 'basic',
      areas: [
        // Level 1 - Area 1: Archway + Zig-Zag Overlook + Wooden Bridge over spikes
        {
          areaNum: 1,
          width: 1620,
          platforms: [
            // Cozy low grass step + wide wooden park bridge over worm patrol
            { x: 240, y: 406, w: 92,  style: 'grass' },
            { x: 375, y: 344, w: 180, style: 'wood' },
            // Zig-zag climb BACK LEFT to a secret upper overlook!
            { x: 225, y: 280, w: 112, style: 'grass' },
            // Wooden bridge spanning high over ground spikes
            { x: 720, y: 404, w: 175, style: 'wood' },
            // Split upper terrace on the right
            { x: 960, y: 342, w: 105, style: 'grass' },
            { x: 1110, y: 278, w: 130, style: 'wood' }
          ],
          spikes: [
            { x: 775, w: 64 }
          ],
          trapdoors: [],
          worms: [
            { x: 520, minX: 390, maxX: 700, speed: 46 }
          ],
          coins: [
            { x: 195, y: 436, type: 'black' },
            { x: 465, y: 308, type: 'red' },
            { x: 281, y: 242, type: 'green' }, // zig-zag back-left reward!
            { x: 808, y: 368, type: 'red' },
            { x: 1012, y: 306, type: 'red' },
            { x: 1175, y: 240, type: 'green' }
          ],
          whiteSpot: { x: 281, y: 204 },
          key: { x: 1270, y: 432 },
          door: { x: 1470, y: GROUND_Y - 82, w: 54, h: 82 },
          trees: [110, 540, 1040, 1380],
          lamps: [340, 910, 1310],
          benches: [],
          picnicTables: []
        },

        // Level 1 - Area 2: Pyramid Bridge + Stepping Stones + First Bouncy Spring Pad!
        {
          areaNum: 2,
          width: 1800,
          platforms: [
            // Pyramid formation: up -> long wood deck -> step back down!
            { x: 210, y: 406, w: 90,  style: 'grass' },
            { x: 340, y: 342, w: 170, style: 'wood' },
            { x: 555, y: 406, w: 90,  style: 'grass' },
            // Narrow stepping stones floating above hidden trapdoor
            { x: 800, y: 404, w: 72,  style: 'grass' },
            { x: 925, y: 366, w: 72,  style: 'grass' },
            // First Bouncy Spring Pad launching up to a sky-high Gold Coin perch!
            { x: 1060, y: 406, w: 78,  style: 'bounce' },
            { x: 1185, y: 274, w: 145, style: 'wood' },
            { x: 1010, y: 212, w: 115, style: 'grass' }
          ],
          spikes: [
            { x: 460, w: 64 },
            { x: 1210, w: 64 }
          ],
          trapdoors: [
            { x: 870, w: 86, pitDepth: 52 }
          ],
          worms: [
            { x: 320, minX: 200, maxX: 435, speed: 50 },
            { x: 1360, minX: 1295, maxX: 1550, speed: 52 }
          ],
          coins: [
            { x: 170, y: 436, type: 'black' },
            { x: 425, y: 306, type: 'red' },
            { x: 836, y: 368, type: 'red' },
            { x: 961, y: 330, type: 'red' },
            { x: 1258, y: 238, type: 'green' },
            { x: 1068, y: 174, type: 'gold' } // spring-boosted vertical gold!
          ],
          whiteSpot: { x: 1068, y: 136 },
          key: { x: 1475, y: 432 },
          door: { x: 1650, y: GROUND_Y - 82, w: 54, h: 82 },
          trees: [120, 690, 1130, 1560],
          lamps: [390, 1020, 1510],
          benches: [],
          picnicTables: []
        },

        // Level 1 - Area 3: First Horizontal Moving Platform + Spring Sky-Island -> TO SHIP Pipe!
        {
          areaNum: 3,
          width: 1960,
          platforms: [
            // Entry wood balcony
            { x: 210, y: 404, w: 125, style: 'wood' },
            // First horizontal moving glider carrying player over ground spikes!
            { x: 470, y: 360, w: 96,  style: 'moving', move: { axis: 'x', range: 95, speed: 1.5, phase: 0 } },
            // Twin staggered grass islands
            { x: 690, y: 318, w: 105, style: 'grass' },
            { x: 850, y: 382, w: 120, style: 'wood' },
            // Spring pad launch up to a towering sky deck!
            { x: 1035, y: 406, w: 78,  style: 'bounce' },
            { x: 1150, y: 266, w: 140, style: 'grass' },
            { x: 1330, y: 204, w: 120, style: 'wood' },
            // Safe landing wood bridge over final trapdoor
            { x: 1350, y: 392, w: 140, style: 'wood' }
          ],
          spikes: [
            { x: 450, w: 80 },
            { x: 1120, w: 72 }
          ],
          trapdoors: [
            { x: 740, w: 86, pitDepth: 52 },
            { x: 1380, w: 86, pitDepth: 52 }
          ],
          worms: [
            { x: 290, minX: 180, maxX: 420, speed: 54 },
            { x: 940, minX: 850, maxX: 1090, speed: 56 }
          ],
          coins: [
            { x: 272, y: 368, type: 'red' },
            { x: 518, y: 316, type: 'red' },
            { x: 742, y: 282, type: 'green' },
            { x: 1220, y: 230, type: 'green' },
            { x: 1390, y: 166, type: 'gold' },
            { x: 1420, y: 356, type: 'red' }
          ],
          whiteSpot: { x: 1390, y: 128 },
          key: null,
          door: null,
          pipe: { x: 1780, y: GROUND_Y - 64, w: 64, h: 64 },
          trees: [110, 640, 1240, 1610],
          lamps: [380, 1000, 1550],
          benches: [],
          picnicTables: []
        }
      ]
    },

    // ======================== WORLD 1 - LEVEL 2 ========================
    // Adds a park bench and a picnic table! Harder than Level 1 Area 3!
    {
      worldNum: 1,
      worldName: 'Sunny Park',
      theme: 'park',
      levelNum: 2,
      name: 'Level 2: Picnic Meadow',
      sceneryExtra: 'bench_picnic',
      areas: [
        // Level 2 - Area 1: Double-Decker Walkway + Vertical Elevator + First Crumble Planks!
        {
          areaNum: 1,
          width: 2120,
          platforms: [
            // Long double-decker wooden pergola walkway over first worm & spikes
            { x: 200, y: 404, w: 86,  style: 'grass' },
            { x: 335, y: 342, w: 220, style: 'wood' },
            // Vertical elevator lifting you up to an upper canopy trail!
            { x: 615, y: 280, w: 88,  style: 'moving', move: { axis: 'y', range: 86, speed: 1.7, phase: 0 } },
            // High sky bridge with crumbling planks over the middle gap!
            { x: 760, y: 196, w: 92,  style: 'grass' },
            { x: 905, y: 196, w: 88,  style: 'crumble' },
            { x: 1045, y: 196, w: 110, style: 'wood' },
            // Lower mid-level stepping stones + bounce pad on the right half
            { x: 1185, y: 404, w: 88,  style: 'crumble' },
            { x: 1330, y: 344, w: 100, style: 'grass' },
            { x: 1475, y: 404, w: 76,  style: 'bounce' },
            { x: 1585, y: 268, w: 120, style: 'wood' }
          ],
          spikes: [
            { x: 400, w: 76 },
            { x: 980, w: 84 },
            { x: 1495, w: 76 }
          ],
          trapdoors: [
            { x: 690, w: 90, pitDepth: 52 },
            { x: 1245, w: 90, pitDepth: 52 }
          ],
          worms: [
            { x: 255, minX: 160, maxX: 375, speed: 60 },
            { x: 845, minX: 800, maxX: 955, speed: 62 },
            { x: 1680, minX: 1595, maxX: 1840, speed: 62 }
          ],
          coins: [
            { x: 445, y: 306, type: 'red' },
            { x: 806, y: 160, type: 'green' },
            { x: 949, y: 160, type: 'green' },
            { x: 1100, y: 158, type: 'gold' },
            { x: 1380, y: 308, type: 'red' },
            { x: 1645, y: 230, type: 'gold' }
          ],
          whiteSpot: { x: 1100, y: 118 },
          key: { x: 1815, y: 432 },
          door: { x: 1965, y: GROUND_Y - 82, w: 54, h: 82 },
          trees: [110, 590, 1140, 1840],
          lamps: [340, 1080, 1740],
          benches: [540],
          picnicTables: [1395]
        },

        // Level 2 - Area 2: Synced Horizontal Gliders + Crumble Sprint + Bouncy Spire!
        {
          areaNum: 2,
          width: 2260,
          platforms: [
            // Launch pad onto 2 synced horizontal moving platforms!
            { x: 195, y: 404, w: 96,  style: 'wood' },
            { x: 395, y: 354, w: 90,  style: 'moving', move: { axis: 'x', range: 78, speed: 1.75, phase: 0 } },
            { x: 635, y: 304, w: 90,  style: 'moving', move: { axis: 'x', range: 78, speed: 1.75, phase: Math.PI } },
            { x: 825, y: 244, w: 105, style: 'grass' },
            // Crumbling plank sprint across mid park!
            { x: 1015, y: 404, w: 84,  style: 'crumble' },
            { x: 1155, y: 356, w: 84,  style: 'crumble' },
            { x: 1295, y: 310, w: 120, style: 'wood' },
            // Bouncy spring pad into twin-tier high treasure spire!
            { x: 1475, y: 404, w: 76,  style: 'bounce' },
            { x: 1590, y: 266, w: 95,  style: 'grass' },
            { x: 1730, y: 202, w: 105, style: 'wood' },
            { x: 1580, y: 138, w: 100, style: 'grass' } // zig-zag back left for gold!
          ],
          spikes: [
            { x: 360, w: 80 },
            { x: 890, w: 84 },
            { x: 1530, w: 80 }
          ],
          trapdoors: [
            { x: 610, w: 92, pitDepth: 52 },
            { x: 1165, w: 92, pitDepth: 52 },
            { x: 1745, w: 92, pitDepth: 52 }
          ],
          worms: [
            { x: 240, minX: 150, maxX: 335, speed: 64 },
            { x: 760, minX: 720, maxX: 865, speed: 65 },
            { x: 1345, minX: 1275, maxX: 1500, speed: 66 }
          ],
          coins: [
            { x: 243, y: 368, type: 'red' },
            { x: 440, y: 312, type: 'red' },
            { x: 878, y: 206, type: 'gold' },
            { x: 1057, y: 368, type: 'red' },
            { x: 1355, y: 274, type: 'green' },
            { x: 1782, y: 164, type: 'green' },
            { x: 1630, y: 102, type: 'gold' }
          ],
          whiteSpot: { x: 1630, y: 66 },
          key: { x: 1955, y: 432 },
          door: { x: 2105, y: GROUND_Y - 82, w: 54, h: 82 },
          trees: [100, 820, 1450, 2010],
          lamps: [480, 1090, 1910],
          benches: [510],
          picnicTables: [1645]
        },

        // Level 2 - Area 3: Split High-Road Sky Highway vs Low-Road Gauntlet -> TO SHIP Pipe!
        {
          areaNum: 3,
          width: 2400,
          platforms: [
            // Catch the vertical lift to the High-Road Sky Highway!
            { x: 210, y: 340, w: 86,  style: 'moving', move: { axis: 'y', range: 74, speed: 1.8, phase: 0 } },
            { x: 350, y: 258, w: 145, style: 'wood' },
            { x: 545, y: 258, w: 82,  style: 'crumble' },
            { x: 725, y: 250, w: 88,  style: 'moving', move: { axis: 'x', range: 75, speed: 1.9, phase: 0 } },
            { x: 925, y: 194, w: 115, style: 'grass' },
            // Mid-level bridge & crumble chain
            { x: 1040, y: 404, w: 96,  style: 'wood' },
            { x: 1190, y: 344, w: 80,  style: 'crumble' },
            { x: 1330, y: 286, w: 135, style: 'wood' },
            // High bounce tower near the end!
            { x: 1525, y: 404, w: 76,  style: 'bounce' },
            { x: 1645, y: 266, w: 96,  style: 'moving', move: { axis: 'x', range: 64, speed: 1.85, phase: 1.2 } },
            { x: 1825, y: 204, w: 110, style: 'grass' },
            { x: 1920, y: 396, w: 110, style: 'wood' }
          ],
          spikes: [
            { x: 350, w: 84 },
            { x: 845, w: 84 },
            { x: 1385, w: 84 },
            { x: 1855, w: 76 }
          ],
          trapdoors: [
            { x: 590, w: 92, pitDepth: 52 },
            { x: 1125, w: 92, pitDepth: 52 },
            { x: 1630, w: 92, pitDepth: 52 }
          ],
          worms: [
            { x: 220, minX: 150, maxX: 325, speed: 66 },
            { x: 720, minX: 700, maxX: 820, speed: 68 },
            { x: 1250, minX: 1230, maxX: 1360, speed: 68 },
            { x: 1985, minX: 1950, maxX: 2120, speed: 70 }
          ],
          coins: [
            { x: 422, y: 222, type: 'red' },
            { x: 586, y: 222, type: 'green' },
            { x: 982, y: 156, type: 'gold' },
            { x: 1088, y: 368, type: 'red' },
            { x: 1397, y: 250, type: 'green' },
            { x: 1880, y: 166, type: 'gold' },
            { x: 1975, y: 360, type: 'red' }
          ],
          whiteSpot: { x: 982, y: 118 },
          key: null,
          door: null,
          pipe: { x: 2215, y: GROUND_Y - 64, w: 64, h: 64 },
          trees: [110, 770, 1495, 2060],
          lamps: [470, 1055, 1800],
          benches: [495],
          picnicTables: [1535]
        }
      ]
    },

    // ======================== WORLD 1 - LEVEL 3 ========================
    // Adds an ADDITIONAL bench (2 benches + picnic table)! Harder than Level 2 Area 3!
    {
      worldNum: 1,
      worldName: 'Sunny Park',
      theme: 'park',
      levelNum: 3,
      name: 'Level 3: Grand Park Ridge',
      sceneryExtra: 'two_benches_picnic',
      areas: [
        // Level 3 - Area 1: Alternating Moving Lifts + Crumble Bridges + Back-and-Forth Vertical Zig-Zag!
        {
          areaNum: 1,
          width: 2520,
          platforms: [
            // Entry crumble bridge suspended directly over spikes!
            { x: 205, y: 404, w: 78,  style: 'crumble' },
            { x: 330, y: 360, w: 82,  style: 'crumble' },
            // Horizontal glider -> Vertical lift combo!
            { x: 515, y: 332, w: 84,  style: 'moving', move: { axis: 'x', range: 76, speed: 2.0, phase: 0 } },
            { x: 705, y: 266, w: 82,  style: 'moving', move: { axis: 'y', range: 72, speed: 2.0, phase: 0.7 } },
            { x: 845, y: 182, w: 100, style: 'wood' },
            // Mid-area spring-pad + back-and-forth vertical zig-zag!
            { x: 1085, y: 404, w: 74,  style: 'bounce' },
            { x: 1200, y: 274, w: 86,  style: 'grass' },
            { x: 1065, y: 210, w: 82,  style: 'wood' },   // jump back left!
            { x: 1210, y: 146, w: 92,  style: 'grass' },  // jump right again for gold!
            // Final moving & crumbling stretch before key
            { x: 1445, y: 392, w: 82,  style: 'crumble' },
            { x: 1625, y: 342, w: 84,  style: 'moving', move: { axis: 'x', range: 82, speed: 2.1, phase: 1.5 } },
            { x: 1825, y: 280, w: 92,  style: 'crumble' },
            { x: 1965, y: 222, w: 100, style: 'wood' }
          ],
          spikes: [
            { x: 320, w: 88 },
            { x: 820, w: 88 },
            { x: 1385, w: 88 },
            { x: 1935, w: 84 }
          ],
          trapdoors: [
            { x: 540, w: 94, pitDepth: 52 },
            { x: 1030, w: 94, pitDepth: 52 },
            { x: 1580, w: 94, pitDepth: 52 },
            { x: 2085, w: 90, pitDepth: 52 }
          ],
          worms: [
            { x: 210, minX: 150, maxX: 300, speed: 72 },
            { x: 690, minX: 650, maxX: 800, speed: 74 },
            { x: 1215, minX: 1140, maxX: 1360, speed: 74 },
            { x: 1760, minX: 1690, maxX: 1910, speed: 76 }
          ],
          coins: [
            { x: 244, y: 368, type: 'red' },
            { x: 371, y: 324, type: 'green' },
            { x: 895, y: 144, type: 'gold' },
            { x: 1106, y: 174, type: 'green' },
            { x: 1256, y: 108, type: 'gold' },
            { x: 1871, y: 244, type: 'green' },
            { x: 2015, y: 184, type: 'gold' }
          ],
          whiteSpot: { x: 1256, y: 72 },
          key: { x: 2245, y: 432 },
          door: { x: 2370, y: GROUND_Y - 82, w: 54, h: 82 },
          trees: [105, 760, 1490, 2210],
          lamps: [460, 1185, 1905],
          benches: [445, 1800],
          picnicTables: [1225]
        },

        // Level 3 - Area 2: Canopy Skyway — Sky Islands, Opposing Gliders & Bouncy Chasms!
        {
          areaNum: 2,
          width: 2660,
          platforms: [
            // Bounce launch right into the Canopy Skyway!
            { x: 185, y: 406, w: 74,  style: 'bounce' },
            { x: 305, y: 274, w: 96,  style: 'wood' },
            { x: 455, y: 274, w: 78,  style: 'crumble' },
            { x: 640, y: 256, w: 84,  style: 'moving', move: { axis: 'x', range: 82, speed: 2.15, phase: 0 } },
            { x: 830, y: 200, w: 92,  style: 'grass' },
            // Drop-down wood bridge + vertical lift to twin sky islands
            { x: 1020, y: 396, w: 125, style: 'wood' },
            { x: 1210, y: 300, w: 80,  style: 'moving', move: { axis: 'y', range: 84, speed: 2.1, phase: 0.4 } },
            { x: 1355, y: 212, w: 78,  style: 'crumble' },
            { x: 1495, y: 162, w: 100, style: 'grass' },
            // Opposing horizontal movers + crumble hops on right half!
            { x: 1690, y: 364, w: 82,  style: 'moving', move: { axis: 'x', range: 76, speed: 2.2, phase: 0 } },
            { x: 1915, y: 304, w: 82,  style: 'moving', move: { axis: 'x', range: 76, speed: 2.2, phase: Math.PI } },
            { x: 2095, y: 244, w: 78,  style: 'crumble' },
            { x: 2225, y: 188, w: 105, style: 'wood' }
          ],
          spikes: [
            { x: 310, w: 88 },
            { x: 790, w: 88 },
            { x: 1330, w: 88 },
            { x: 1875, w: 88 },
            { x: 2225, w: 76 }
          ],
          trapdoors: [
            { x: 520, w: 94, pitDepth: 52 },
            { x: 1015, w: 94, pitDepth: 52 },
            { x: 1550, w: 94, pitDepth: 52 },
            { x: 2065, w: 94, pitDepth: 52 }
          ],
          worms: [
            { x: 200, minX: 150, maxX: 290, speed: 76 },
            { x: 660, minX: 630, maxX: 770, speed: 78 },
            { x: 1180, minX: 1125, maxX: 1305, speed: 78 },
            { x: 1715, minX: 1660, maxX: 1850, speed: 80 },
            { x: 2330, minX: 2310, maxX: 2460, speed: 80 }
          ],
          coins: [
            { x: 353, y: 238, type: 'red' },
            { x: 494, y: 238, type: 'green' },
            { x: 876, y: 162, type: 'gold' },
            { x: 1082, y: 360, type: 'red' },
            { x: 1545, y: 124, type: 'gold' },
            { x: 2134, y: 208, type: 'green' },
            { x: 2278, y: 150, type: 'gold' }
          ],
          whiteSpot: { x: 1545, y: 88 },
          key: { x: 2395, y: 432 },
          door: { x: 2520, y: GROUND_Y - 82, w: 54, h: 82 },
          trees: [110, 720, 1470, 2320],
          lamps: [450, 1145, 1980],
          benches: [435, 1995],
          picnicTables: [1205]
        },

        // Level 3 - Area 3: Grand Park Finale — Every Platform Type Leading to the Final TO SHIP Pipe!
        {
          areaNum: 3,
          width: 2800,
          platforms: [
            // Fast crumble sprint over entry spikes
            { x: 195, y: 404, w: 74,  style: 'crumble' },
            { x: 320, y: 356, w: 74,  style: 'crumble' },
            { x: 445, y: 312, w: 125, style: 'wood' },
            // Opposing horizontal movers high above the first pit & spikes
            { x: 670, y: 284, w: 80,  style: 'moving', move: { axis: 'x', range: 78, speed: 2.25, phase: 0 } },
            { x: 895, y: 236, w: 80,  style: 'moving', move: { axis: 'x', range: 78, speed: 2.25, phase: Math.PI } },
            // Mid-course vertical elevator + bouncy pad double-boost to the Grand Sky Deck!
            { x: 1120, y: 340, w: 80,  style: 'moving', move: { axis: 'y', range: 76, speed: 2.15, phase: 0 } },
            { x: 1265, y: 266, w: 74,  style: 'bounce' },
            { x: 1385, y: 138, w: 155, style: 'wood' }, // Grand Sky Deck!
            { x: 1595, y: 186, w: 76,  style: 'crumble' },
            // Final park ridge gauntlet
            { x: 1730, y: 396, w: 96,  style: 'grass' },
            { x: 1895, y: 332, w: 80,  style: 'moving', move: { axis: 'x', range: 74, speed: 2.3, phase: 0.9 } },
            { x: 2075, y: 274, w: 76,  style: 'crumble' },
            { x: 2210, y: 220, w: 110, style: 'wood' },
            { x: 2370, y: 394, w: 105, style: 'grass' }
          ],
          spikes: [
            { x: 300, w: 88 },
            { x: 780, w: 92 },
            { x: 1330, w: 92 },
            { x: 1875, w: 92 },
            { x: 2320, w: 88 }
          ],
          trapdoors: [
            { x: 510, w: 96, pitDepth: 52 },
            { x: 1005, w: 96, pitDepth: 52 },
            { x: 1550, w: 96, pitDepth: 52 },
            { x: 2080, w: 96, pitDepth: 52 }
          ],
          worms: [
            { x: 195, minX: 150, maxX: 280, speed: 80 },
            { x: 660, minX: 625, maxX: 760, speed: 82 },
            { x: 1185, minX: 1125, maxX: 1305, speed: 84 },
            { x: 1720, minX: 1665, maxX: 1850, speed: 84 },
            { x: 2450, minX: 2425, maxX: 2565, speed: 86 }
          ],
          coins: [
            { x: 232, y: 368, type: 'red' },
            { x: 508, y: 276, type: 'green' },
            { x: 935, y: 194, type: 'gold' },
            { x: 1435, y: 100, type: 'gold' },
            { x: 1495, y: 100, type: 'gold' },
            { x: 1778, y: 360, type: 'red' },
            { x: 2113, y: 238, type: 'green' },
            { x: 2265, y: 182, type: 'gold' }
          ],
          whiteSpot: { x: 1465, y: 66 },
          key: null,
          door: null,
          pipe: { x: 2615, y: GROUND_Y - 64, w: 64, h: 64 },
          trees: [110, 740, 1490, 2260],
          lamps: [450, 1145, 1995, 2510],
          benches: [430, 2005],
          picnicTables: [1195]
        }
      ]
    },

    // ======================== WORLD 2: GAMING HARD (UNDERGROUND DIAMOND MINE) ========================
    // Theme: Underground diamond mine! Stone & wood platforms (moving side-to-side & up-and-down!),
    // funny "GOLD ↓" sign pointing to nothing, Worms (3 HP) AND bigger Ants (4 HP)!
    {
      worldNum: 2,
      worldName: 'Gaming Hard',
      theme: 'mine',
      levelNum: 1,
      name: 'Level 1: Diamond Shaft',
      sceneryExtra: 'mine',
      areas: [
        // World 2 - Level 1 - Area 1
        {
          areaNum: 1,
          width: 2420,
          platforms: [
            { x: 205, y: 404, w: 92,  style: 'stone' },
            { x: 350, y: 342, w: 155, style: 'wood' },
            // Side-to-side moving stone platform over spikes!
            { x: 610, y: 318, w: 88,  style: 'moving', material: 'stone', move: { axis: 'x', range: 82, speed: 1.85, phase: 0 } },
            { x: 805, y: 266, w: 96,  style: 'stone' },
            // Up-and-down moving wooden mine lift to high vertical treasure!
            { x: 965, y: 256, w: 86,  style: 'moving', material: 'wood',  move: { axis: 'y', range: 78, speed: 1.85, phase: 0 } },
            { x: 1110, y: 170, w: 120, style: 'stone' },
            // Lower wooden bridge & moving stone glider across trapdoors
            { x: 1280, y: 398, w: 130, style: 'wood' },
            { x: 1515, y: 344, w: 88,  style: 'moving', material: 'wood',  move: { axis: 'x', range: 84, speed: 1.95, phase: 1.1 } },
            { x: 1715, y: 282, w: 110, style: 'stone' },
            { x: 1875, y: 218, w: 110, style: 'wood' }
          ],
          spikes: [
            { x: 340, w: 80 },
            { x: 850, w: 88 },
            { x: 1470, w: 88 }
          ],
          trapdoors: [
            { x: 560, w: 92, pitDepth: 52 },
            { x: 1170, w: 92, pitDepth: 52 },
            { x: 1730, w: 92, pitDepth: 52 }
          ],
          worms: [
            { x: 215, minX: 155, maxX: 315, speed: 70 },
            { x: 1320, minX: 1280, maxX: 1445, speed: 74 }
          ],
          ants: [
            { x: 700, minX: 670, maxX: 830, speed: 62 },
            { x: 1900, minX: 1845, maxX: 2050, speed: 64 }
          ],
          coins: [
            { x: 250, y: 368, type: 'red' },
            { x: 425, y: 306, type: 'red' },
            { x: 853, y: 230, type: 'green' },
            { x: 1170, y: 132, type: 'gold' },
            { x: 1345, y: 362, type: 'red' },
            { x: 1770, y: 246, type: 'green' },
            { x: 1930, y: 180, type: 'gold' }
          ],
          whiteSpot: { x: 1170, y: 96 },
          key: { x: 2125, y: 432 },
          door: { x: 2265, y: GROUND_Y - 82, w: 54, h: 82 },
          trees: [], lamps: [], benches: [], picnicTables: [],
          diamondClusters: [130, 740, 1390, 2060],
          goldSigns: [495] // Funny "GOLD ↓" sign pointing to nothing!
        },

        // World 2 - Level 1 - Area 2
        {
          areaNum: 2,
          width: 2560,
          platforms: [
            { x: 195, y: 404, w: 115, style: 'wood' },
            // Up-and-down stone elevator right into twin horizontal wood gliders!
            { x: 370, y: 324, w: 84,  style: 'moving', material: 'stone', move: { axis: 'y', range: 74, speed: 1.9, phase: 0 } },
            { x: 560, y: 254, w: 88,  style: 'moving', material: 'wood',  move: { axis: 'x', range: 78, speed: 1.95, phase: 0 } },
            { x: 785, y: 214, w: 88,  style: 'moving', material: 'stone', move: { axis: 'x', range: 78, speed: 1.95, phase: Math.PI } },
            { x: 970, y: 162, w: 115, style: 'stone' },
            // Mid-cavern stepped wood & stone decks
            { x: 1135, y: 396, w: 120, style: 'stone' },
            { x: 1315, y: 332, w: 125, style: 'wood' },
            { x: 1510, y: 278, w: 84,  style: 'moving', material: 'wood',  move: { axis: 'y', range: 78, speed: 2.0, phase: 0.8 } },
            { x: 1660, y: 192, w: 115, style: 'stone' },
            { x: 1850, y: 320, w: 88,  style: 'moving', material: 'stone', move: { axis: 'x', range: 82, speed: 2.05, phase: 0 } },
            { x: 2045, y: 256, w: 110, style: 'wood' }
          ],
          spikes: [
            { x: 325, w: 88 },
            { x: 820, w: 88 },
            { x: 1380, w: 88 },
            { x: 1910, w: 88 }
          ],
          trapdoors: [
            { x: 550, w: 94, pitDepth: 52 },
            { x: 1050, w: 94, pitDepth: 52 },
            { x: 1615, w: 94, pitDepth: 52 }
          ],
          worms: [
            { x: 200, minX: 150, maxX: 300, speed: 74 },
            { x: 1190, minX: 1165, maxX: 1355, speed: 76 }
          ],
          ants: [
            { x: 690, minX: 665, maxX: 800, speed: 65 },
            { x: 1755, minX: 1730, maxX: 1890, speed: 66 },
            { x: 2045, minX: 2020, maxX: 2195, speed: 66 }
          ],
          coins: [
            { x: 252, y: 368, type: 'red' },
            { x: 1028, y: 124, type: 'gold' },
            { x: 1195, y: 360, type: 'red' },
            { x: 1378, y: 296, type: 'green' },
            { x: 1718, y: 154, type: 'gold' },
            { x: 2100, y: 220, type: 'gold' }
          ],
          whiteSpot: { x: 1028, y: 88 },
          key: { x: 2265, y: 432 },
          door: { x: 2405, y: GROUND_Y - 82, w: 54, h: 82 },
          trees: [], lamps: [], benches: [], picnicTables: [],
          diamondClusters: [120, 920, 1510, 2170],
          goldSigns: [1265]
        },

        // World 2 - Level 1 - Area 3 ("TO SHIP" pipe!)
        {
          areaNum: 3,
          width: 2680,
          platforms: [
            { x: 205, y: 404, w: 90,  style: 'stone' },
            { x: 385, y: 356, w: 86,  style: 'moving', material: 'wood',  move: { axis: 'x', range: 76, speed: 2.0, phase: 0 } },
            { x: 565, y: 302, w: 115, style: 'stone' },
            { x: 750, y: 266, w: 84,  style: 'moving', material: 'stone', move: { axis: 'y', range: 76, speed: 2.0, phase: 0.4 } },
            { x: 900, y: 182, w: 130, style: 'wood' },
            { x: 1125, y: 392, w: 125, style: 'stone' },
            { x: 1345, y: 332, w: 86,  style: 'moving', material: 'stone', move: { axis: 'x', range: 82, speed: 2.05, phase: 0.6 } },
            { x: 1555, y: 274, w: 115, style: 'wood' },
            { x: 1745, y: 238, w: 84,  style: 'moving', material: 'wood',  move: { axis: 'y', range: 74, speed: 2.05, phase: 0 } },
            { x: 1895, y: 154, w: 130, style: 'stone' },
            { x: 2110, y: 386, w: 130, style: 'wood' }
          ],
          spikes: [
            { x: 320, w: 88 },
            { x: 810, w: 92 },
            { x: 1320, w: 92 },
            { x: 1850, w: 92 }
          ],
          trapdoors: [
            { x: 540, w: 94, pitDepth: 52 },
            { x: 1030, w: 94, pitDepth: 52 },
            { x: 1545, w: 94, pitDepth: 52 },
            { x: 2070, w: 94, pitDepth: 52 }
          ],
          worms: [
            { x: 205, minX: 150, maxX: 295, speed: 76 },
            { x: 1170, minX: 1145, maxX: 1295, speed: 78 }
          ],
          ants: [
            { x: 675, minX: 655, maxX: 790, speed: 68 },
            { x: 1680, minX: 1660, maxX: 1825, speed: 70 },
            { x: 2220, minX: 2185, maxX: 2380, speed: 70 }
          ],
          coins: [
            { x: 250, y: 368, type: 'red' },
            { x: 622, y: 266, type: 'green' },
            { x: 965, y: 144, type: 'gold' },
            { x: 1188, y: 356, type: 'red' },
            { x: 1612, y: 238, type: 'green' },
            { x: 1960, y: 116, type: 'gold' },
            { x: 2175, y: 350, type: 'red' }
          ],
          whiteSpot: { x: 1960, y: 80 },
          key: null,
          door: null,
          pipe: { x: 2500, y: GROUND_Y - 64, w: 64, h: 64 },
          trees: [], lamps: [], benches: [], picnicTables: [],
          diamondClusters: [130, 890, 1650, 2320],
          goldSigns: [1455]
        }
      ]
    },

    // ======================== WORLD 2 - LEVEL 2: CRYSTAL CAVERN ========================
    {
      worldNum: 2,
      worldName: 'Gaming Hard',
      theme: 'mine',
      levelNum: 2,
      name: 'Level 2: Crystal Cavern',
      sceneryExtra: 'mine',
      areas: [
        // World 2 - Level 2 - Area 1
        {
          areaNum: 1,
          width: 2640,
          platforms: [
            { x: 195, y: 404, w: 86,  style: 'stone' },
            { x: 375, y: 344, w: 82,  style: 'moving', material: 'stone', move: { axis: 'x', range: 78, speed: 2.1, phase: 0 } },
            { x: 560, y: 288, w: 80,  style: 'moving', material: 'wood',  move: { axis: 'y', range: 74, speed: 2.1, phase: 0.5 } },
            { x: 705, y: 204, w: 115, style: 'wood' },
            { x: 895, y: 152, w: 105, style: 'stone' },
            { x: 1085, y: 396, w: 96,  style: 'wood' },
            { x: 1275, y: 334, w: 82,  style: 'moving', material: 'wood',  move: { axis: 'x', range: 82, speed: 2.15, phase: Math.PI } },
            { x: 1475, y: 274, w: 96,  style: 'stone' },
            { x: 1660, y: 244, w: 82,  style: 'moving', material: 'stone', move: { axis: 'y', range: 78, speed: 2.15, phase: 0 } },
            { x: 1815, y: 158, w: 120, style: 'wood' },
            { x: 2025, y: 356, w: 84,  style: 'moving', material: 'wood',  move: { axis: 'x', range: 76, speed: 2.2, phase: 0.7 } }
          ],
          spikes: [
            { x: 310, w: 92 },
            { x: 800, w: 92 },
            { x: 1320, w: 92 },
            { x: 1860, w: 92 }
          ],
          trapdoors: [
            { x: 525, w: 96, pitDepth: 52 },
            { x: 1020, w: 96, pitDepth: 52 },
            { x: 1545, w: 96, pitDepth: 52 },
            { x: 2080, w: 96, pitDepth: 52 }
          ],
          worms: [
            { x: 195, minX: 145, maxX: 285, speed: 78 },
            { x: 1170, minX: 1135, maxX: 1295, speed: 80 }
          ],
          ants: [
            { x: 660, minX: 640, maxX: 780, speed: 70 },
            { x: 1680, minX: 1660, maxX: 1835, speed: 72 },
            { x: 2210, minX: 2195, maxX: 2350, speed: 72 }
          ],
          coins: [
            { x: 238, y: 368, type: 'red' },
            { x: 762, y: 168, type: 'green' },
            { x: 948, y: 114, type: 'gold' },
            { x: 1133, y: 360, type: 'red' },
            { x: 1523, y: 238, type: 'green' },
            { x: 1875, y: 120, type: 'gold' }
          ],
          whiteSpot: { x: 948, y: 78 },
          key: { x: 2355, y: 432 },
          door: { x: 2490, y: GROUND_Y - 82, w: 54, h: 82 },
          trees: [], lamps: [], benches: [], picnicTables: [],
          diamondClusters: [115, 865, 1600, 2295],
          goldSigns: [945]
        },

        // World 2 - Level 2 - Area 2
        {
          areaNum: 2,
          width: 2740,
          platforms: [
            { x: 190, y: 404, w: 105, style: 'wood' },
            { x: 375, y: 316, w: 80,  style: 'moving', material: 'wood',  move: { axis: 'y', range: 78, speed: 2.15, phase: 0 } },
            { x: 555, y: 246, w: 82,  style: 'moving', material: 'stone', move: { axis: 'x', range: 82, speed: 2.2, phase: 0 } },
            { x: 785, y: 196, w: 82,  style: 'moving', material: 'wood',  move: { axis: 'x', range: 82, speed: 2.2, phase: Math.PI } },
            { x: 980, y: 146, w: 115, style: 'stone' },
            { x: 1165, y: 394, w: 100, style: 'stone' },
            { x: 1365, y: 330, w: 82,  style: 'moving', material: 'stone', move: { axis: 'x', range: 80, speed: 2.2, phase: 0.4 } },
            { x: 1555, y: 266, w: 105, style: 'wood' },
            { x: 1745, y: 230, w: 80,  style: 'moving', material: 'wood',  move: { axis: 'y', range: 80, speed: 2.2, phase: 0.9 } },
            { x: 1900, y: 144, w: 115, style: 'stone' },
            { x: 2110, y: 344, w: 82,  style: 'moving', material: 'stone', move: { axis: 'x', range: 82, speed: 2.25, phase: 0 } },
            { x: 2305, y: 280, w: 105, style: 'wood' }
          ],
          spikes: [
            { x: 310, w: 92 },
            { x: 810, w: 96 },
            { x: 1350, w: 92 },
            { x: 1885, w: 96 },
            { x: 2320, w: 84 }
          ],
          trapdoors: [
            { x: 525, w: 96, pitDepth: 52 },
            { x: 1030, w: 96, pitDepth: 52 },
            { x: 1575, w: 96, pitDepth: 52 },
            { x: 2105, w: 96, pitDepth: 52 }
          ],
          worms: [
            { x: 195, minX: 145, maxX: 285, speed: 80 },
            { x: 1190, minX: 1145, maxX: 1325, speed: 82 }
          ],
          ants: [
            { x: 660, minX: 640, maxX: 785, speed: 72 },
            { x: 1710, minX: 1690, maxX: 1860, speed: 74 },
            { x: 2435, minX: 2420, maxX: 2560, speed: 74 }
          ],
          coins: [
            { x: 242, y: 368, type: 'red' },
            { x: 1038, y: 108, type: 'gold' },
            { x: 1215, y: 358, type: 'red' },
            { x: 1608, y: 230, type: 'green' },
            { x: 1958, y: 106, type: 'gold' },
            { x: 2358, y: 244, type: 'gold' }
          ],
          whiteSpot: { x: 1958, y: 70 },
          key: { x: 2465, y: 432 },
          door: { x: 2595, y: GROUND_Y - 82, w: 54, h: 82 },
          trees: [], lamps: [], benches: [], picnicTables: [],
          diamondClusters: [120, 910, 1650, 2395],
          goldSigns: [1485]
        },

        // World 2 - Level 2 - Area 3 ("TO SHIP" pipe!)
        {
          areaNum: 3,
          width: 2820,
          platforms: [
            { x: 195, y: 404, w: 90,  style: 'stone' },
            { x: 380, y: 344, w: 80,  style: 'moving', material: 'wood',  move: { axis: 'x', range: 80, speed: 2.25, phase: 0 } },
            { x: 585, y: 288, w: 80,  style: 'moving', material: 'stone', move: { axis: 'x', range: 80, speed: 2.25, phase: Math.PI } },
            { x: 780, y: 240, w: 80,  style: 'moving', material: 'wood',  move: { axis: 'y', range: 76, speed: 2.2, phase: 0.3 } },
            { x: 930, y: 152, w: 125, style: 'stone' },
            { x: 1150, y: 388, w: 115, style: 'wood' },
            { x: 1365, y: 326, w: 82,  style: 'moving', material: 'stone', move: { axis: 'x', range: 84, speed: 2.25, phase: 0 } },
            { x: 1580, y: 264, w: 105, style: 'stone' },
            { x: 1775, y: 230, w: 80,  style: 'moving', material: 'wood',  move: { axis: 'y', range: 82, speed: 2.25, phase: 0.8 } },
            { x: 1930, y: 140, w: 135, style: 'wood' },
            { x: 2155, y: 342, w: 82,  style: 'moving', material: 'stone', move: { axis: 'x', range: 82, speed: 2.3, phase: 1.2 } },
            { x: 2350, y: 276, w: 110, style: 'stone' }
          ],
          spikes: [
            { x: 305, w: 92 },
            { x: 805, w: 96 },
            { x: 1345, w: 96 },
            { x: 1885, w: 96 },
            { x: 2335, w: 88 }
          ],
          trapdoors: [
            { x: 520, w: 96, pitDepth: 52 },
            { x: 1025, w: 96, pitDepth: 52 },
            { x: 1565, w: 96, pitDepth: 52 },
            { x: 2100, w: 96, pitDepth: 52 }
          ],
          worms: [
            { x: 195, minX: 145, maxX: 280, speed: 82 },
            { x: 1190, minX: 1145, maxX: 1320, speed: 84 }
          ],
          ants: [
            { x: 660, minX: 635, maxX: 780, speed: 74 },
            { x: 1710, minX: 1685, maxX: 1860, speed: 76 },
            { x: 2475, minX: 2445, maxX: 2595, speed: 76 }
          ],
          coins: [
            { x: 240, y: 368, type: 'red' },
            { x: 992, y: 114, type: 'gold' },
            { x: 1208, y: 352, type: 'red' },
            { x: 1632, y: 228, type: 'green' },
            { x: 1975, y: 102, type: 'gold' },
            { x: 2025, y: 102, type: 'gold' },
            { x: 2405, y: 240, type: 'green' }
          ],
          whiteSpot: { x: 1995, y: 68 },
          key: null,
          door: null,
          pipe: { x: 2635, y: GROUND_Y - 64, w: 64, h: 64 },
          trees: [], lamps: [], benches: [], picnicTables: [],
          diamondClusters: [125, 920, 1690, 2450],
          goldSigns: [2235]
        }
      ]
    },

    // ======================== WORLD 2 - LEVEL 3: DEEP DIAMOND CORE (FINALE!) ========================
    {
      worldNum: 2,
      worldName: 'Gaming Hard',
      theme: 'mine',
      levelNum: 3,
      name: 'Level 3: Deep Diamond Core',
      sceneryExtra: 'mine',
      areas: [
        // World 2 - Level 3 - Area 1
        {
          areaNum: 1,
          width: 2780,
          platforms: [
            { x: 190, y: 404, w: 80,  style: 'stone' },
            { x: 365, y: 334, w: 78,  style: 'moving', material: 'stone', move: { axis: 'x', range: 84, speed: 2.35, phase: 0 } },
            { x: 565, y: 274, w: 78,  style: 'moving', material: 'wood',  move: { axis: 'y', range: 80, speed: 2.3, phase: 0.4 } },
            { x: 720, y: 186, w: 96,  style: 'wood' },
            { x: 905, y: 138, w: 105, style: 'stone' },
            { x: 1125, y: 386, w: 86,  style: 'stone' },
            { x: 1320, y: 320, w: 78,  style: 'moving', material: 'wood',  move: { axis: 'x', range: 86, speed: 2.35, phase: Math.PI } },
            { x: 1530, y: 256, w: 78,  style: 'moving', material: 'stone', move: { axis: 'x', range: 86, speed: 2.35, phase: 0 } },
            { x: 1735, y: 204, w: 100, style: 'wood' },
            { x: 1925, y: 224, w: 78,  style: 'moving', material: 'wood',  move: { axis: 'y', range: 82, speed: 2.35, phase: 0.9 } },
            { x: 2085, y: 138, w: 115, style: 'stone' },
            { x: 2265, y: 360, w: 100, style: 'wood' }
          ],
          spikes: [
            { x: 300, w: 96 },
            { x: 800, w: 96 },
            { x: 1340, w: 96 },
            { x: 1885, w: 96 },
            { x: 2295, w: 88 }
          ],
          trapdoors: [
            { x: 515, w: 98, pitDepth: 52 },
            { x: 1020, w: 98, pitDepth: 52 },
            { x: 1560, w: 98, pitDepth: 52 },
            { x: 2100, w: 98, pitDepth: 52 }
          ],
          worms: [
            { x: 190, minX: 145, maxX: 275, speed: 84 },
            { x: 1190, minX: 1140, maxX: 1315, speed: 86 }
          ],
          ants: [
            { x: 655, minX: 635, maxX: 775, speed: 78 },
            { x: 1705, minX: 1680, maxX: 1860, speed: 80 },
            { x: 2420, minX: 2400, maxX: 2540, speed: 80 }
          ],
          coins: [
            { x: 230, y: 368, type: 'red' },
            { x: 768, y: 150, type: 'green' },
            { x: 958, y: 100, type: 'gold' },
            { x: 1785, y: 168, type: 'green' },
            { x: 2142, y: 100, type: 'gold' },
            { x: 2315, y: 324, type: 'red' }
          ],
          whiteSpot: { x: 2142, y: 66 },
          key: { x: 2500, y: 432 },
          door: { x: 2635, y: GROUND_Y - 82, w: 54, h: 82 },
          trees: [], lamps: [], benches: [], picnicTables: [],
          diamondClusters: [120, 895, 1655, 2410],
          goldSigns: [625]
        },

        // World 2 - Level 3 - Area 2
        {
          areaNum: 2,
          width: 2860,
          platforms: [
            { x: 185, y: 404, w: 80,  style: 'wood' },
            { x: 355, y: 316, w: 76,  style: 'moving', material: 'stone', move: { axis: 'y', range: 80, speed: 2.4, phase: 0 } },
            { x: 545, y: 244, w: 76,  style: 'moving', material: 'wood',  move: { axis: 'x', range: 86, speed: 2.4, phase: 0 } },
            { x: 770, y: 196, w: 76,  style: 'moving', material: 'stone', move: { axis: 'x', range: 86, speed: 2.4, phase: Math.PI } },
            { x: 970, y: 144, w: 105, style: 'stone' },
            { x: 1170, y: 382, w: 88,  style: 'wood' },
            { x: 1365, y: 318, w: 76,  style: 'moving', material: 'stone', move: { axis: 'x', range: 86, speed: 2.4, phase: 0.6 } },
            { x: 1580, y: 254, w: 76,  style: 'moving', material: 'wood',  move: { axis: 'y', range: 84, speed: 2.4, phase: 0 } },
            { x: 1735, y: 162, w: 110, style: 'wood' },
            { x: 1960, y: 334, w: 76,  style: 'moving', material: 'wood',  move: { axis: 'x', range: 88, speed: 2.45, phase: 0 } },
            { x: 2185, y: 268, w: 76,  style: 'moving', material: 'stone', move: { axis: 'x', range: 88, speed: 2.45, phase: Math.PI } },
            { x: 2385, y: 204, w: 110, style: 'stone' }
          ],
          spikes: [
            { x: 300, w: 96 },
            { x: 810, w: 96 },
            { x: 1350, w: 96 },
            { x: 1900, w: 96 },
            { x: 2370, w: 92 }
          ],
          trapdoors: [
            { x: 515, w: 98, pitDepth: 52 },
            { x: 1030, w: 98, pitDepth: 52 },
            { x: 1575, w: 98, pitDepth: 52 },
            { x: 2120, w: 98, pitDepth: 52 }
          ],
          worms: [
            { x: 190, minX: 145, maxX: 275, speed: 86 },
            { x: 1195, minX: 1150, maxX: 1325, speed: 88 }
          ],
          ants: [
            { x: 660, minX: 635, maxX: 785, speed: 80 },
            { x: 1720, minX: 1695, maxX: 1875, speed: 82 },
            { x: 2495, minX: 2475, maxX: 2635, speed: 84 }
          ],
          coins: [
            { x: 225, y: 368, type: 'red' },
            { x: 1022, y: 106, type: 'gold' },
            { x: 1214, y: 346, type: 'red' },
            { x: 1790, y: 124, type: 'gold' },
            { x: 2440, y: 166, type: 'gold' }
          ],
          whiteSpot: { x: 1790, y: 88 },
          key: { x: 2580, y: 432 },
          door: { x: 2715, y: GROUND_Y - 82, w: 54, h: 82 },
          trees: [], lamps: [], benches: [], picnicTables: [],
          diamondClusters: [120, 910, 1680, 2490],
          goldSigns: [1500]
        },

        // World 2 - Level 3 - Area 3 (Grand Underground Finale -> TO SHIP Pipe!)
        {
          areaNum: 3,
          width: 2940,
          platforms: [
            { x: 190, y: 404, w: 78,  style: 'stone' },
            { x: 365, y: 342, w: 74,  style: 'moving', material: 'wood',  move: { axis: 'x', range: 86, speed: 2.5, phase: 0 } },
            { x: 585, y: 282, w: 74,  style: 'moving', material: 'stone', move: { axis: 'x', range: 86, speed: 2.5, phase: Math.PI } },
            { x: 790, y: 244, w: 74,  style: 'moving', material: 'wood',  move: { axis: 'y', range: 84, speed: 2.45, phase: 0 } },
            { x: 945, y: 152, w: 120, style: 'stone' },
            { x: 1175, y: 382, w: 92,  style: 'wood' },
            { x: 1380, y: 316, w: 74,  style: 'moving', material: 'stone', move: { axis: 'x', range: 88, speed: 2.5, phase: 0.4 } },
            { x: 1605, y: 254, w: 74,  style: 'moving', material: 'wood',  move: { axis: 'y', range: 86, speed: 2.5, phase: 0.9 } },
            { x: 1765, y: 146, w: 145, style: 'wood' }, // Grand Diamond Vault Ledge!
            { x: 2010, y: 342, w: 74,  style: 'moving', material: 'wood',  move: { axis: 'x', range: 88, speed: 2.55, phase: 0 } },
            { x: 2235, y: 278, w: 74,  style: 'moving', material: 'stone', move: { axis: 'x', range: 88, speed: 2.55, phase: Math.PI } },
            { x: 2440, y: 214, w: 115, style: 'stone' }
          ],
          spikes: [
            { x: 300, w: 96 },
            { x: 810, w: 100 },
            { x: 1360, w: 100 },
            { x: 1920, w: 100 },
            { x: 2410, w: 96 }
          ],
          trapdoors: [
            { x: 520, w: 98, pitDepth: 52 },
            { x: 1035, w: 98, pitDepth: 52 },
            { x: 1590, w: 98, pitDepth: 52 },
            { x: 2145, w: 98, pitDepth: 52 }
          ],
          worms: [
            { x: 190, minX: 145, maxX: 275, speed: 88 },
            { x: 1205, minX: 1155, maxX: 1335, speed: 90 }
          ],
          ants: [
            { x: 660, minX: 635, maxX: 785, speed: 84 },
            { x: 1735, minX: 1710, maxX: 1895, speed: 86 },
            { x: 2560, minX: 2530, maxX: 2705, speed: 86 }
          ],
          coins: [
            { x: 229, y: 368, type: 'red' },
            { x: 1005, y: 114, type: 'gold' },
            { x: 1221, y: 346, type: 'green' },
            { x: 1810, y: 108, type: 'gold' },
            { x: 1865, y: 108, type: 'gold' },
            { x: 2498, y: 176, type: 'gold' }
          ],
          whiteSpot: { x: 1838, y: 72 },
          key: null,
          door: null,
          pipe: { x: 2755, y: GROUND_Y - 64, w: 64, h: 64 },
          trees: [], lamps: [], benches: [], picnicTables: [],
          diamondClusters: [120, 920, 1710, 2550],
          goldSigns: [2315]
        }
      ]
    }
  ];

  // Build a fresh playable run of a level (deep-clones entities + rolls 1% chance for a $50,000 White Coin!)
  function createLevelInstance(levelIndex) {
    const bp = LEVEL_BLUEPRINTS[levelIndex];
    const hasWhiteCoin = Math.random() < 0.01; // Exact 1% chance per level!
    const whiteAreaIdx = Math.floor(Math.random() * 3);

    return {
      globalIndex: levelIndex,
      worldNum: bp.worldNum || 1,
      worldName: bp.worldName || 'Sunny Park',
      theme: bp.theme || 'park',
      levelNum: bp.levelNum,
      name: bp.name,
      hasWhiteCoin,
      areas: bp.areas.map((a, idx) => {
        const coins = a.coins.map(c => ({ ...c, collected: false }));
        if (hasWhiteCoin && idx === whiteAreaIdx && a.whiteSpot) {
          coins.push({ x: a.whiteSpot.x, y: a.whiteSpot.y, type: 'white', collected: false });
        }
        return {
          areaNum: a.areaNum,
          width: a.width,
          platforms: a.platforms.map(p => ({
            ...p,
            style: p.style || 'grass',
            material: p.material || null,
            h: 24,
            baseX: p.x,
            baseY: p.y,
            dx: 0,
            dy: 0,
            move: p.move ? { ...p.move } : null,
            crumbleState: 'solid', // solid | shaking | gone
            crumbleTimer: 0,
            bounceAnim: 0
          })),
          spikes: a.spikes.map(s => ({ ...s, y: GROUND_Y - 22, h: 22 })),
          trapdoors: a.trapdoors.map(t => ({ ...t, open: false, openAnim: 0 })),
          worms: (a.worms || []).map(w => ({
            kind: 'worm',
            x: w.x,
            y: GROUND_Y - 18,
            w: 44,
            h: 18,
            minX: w.minX,
            maxX: w.maxX,
            speed: w.speed,
            vx: w.speed,
            hp: 3,
            maxHp: 3,
            knockbackVx: 0,
            hitFlashTimer: 0,
            dying: false,
            deathTimer: 0,
            removed: false
          })),
          ants: (a.ants || []).map(an => ({
            kind: 'ant',
            x: an.x,
            y: GROUND_Y - 24,
            w: 54, // Slightly bigger than worms (44x18)!
            h: 24,
            minX: an.minX,
            maxX: an.maxX,
            speed: an.speed,
            vx: an.speed,
            hp: 4, // 4 health!
            maxHp: 4,
            knockbackVx: 0,
            hitFlashTimer: 0,
            dying: false,
            deathTimer: 0,
            removed: false
          })),
          coins,
          key: a.key ? { ...a.key, collected: false } : null,
          door: a.door ? { ...a.door, unlocked: false } : null,
          pipe: a.pipe ? { ...a.pipe } : null,
          trees: [...(a.trees || [])],
          lamps: [...(a.lamps || [])],
          benches: [...(a.benches || [])],
          picnicTables: [...(a.picnicTables || [])],
          diamondClusters: [...(a.diamondClusters || [])],
          goldSigns: [...(a.goldSigns || [])]
        };
      })
    };
  }

  return {
    GROUND_Y,
    COIN_VALUES,
    WORLDS,
    LEVEL_BLUEPRINTS,
    createLevelInstance
  };
})();
