// Who lives in Quillet, where things are, and who did what for whom.
(function (root) {
  const PEOPLE = {
    OD: { n: 'Odile', full: 'Odile Marsh', c: '#d9583b', bio: 'Runs the cable ferry. Forty years of it, about as far as you could throw a loaf each time.' },
    NK: { n: 'Nkechi', full: 'Nkechi Bloom', c: '#f1b82d', bio: 'Sign painter. Lives in the loft over the boatyard, and has not slept properly for a year.' },
    IM: { n: 'Imre', full: 'Imre Halasz', c: '#f3e6cf', bio: 'Baker. Starts at two in the morning. Trying to get one recipe right.' },
    HA: { n: 'Hana', full: 'Hana Doyle', c: '#5fa79b', bio: 'Reads old handwriting for a living, or did, until seven weeks ago. Tanner\u2019s Row, number two.' },
    SU: { n: 'Sunny', full: 'Sunil Rao', c: '#e88a9a', bio: 'Keeps the all-night laundrette. Would rather you did not ask who writes the cards on the noticeboard.' },
    TO: { n: 'Tove', full: 'Tove Lindqvist', c: '#9aa3a8', bio: 'Librarian. Owns several grey cardigans and can tell them apart.' },
    CO: { n: 'Constance', full: 'Rev. Constance Oyelaran', c: '#8a6fb0', bio: 'The vicar. Writes her sermons late, with a good deal of crossing out.' },
    PE: { n: 'Percy', full: 'Percy Vane', c: '#7c8f4e', bio: 'Hardware shop, forty-one kinds of hinge. Looks after the church clock. Lorna was his wife.' },
    GI: { n: 'Gideon', full: 'Gideon Falk', c: '#4d86b8', bio: 'Presents The Small Hours, midnight till four, from the room above the hardware shop. Suspects nobody is listening.' },
    RO: { n: 'Roz', full: 'Roz Castellan', c: '#c93f5a', bio: 'Drives the bus. Bea\u2019s mother. Changes gear kindly.' },
    BE: { n: 'Bea', full: 'Bea Castellan', c: '#ff9a3d', bio: 'Eleven. Investigating. Her cat, Admiral, has been missing since Thursday.' },
    LE: { n: 'Leo', full: 'Leo Fonseca', c: '#6fbfd6', bio: 'Nineteen. Fries fish, keeps goal, and would like to be a paramedic.' },
    JU: { n: 'June', full: 'June Abara', c: '#e4d25c', bio: 'Night nurse at Fennel House. Has never finished a sandwich.' },
    WA: { n: 'Walter', full: 'Walter Pym', c: '#b5552e', bio: 'Ninety-one. Thirty-eight years the postman. Lives at Fennel House, with a jigsaw that is all sky.' },
    MA: { n: 'Mabel', full: 'Mabel Achterberg', c: '#5f8a4a', bio: 'Eighty-three. Bed nine at the allotments. Has a bad back and is not to be helped.' },
    FI: { n: 'Fitz', full: 'Fitz Doyle', c: '#cfa06a', bio: 'Boilers. Married to Hana. Has been awake for seven weeks.' }
  };
  const OTHERS = {
    IN: { n: 'Ines', full: 'Ines Doyle', bio: 'Seven weeks old. Keeps an eye on the ceiling.' },
    FX: { n: 'the fox' }, HR: { n: 'the heron' }, T: { n: 'the town' }, ME: { n: 'the narrator' }
  };
  const PLACES = {
    CH: 'The church', VI: 'The vicarage', FH: 'Fennel House', AL: 'The allotments', LN: 'The lane by the allotments', PI: 'The football pitch',
    T1: 'Tanner\u2019s Row, number one', T2: 'Tanner\u2019s Row, number two', T3: 'Tanner\u2019s Row, number three', T4: 'Tanner\u2019s Row, number four', TR: 'Tanner\u2019s Row',
    LB: 'The library', HL: 'The hall', HW: 'The hardware shop', RS: 'The radio station', BK: 'The bakery', SQ: 'The square', LA: 'The laundrette', CF: 'The chip shop',
    BS: 'The bus', BY: 'The boatyard', QY: 'The quay', QC: 'The quay cottage', FE: 'The ferry', RV: 'The river', FL: 'The far bank'
  };
  // giver -> receiver. It goes all the way round.
  const RING = { NK: 'OD', OD: 'FI', FI: 'MA', MA: 'WA', WA: 'JU', JU: 'LE', LE: 'BE', BE: 'RO', RO: 'GI', GI: 'PE', PE: 'CO', CO: 'TO', TO: 'SU', SU: 'HA', HA: 'IM', IM: 'NK' };
  const T = { PEOPLE, OTHERS, PLACES, RING };
  if (typeof module !== 'undefined') module.exports = T; else root.TOWN = T;
})(this);
