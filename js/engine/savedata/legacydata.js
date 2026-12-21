/* Versioned save rename history and migration steps across all saved data */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  /* Bump this version and append a step to LEGACY_MIGRATIONS when changing saved formats or names. */
  const LEGACY_SCHEMA_VERSION = 4;

  /* Each entry accepts multiple old aliases in `old: [...]` and optional `oldNames` / `name`. */
  const LEGACY_MIGRATIONS = [
    {
      version: 2,
      note: 'Match upgrade IDs to display names and rename unclear upgrades.',
      renames: {
        upgrades: [
        { old: ['addiction'], to: 'rushhour' },
        { old: ['airtime'], to: 'hangtime' },
        { old: ['alchemycolor'], to: 'hueshift' },
        { old: ['asceticism'], to: 'coinallergy' },
        { old: ['aura'], to: 'spotlight' },
        { old: ['autolook'], to: 'magnetpulse' },
        { old: ['babysteps'], to: 'paceyourself' },
        { old: ['ballcoins'], to: 'ballsattractcoins' },
        { old: ['bloodlust'], to: 'laststand' },
        { old: ['bombhunter'], to: 'demolition' },
        { old: ['bounty'], to: 'steelbounty' },
        { old: ['brickcoins'], to: 'bricksattractcoins' },
        { old: ['brickmagnet'], to: 'bricksattractballs' },
        { old: ['bumperpaddle'], to: 'paddlekick' },
        { old: ['buoy'], to: 'floaters' },
        { old: ['centerline'], to: 'centerstage' },
        { old: ['chainboost'], to: 'chainreaction' },
        { old: ['chill'], to: 'endlesszen' },
        { old: ['clairvoyant'], to: 'foresight' },
        { old: ['cleanup'], to: 'autofinish' },
        { old: ['coinmagnetball'], to: 'ballsslowcoins', oldNames: ['Orbital pull'], name: 'Balls slow coins' },
        { old: ['colorchain'], to: 'colorstreak' },
        { old: ['comborush'], to: 'momentum' },
        { old: ['compound'], to: 'zerowaste' },
        { old: ['concave'], to: 'concavepaddle' },
        { old: ['cornercombo'], to: 'sidebank' },
        { old: ['crosscut'], to: 'crossblast' },
        { old: ['discoball'], to: 'discoball', oldNames: ['Prism ball'], name: 'Disco ball' },
        { old: ['doublemint'], to: 'twincoin' },
        { old: ['doubleornothing'], to: 'allornothing' },
        { old: ['echoball'], to: 'echoshot' },
        { old: ['firstblood'], to: 'openingstrike' },
        { old: ['floatzone'], to: 'upperdrift' },
        { old: ['forgiving'], to: 'forgiving', oldNames: ['Mulligan'], name: 'Forgiving' },
        { old: ['foundations'], to: 'basefloor' },
        { old: ['fountaintoss'], to: 'wishingwell' },
        { old: ['frostbite'], to: 'brittlehits' },
        { old: ['fumes'], to: 'risingtint' },
        { old: ['goldenbomb'], to: 'gildedblast' },
        { old: ['goldengoose'], to: 'coinwarp' },
        { old: ['goldenpaddle'], to: 'gildedpaddle' },
        { old: ['goldstart'], to: 'warmcoin' },
        { old: ['gravitywell'], to: 'corepull' },
        { old: ['greed'], to: 'highstakes' },
        { old: ['groupproject'], to: 'ballflock' },
        { old: ['happyfamily'], to: 'fullhouse' },
        { old: ['hardhat'], to: 'armoredtops' },
        { old: ['headstart'], to: 'gentlelaunch', oldNames: ['Gentle launch'], name: 'Gentle launch' },
        { old: ['hitstreak'], to: 'notouch' },
        { old: ['hotstart'], to: 'headstart', oldNames: ['Head start'], name: 'Head start' },
        { old: ['implosion'], to: 'vacuumblast' },
        { old: ['instantblast'], to: 'chainflash' },
        { old: ['kaboom'], to: 'blastradius' },
        { old: ['laserpaddle'], to: 'sidelasers' },
        { old: ['leftgravity'], to: 'leftgravity', oldNames: ['Air anchor'], name: 'Left gravity' },
        { old: ['lefthanded'], to: 'leftflank' },
        { old: ['leftlava'], to: 'noleftwall' },
        { old: ['lightning'], to: 'chainshock' },
        { old: ['limitless'], to: 'overclock' },
        { old: ['metamorphosis'], to: 'paintcoins' },
        { old: ['midas'], to: 'luckypayout', oldNames: ['Coin split'], name: 'Lucky payout' },
        { old: ['midastouch'], to: 'steeltogold' },
        { old: ['minefield'], to: 'liveordnance' },
        { old: ['minimalist'], to: 'endgame' },
        { old: ['morelevels'], to: 'overtime' },
        { old: ['mortar'], to: 'topmortar' },
        { old: ['novabomb'], to: 'clusterbomb' },
        { old: ['opportunity'], to: 'sweetspot' },
        { old: ['orbitball'], to: 'paddlehelper' },
        { old: ['ottawa'], to: 'bombsquad' },
        { old: ['painter'], to: 'splashcoat' },
        { old: ['palette'], to: 'colorspectrum' },
        { old: ['passiveincome'], to: 'stillhands' },
        { old: ['personalspace'], to: 'ballrepel' },
        { old: ['phoenix'], to: 'foundationsacrifice', oldNames: ['Phoenix core'], name: 'Foundation Sacrifice' },
        { old: ['pickyeater'], to: 'colormatch' },
        { old: ['pierce'], to: 'piercing' },
        { old: ['piercebottom'], to: 'bottomdrill' },
        { old: ['piercecolor'], to: 'colorpierce' },
        { old: ['pierceleft'], to: 'leftedge' },
        { old: ['pierceright'], to: 'rightedge' },
        { old: ['piercetop'], to: 'topslam', oldNames: ['Pierce top'], name: 'Top slam' },
        { old: ['rainbowburst'], to: 'prismburst' },
        { old: ['refill'], to: 'wallreload' },
        { old: ['repelcorners'], to: 'cornerkick' },
        { old: ['rerollstock'], to: 'extrarerolls' },
        { old: ['resurrect'], to: 'secondwave' },
        { old: ['rightgravity'], to: 'rightgravity', oldNames: ['Right anchor'], name: 'Right gravity' },
        { old: ['righthanded'], to: 'rightflank' },
        { old: ['rightlava'], to: 'norightwall' },
        { old: ['rowbeam'], to: 'rowsweep' },
        { old: ['rubberwalls'], to: 'turbowalls' },
        { old: ['sacrifice'], to: 'martyr' },
        { old: ['safefloor'], to: 'safetybounce' },
        { old: ['sapper'], to: 'bombplanter' },
        { old: ['shocks'], to: 'collider' },
        { old: ['shunt'], to: 'carryover' },
        { old: ['sidemargin'], to: 'sidegutter' },
        { old: ['skylava'], to: 'lowceiling' },
        { old: ['slingshot'], to: 'edgeboost' },
        { old: ['slowball'], to: 'slowerball' },
        { old: ['slowcoins'], to: 'coinbrake' },
        { old: ['smallpaddle'], to: 'smallerpaddle' },
        { old: ['sniper'], to: 'oneshot' },
        { old: ['softbrush'], to: 'colorcoat' },
        { old: ['softlanding'], to: 'airbrake' },
        { old: ['softreset'], to: 'safetynet' },
        { old: ['softtouch'], to: 'gentlebounce' },
        { old: ['spacecoins'], to: 'zerogravity' },
        { old: ['splitangle'], to: 'widespread' },
        { old: ['splitter'], to: 'splitshot' },
        { old: ['spores'], to: 'latebonus', oldNames: ['Coin burst'], name: 'Late bonus' },
        { old: ['steelbreak'], to: 'armorbreaker' },
        { old: ['stickycatch'], to: 'catchandaim' },
        { old: ['superhot'], to: 'bullettime' },
        { old: ['symmetry'], to: 'mirrorbonus' },
        { old: ['telekinesis'], to: 'updraftguide' },
        { old: ['threecushion'], to: 'bankshot' },
        { old: ['topdown'], to: 'highground' },
        { old: ['topgravity'], to: 'topgravity', oldNames: ['Heavy ceiling'], name: 'Top gravity' },
        { old: ['trampoline'], to: 'paddlerhythm' },
        { old: ['transmute'], to: 'steelbloom' },
        { old: ['transparency'], to: 'phantomball' },
        { old: ['trickledown'], to: 'coinrain' },
        { old: ['twinreroll'], to: 'bonusreroll' },
        { old: ['varieddiet'], to: 'colorswap' },
        { old: ['vibrant'], to: 'contrast' },
        { old: ['viscosity'], to: 'heavyair' },
        { old: ['wraptop'], to: 'wrapup' },
        { old: ['wrapwalls'], to: 'wrapsides' },
        { old: ['yoyo'], to: 'returnpull' },
        { old: ['zen'], to: 'pacifist' }
        ],
        levels: [],
        settings: [],
        milestones: [],
        themes: [],
        levelCategories: [],
        upgradeCategories: []
      },
      migrate(bundle, helpers) {
        /* Keep custom v1 -> v2 save conversions here if needed later. */
        void bundle;
        void helpers;
      }
    },
    {
      version: 3,
      note: 'Remove the uiSounds setting after deleting menu click audio.',
      renames: {},
      migrate(bundle) {
        if (bundle.settings && typeof bundle.settings === 'object') {
          delete bundle.settings.uiSounds;
        }
      }
    },
    {
      version: 4,
      note: 'Rename Bonus reroll (bonusreroll) to Gold reroll (goldreroll) and cap Extra rerolls at Lv 1.',
      renames: {
        upgrades: [
          { old: ['bonusreroll'], to: 'goldreroll', oldNames: ['Bonus reroll'], name: 'Gold reroll' }
        ]
      },
      migrate(bundle) {
        if (bundle.autosave?.perks && bundle.autosave.perks.extrarerolls > 1) {
          bundle.autosave.perks.extrarerolls = 1;
        }
      }
    }
  ];

  Object.assign(BZ, { LEGACY_SCHEMA_VERSION, LEGACY_MIGRATIONS });
})();
