// Journey map data, copied from the approved Journey map design (places, modern names, routes on a 900 x 640 map)
const P = (n, m, x, y, lx, ly, a, here) => ({ n, m, x, y, lx: lx == null ? x + 10 : lx, ly: ly == null ? y - 10 : ly, a: a || 'start', here });
const R = (d, k) => ({ d, k });
export const MAP_E = [
      { t: 'The Word became flesh', refs: 'Gospel of John', when: 'Dec', s: 'done', god: 'God came close. The Word became flesh and lived among us, full of grace and truth (John 1:14).', map: 'Galilee, Samaria and Judea', blurb: 'Jesus turns water into wine at Cana, teaches by the Sea of Galilee, meets a Samaritan woman at Sychar, and goes up to Jerusalem, where he dies and rises again.',
        places: [P('Cana', 'Kafr Kanna, Israel', 300, 290, 360, 262), P('Capernaum', 'Sea of Galilee', 310, 285, 360, 290), P('Sychar, Samaria', 'near Nablus', 298, 312, 360, 318), P('Jerusalem', 'cross and empty tomb', 296, 329, 360, 346)],
        routes: [R('M310 285Q302 300 298 312Q297 320 296 329', 'read')] },
      { t: 'In the beginning', refs: 'Genesis 1–11', when: 'Jan', s: 'now', god: 'God makes everything good, and even after judgement He keeps a promise to the whole earth (Genesis 8:22).', map: 'From Eden to Babel', blurb: 'Creation, the fall, Noah and the flood, and the tower of Babel. The ark comes to rest on the mountains of Ararat, and the nations spread out from Shinar.',
        places: [P('Mountains of Ararat', 'eastern Türkiye · Genesis 8:4', 662, 44, 690, 30, 'start', true), P('Babel, in Shinar', 'Babylon, near Hillah, Iraq', 672, 298, 682, 290), P('Eden?', 'location unknown · Genesis 2:14 names the Tigris and Euphrates', 750, 360, 740, 372, 'end')],
        routes: [] },
      { t: 'The Patriarchs', refs: 'Genesis 12–50, Job', when: 'Jan–Feb', s: '', map: 'The journeys of Abraham, Jacob and Joseph', blurb: 'God calls Abraham to leave Ur. Follow him more than 1,500 km up the Euphrates to Haran and down into Canaan. Later Joseph is sold into Egypt and the family follows.',
        places: [P('Ur of the Chaldeans', 'Tell el-Muqayyar, Iraq', 740, 362), P('Haran', 'Harran, Türkiye', 451, 126, 460, 104), P('Shechem', 'Nablus', 298, 312, 360, 300), P('Bethel', 'Beitin', 295, 323, 360, 322), P('Hebron', 'Abraham buried here', 290, 339, 360, 346), P('Goshen, Egypt', 'eastern Nile Delta', 155, 372, 160, 386)],
        routes: [R('M740 362Q730 345 716 340Q690 318 672 298Q650 280 638 268Q600 250 552 224Q520 210 495 188Q470 160 451 126Q400 190 340 260Q318 288 298 312L295 323L290 339', 'next'), R('M290 339L278 350Q220 360 155 372', 'next')] },
      { t: 'Out of Egypt', refs: 'Exodus', when: 'Feb', s: '', map: 'The Exodus', blurb: 'Israel leaves Egypt, crosses the sea and comes to Mount Sinai, where God gives the Ten Commandments.',
        places: [P('Rameses, in Goshen', 'eastern Nile Delta', 155, 372, 150, 352, 'end'), P('Crossing the sea', 'exact place debated', 184, 392, 176, 410, 'end'), P('Mount Sinai', 'traditional site, Jebel Musa', 244, 458)],
        routes: [R('M155 372Q170 385 184 392Q205 420 220 440Q232 452 244 458', 'possible')] },
      { t: 'The Law is complete', refs: 'Leviticus–Deuteronomy', when: 'Mar', s: '', map: 'Forty years in the wilderness', blurb: 'From Sinai to Kadesh, where Israel refuses to enter the land, then forty years of wandering until they reach the plains of Moab.',
        places: [P('Mount Sinai', 'traditional site', 244, 458), P('Kadesh Barnea', 'Ein el-Qudeirat', 262, 376, 252, 368, 'end'), P('Mount Nebo', 'Jordan · Moses sees the land', 316, 329, 360, 330)],
        routes: [R('M244 458Q258 420 262 376Q290 380 316 362Q320 345 316 329', 'possible')] },
      { t: 'Into the Promised Land', refs: 'Joshua', when: 'Mar', s: '', map: 'Conquest of Canaan', blurb: 'Joshua leads Israel across the Jordan. The walls of Jericho fall, and the land is divided among the tribes.',
        places: [P('Mount Nebo', 'Jordan', 316, 329, 360, 340), P('Jericho', 'walls fall · Joshua 6', 304, 325, 360, 316), P('Ai', 'near Bethel', 295, 323, 250, 316, 'end'), P('Shechem', 'covenant renewed', 298, 312, 250, 298, 'end')],
        routes: [R('M316 329L304 325L295 323L298 312', 'future')] },
      { t: 'When judges ruled', refs: 'Judges, Ruth', when: 'Apr', s: '', map: 'Judges and Ruth', blurb: 'A cycle of turning away and rescue. In the middle of it, Ruth travels from Moab to Bethlehem with Naomi.',
        places: [P('Shiloh', 'where the tabernacle stood', 298, 318, 360, 306), P('Bethlehem', 'Ruth meets Boaz', 294, 332, 250, 336, 'end'), P('Moab', 'Ruth’s homeland', 319, 348, 360, 356)],
        routes: [R('M319 348Q306 345 294 332', 'future')] },
      { t: 'A king for Israel', refs: 'Samuel, Psalms', when: 'Apr–May', s: '', map: 'Saul, David and Solomon', blurb: 'Samuel anoints Saul, then David. David rules from Hebron, then takes Jerusalem, and Solomon builds the temple.',
        places: [P('Bethlehem', 'David’s home town', 294, 332, 250, 336, 'end'), P('Hebron', 'David’s first capital', 290, 339, 360, 352), P('Jerusalem', 'city of David, the temple', 296, 329, 360, 322), P('Tyre', 'Hiram sends cedar', 294, 269, 286, 262, 'end')],
        routes: [R('M290 339L296 329', 'future')] },
      { t: 'A kingdom divided', refs: 'Kings, prophets', when: 'Jun–Jul', s: '', map: 'Israel and Judah', blurb: 'The kingdom splits in two. Prophets warn both kingdoms. Assyria takes Israel captive to Nineveh’s empire.',
        places: [P('Samaria', 'capital of Israel', 294, 309, 250, 300, 'end'), P('Jerusalem', 'capital of Judah', 296, 329, 360, 330), P('Nineveh', 'Mosul, Iraq · Jonah', 620, 146)],
        routes: [R('M294 309Q330 240 451 160Q540 140 620 146', 'future')] },
      { t: 'Exile in Babylon', refs: 'Jeremiah, Ezekiel, Daniel', when: 'Aug', s: '', map: 'The road to Babylon', blurb: 'Jerusalem falls and its people are taken to Babylon. Daniel serves in the king’s court, and Ezekiel sees visions by the river.',
        places: [P('Jerusalem', 'destroyed 586 BC', 296, 329, 360, 330), P('Babylon', 'near Hillah, Iraq', 672, 298)],
        routes: [R('M296 329Q330 270 400 220Q520 180 560 220Q620 260 672 298', 'future')] },
      { t: 'Back from exile', refs: 'Ezra, Nehemiah, Esther', when: 'Sep', s: '', map: 'The return', blurb: 'Persia lets the exiles go home. They rebuild the temple and the walls of Jerusalem, while Esther saves her people in Susa.',
        places: [P('Babylon', 'near Hillah, Iraq', 672, 298), P('Susa', 'Shush, Iran · Esther', 827, 312, 820, 300, 'end'), P('Jerusalem', 'temple and walls rebuilt', 296, 329, 360, 330)],
        routes: [R('M672 298Q620 260 560 220Q520 180 400 220Q330 270 296 329', 'future')] },
      { t: 'The Messiah arrives', refs: 'The Gospels', when: 'Sep–Oct', s: '', map: 'The life of Jesus', blurb: 'Born in Bethlehem, raised in Nazareth, teaching around Galilee, and going up to Jerusalem to the cross and the empty tomb.',
        places: [P('Nazareth', 'where Jesus grew up', 299, 292, 360, 270), P('Capernaum', 'Sea of Galilee', 310, 285, 360, 292), P('Jerusalem', 'cross and resurrection', 296, 329, 360, 324), P('Bethlehem', 'birthplace', 294, 332, 250, 340, 'end')],
        routes: [R('M299 292Q302 288 310 285Q302 305 298 312Q297 320 296 329', 'future')] },
      { t: 'The Church is born', refs: 'Acts 1–12', when: 'Nov', s: '', map: 'The gospel spreads', blurb: 'The Spirit comes at Pentecost. The good news spreads from Jerusalem to Samaria, Saul meets Jesus on the road to Damascus, and believers are first called Christians at Antioch.',
        places: [P('Jerusalem', 'Pentecost', 296, 329, 360, 330), P('Damascus', 'Saul’s conversion', 340, 260), P('Antioch', 'Antakya, Türkiye', 334, 152, 344, 150)],
        routes: [R('M296 329Q310 300 340 260', 'future'), R('M340 260Q345 200 334 152', 'future')] },
      { t: 'To the ends of the earth', refs: 'Acts 13–28, letters', when: 'Nov–Dec', s: '', map: 'Paul’s journeys begin', blurb: 'Paul sets out from Antioch to Cyprus, Asia Minor, Greece and finally Rome. The full app zooms out west to follow him.',
        places: [P('Antioch', 'where Paul set out', 334, 152, 344, 150), P('Cyprus', 'first stop · Acts 13', 205, 196, 205, 172)],
        routes: [R('M334 152Q270 190 205 196Q120 190 10 150', 'future')] },
      { t: 'All things new', refs: 'Revelation', when: 'Dec', s: '', map: 'Patmos and the seven churches', blurb: 'John’s vision on Patmos, letters to seven churches, and the promise of a new heaven and a new earth. The full app zooms out west to show them.',
        places: [], routes: [] }
    ];

export const MAP_SVG = `<svg class="map" viewBox="0 0 900 640" aria-hidden="true" style="position: absolute; inset: 0; width: 100%; height: 100%">
          <rect width="900" height="640" fill="#E9DCC0"/>
          <path d="M0 128L106 126L184 156L270 128L334 136L319 180L307 244L294 269L284 288L276 318L264 340L184 358L78 352L0 360Z" fill="#BFCBC0" stroke="#8A7A5C" stroke-width="1.5"/>
          <path d="M184 400L192 402L232 476L256 491L268 476L280 420L290 420L296 478L311 520L401 640L307 640L241 520L218 484Z" fill="#BFCBC0" stroke="#8A7A5C" stroke-width="1.5"/>
          <path d="M818 400L860 380L900 380L900 560L870 500L840 440Z" fill="#BFCBC0" stroke="#8A7A5C" stroke-width="1.5"/>
          <ellipse cx="205" cy="196" rx="38" ry="11" fill="#E9DCC0" stroke="#8A7A5C" stroke-width="1.2"/>
          <g fill="none" stroke="#9AA9A0" stroke-width="1" opacity=".7"><path d="M30 200q20-6 40 0t40 0M60 260q20-6 40 0t40 0M150 300q20-6 40 0t40 0M200 230q16-5 32 0t32 0"/></g>
          <g fill="none" stroke="#7E9A99" stroke-width="2.2" stroke-linecap="round"><path d="M150 640Q140 520 133 406M133 406Q110 380 78 352M133 406Q160 380 184 358"/><path d="M470 80Q440 120 429 140Q470 170 495 188Q520 210 552 224Q600 250 638 268Q660 285 672 298Q700 320 716 340Q750 360 777 368L818 400"/><path d="M511 80Q560 100 593 120Q610 135 620 146Q650 220 671 268Q700 310 736 340Q760 360 777 368"/><path d="M310 293Q305 315 307 327"/></g>
          <ellipse cx="307" cy="340" rx="4" ry="13" fill="#9FB4B0"/><ellipse cx="310" cy="287" rx="4" ry="6" fill="#9FB4B0"/>
          <g fill="#6B5A42" font-size="18" letter-spacing="4" opacity=".6"><text x="70" y="250">The Great Sea</text><text x="70" y="480">Egypt</text><text x="560" y="300" transform="rotate(-28 560 300)">Mesopotamia</text><text x="470" y="470" font-size="15">Arabian Desert</text><text x="196" y="440" font-size="12" letter-spacing="2">Sinai</text><text x="580" y="60" font-size="13" letter-spacing="2">Assyria</text></g>
          <g transform="translate(830 590)" fill="none" stroke="#6B5A42" stroke-width="1.2"><circle r="22"/><path d="M0-28V28M-28 0H28"/><path d="M0-22L5 0L0 22L-5 0Z" fill="#6B5A42"/></g>
          <text x="830" y="556" text-anchor="middle" font-size="12" fill="#6B5A42">N</text>
          <g fill="#6B5A42" font-size="11"><path d="M40 610h130" stroke="#6B5A42" stroke-width="2"/><path d="M40 604v12M105 607v6M170 604v12" stroke="#6B5A42" stroke-width="1.5"/><text x="40" y="632">0</text><text x="170" y="632" text-anchor="middle">300 km</text></g>
        </svg>`;
