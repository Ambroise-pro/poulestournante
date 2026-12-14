// Liaison avec le Carnet de bord. Actif seulement quand l'application est ouverte dans le carnet (iframe).
// Fournit à l'application la même interface qu'EPS Manager (EPSManager : classes, élèves, date) à partir
// de l'appel du carnet : seuls les élèves présents sont proposés. À charger après eps-sdk.js et carnet-bridge.js.
(function () {
  'use strict';
  if (!(window.Carnet && window.Carnet.embedded)) return;
  var ctx = null;
  var classes = [];

  function build(c) {
    classes = [{
      id: c.class.id,
      name: c.class.name,
      students: c.students.filter(function (s) { return s.present; }).map(function (s) {
        // Le carnet ne sépare pas nom et prénom : le nom complet est porté par « last ».
        return { id: s.id, first: '', last: s.name, sex: '', photo: '', inapt: s.excused ? 'Dispensé' : '', attendance: 'Présent' };
      })
    }];
  }
  function classById(id) { return classes.filter(function (c) { return c.id === id; })[0] || null; }

  var api = {
    version: 'carnet', moduleId: 'carnet',
    available: function () { return !!ctx; },
    context: function () { return ctx; },
    classes: function () { return classes; },
    classById: classById,
    students: function (id) { var c = classById(id); return c ? c.students.slice() : []; },
    focus: function () { return ctx ? { classId: ctx.class.id, sessionId: null } : null; },
    today: function () { return ctx ? ctx.date : new Date().toISOString().slice(0, 10); },
    fullName: function (s) { return s ? String(s.last || '') : ''; },
    onChange: function () {},
    // Les résultats détaillés sont envoyés au carnet par exportPoolToCarnet() (index.html).
    result: function () { return true; },
    summary: function () { return true; },
    grade: function () { return true; },
    remove: function () { return true; },
    clear: function () { return true; },
    pending: function () { return { grades: [], results: [], summaries: [] }; }
  };

  window.CarnetEPS = {
    ready: window.Carnet.context().then(function (c) {
      ctx = c;
      build(c);
      window.EPSManager = api;
      return c;
    }),
    save: function (session) { return window.Carnet.saveSession(session); },
    close: function () { return window.Carnet.close(); }
  };
})();
