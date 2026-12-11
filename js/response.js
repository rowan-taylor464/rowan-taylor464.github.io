// Reads the values the contact form put in the URL and shows them
(function () {
  var params = new URLSearchParams(window.location.search);
  var fields = [['first', 'First name'], ['last', 'Last name'], ['email', 'Email'], ['comments', 'Comments']];
  var list = document.getElementById('values');
  var found = false;
  fields.forEach(function (f) {
    var v = params.get(f[0]);
    if (v === null) { return; }
    found = true;
    var dt = document.createElement('dt'); dt.textContent = f[1];
    var dd = document.createElement('dd'); dd.textContent = v;   // textContent keeps user input from being run as HTML
    list.appendChild(dt); list.appendChild(dd);
  });
  var first = params.get('first');
  if (first) { document.getElementById('thanks').textContent = 'Thank you, ' + first + '!'; }
  if (!found) { list.hidden = true; document.getElementById('empty').hidden = false; }
})();
