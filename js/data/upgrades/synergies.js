/* Synergy pairs and antagonistic pairs driving weighted shop rolls */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const SYNERGY_PAIRS = [
    ['compound', 'coinmagnet'],
    ['compound', 'buoy'],
    ['compound', 'viscosity'],
    ['compound', 'helium'],
    ['compound', 'orbitball'],
    ['hitstreak', 'pierce'],
    ['hitstreak', 'wraptop'],
    ['hitstreak', 'refill'],
    ['skylava', 'concave'],
    ['skylava', 'telekinesis'],
    ['leftlava', 'wrapwalls'],
    ['rightlava', 'wrapwalls'],
    ['addiction', 'multiball'],
    ['addiction', 'lightning'],
    ['addiction', 'laserpaddle'],
    ['asceticism', 'brickcoins'],
    ['asceticism', 'spacecoins'],
    ['asceticism', 'helium'],
    ['asceticism', 'trickledown'],
    ['hotstart', 'pierce'],
    ['hotstart', 'kaboom'],
    ['hotstart', 'lightning'],
    ['hotstart', 'shunt'],
    ['pickyeater', 'piercecolor'],
    ['pickyeater', 'metamorphosis'],
    ['pickyeater', 'discoball'],
    ['aura', 'opportunity'],
    ['aura', 'concave'],
    ['threecushion', 'refill'],
    ['threecushion', 'wrapwalls'],
    ['zen', 'minefield'],
    ['passiveincome', 'coinmagnet'],
    ['passiveincome', 'buoy'],
    ['doubleornothing', 'softreset'],
    ['doubleornothing', 'forgiving'],
    ['sturdybricks', 'pierce'],
    ['sturdybricks', 'opportunity'],
    ['sturdybricks', 'lightning'],
    ['sapper', 'kaboom'],
    ['sapper', 'implosion'],
    ['sapper', 'instantblast'],
    ['sapper', 'minefield'],
    ['multiball', 'happyfamily'],
    ['multiball', 'shocks'],
    ['multiball', 'groupproject'],
    ['multiball', 'personalspace'],
    ['multiball', 'sacrifice'],
    ['extralife', 'sacrifice'],
    ['ballcoins', 'metamorphosis'],
    ['ballcoins', 'ghostcoins'],
    ['rainbow', 'midas'],
    ['respawn', 'addiction'],
    ['respawn', 'hotstart'],
    ['shockwave', 'implosion'],
    ['superhot', 'steering'],
    ['palette', 'vibrant'],
    ['palette', 'rainbow'],
    ['softtouch', 'aura'],
    ['softtouch', 'opportunity'],
    ['resurrect', 'multiball'],
    ['resurrect', 'addiction'],
    ['pierceleft', 'righthanded'],
    ['pierceright', 'lefthanded'],
    ['aftershock', 'kaboom'],
    ['aftershock', 'chainboost'],
    ['splitter', 'happyfamily'],
    ['splitter', 'shocks'],
    ['midastouch', 'sturdybricks'],
    ['steelbreak', 'sturdybricks'],
    ['speeddemon', 'hotstart'],
    ['minimalist', 'cleanup'],
    ['goldstart', 'doublemint'],
    ['painter', 'pickyeater'],
    ['cornercombo', 'wrapwalls'],
    ['mortar', 'topdown']
  ];

  const CONFLICT_PAIRS = [
    ['zen', 'sapper'],
    ['zen', 'kaboom'],
    ['zen', 'aftershock'],
    ['biggerpaddle', 'smallpaddle'],
    ['groupproject', 'personalspace'],
    ['pickyeater', 'varieddiet'],
    ['threecushion', 'concave'],
    ['spacecoins', 'viscosity'],
    ['chill', 'morelevels'],
    ['chill', 'extrachoice'],
    ['chill', 'rerollstock'],
    ['chill', 'twinreroll'],
    ['sniper', 'pierce'],
    ['softtouch', 'pierce'],
    ['sidemargin', 'wrapwalls'],
    ['cornercombo', 'leftlava'],
    ['cornercombo', 'rightlava']
  ];

  function buildRelationMap(pairs) {
    const map = new Map();
    for (const [a, b] of pairs) {
      if (!map.has(a)) map.set(a, []);
      if (!map.has(b)) map.set(b, []);
      map.get(a).push(b);
      map.get(b).push(a);
    }
    return map;
  }

  Object.assign(BZ, { SYNERGY_PAIRS, CONFLICT_PAIRS, buildRelationMap });
})();
