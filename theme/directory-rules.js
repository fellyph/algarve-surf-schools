const algarveDirectoryRules = {
  matchesSchool(area, level, inArea, teachesLevel) {
    return (area === 'all' || inArea) && (level === 'all' || teachesLevel);
  },

  nextArea(area, action, selected) {
    return action === 'area' ? selected : action === 'level' ? area : 'all';
  },

  nextLevel(level, action, selected) {
    return action === 'area' ? level : action === 'reset' ? 'all' : selected;
  },
};
