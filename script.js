$(function () {
  var $form = $('#regForm');
  var toastTimer;
  var SOLO = 'Individual Trials';
  var ROWS = 10, STARTERS = 7;
  function trim(s) { return String(s == null ? '' : s).trim(); }

  function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }

  function toast(msg, type) {
    clearTimeout(toastTimer);
    $('#toast').text(msg).removeClass('ok bad').addClass(type || '').prop('hidden', false);
    toastTimer = setTimeout(function () { $('#toast').prop('hidden', true); }, 4500);
  }

  function isTeamEvent() { return $('input[name=event]:checked').val() !== SOLO; }

  // Show the section that matches the selected category
  function syncEvent() {
    var team = isTeamEvent();
    $('#squadSection').prop('hidden', !team);
    $('#soloSection').prop('hidden', team);
    $('#teamField').prop('hidden', !team);
  }
  $('input[name=event]').on('change', function () { syncEvent(); $('#err-event').text(''); });
  syncEvent();

  // ---- Validation: collects a list of problems so they can be shown in one place ----
  var problems;
  function bad($el, label, msg) {
    $el.addClass('invalid').closest('.field').find('.err').first().text(msg);
    problems.push({ $el: $el, text: label + ': ' + msg });
  }

  function validate() {
    problems = [];
    $form.find('.err').text('');
    $form.find('.invalid').removeClass('invalid');
    var team = isTeamEvent();

    if (!$('input[name=event]:checked').length) {
      $('#err-event').text('Select a category.');
      problems.push({ $el: $('#events'), text: 'Category: select one' });
    }
    if (!/^[A-Za-z][A-Za-z .'-]{1,59}$/.test(trim($('#contactName').val()))) bad($('#contactName'), 'Contact name', 'enter a valid name (letters only)');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trim($('#email').val()))) bad($('#email'), 'Email', 'enter a valid email');
    if (!/^[6-9]\d{9}$/.test(trim($('#phone').val()))) bad($('#phone'), 'Phone', 'enter a 10-digit number starting 6-9');
    if (trim($('#city').val()).length < 2) bad($('#city'), 'City', 'enter your city');
    if (trim($('#club').val()).length > 40) bad($('#club'), 'Club', 'max 40 characters');

    if (team) {
      var tn = trim($('#teamName').val());
      if (tn.length < 2 || tn.length > 30) bad($('#teamName'), 'Team name', 'enter 2-30 characters');

      var seen = {};
      for (var i = 0; i < ROWS; i++) {
        var $n = $form.find('[name="players[' + i + '][name]"]');
        var $p = $form.find('[name="players[' + i + '][pos]"]');
        var $j = $form.find('[name="players[' + i + '][jersey]"]');
        var nm = trim($n.val()), ps = trim($p.val()), jn = trim($j.val());
        var who = i === 0 ? 'Captain' : (i < STARTERS ? 'Player ' + (i + 1) : 'Sub ' + (i - STARTERS + 1));
        if (i >= STARTERS && !nm && !ps && !jn) continue; // optional substitute
        if (!/^[A-Za-z][A-Za-z .'-]{1,39}$/.test(nm)) bad($n, who + ' name', 'enter a valid name');
        if (!ps) bad($p, who + ' position', 'select one');
        if (!/^([1-9]|[1-9]\d)$/.test(jn)) bad($j, who + ' jersey', 'number 1-99');
        else if (seen[jn]) bad($j, who + ' jersey', 'duplicate number');
        seen[jn] = true;
      }
      if (!$('#kit').val()) bad($('#kit'), 'Jersey colour', 'select one');
    } else {
      if (!$('#position').val()) bad($('#position'), 'Position', 'select one');
      var age = parseInt(trim($('#age').val()), 10);
      if (!/^\d{1,2}$/.test(trim($('#age').val())) || age < 14 || age > 50) bad($('#age'), 'Age', 'enter an age between 14 and 50');
    }
    if (!$('#rules').is(':checked')) {
      $('#rules').closest('.field').find('.err').text('You must agree to the rules.');
      problems.push({ $el: $('#rules'), text: 'Rules: tick the agreement checkbox' });
    }
    return problems.length === 0;
  }

  function showSummary() {
    var html = '<strong>&#9888; Please fix ' + problems.length + ' item' + (problems.length > 1 ? 's' : '') + ' before registering:</strong><ul>';
    $.each(problems, function (_, p) { html += '<li>' + esc(p.text) + '</li>'; });
    $('#formSummary').html(html + '</ul>').prop('hidden', false);
    toast('Registration not submitted – ' + problems.length + ' field(s) need attention.', 'bad');
    var el = problems[0].$el[0];
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    $('#submitBtn').addClass('shake');
    setTimeout(function () { $('#submitBtn').removeClass('shake'); }, 500);
  }

  // ---- Result pass ----
  function renderResult(d) {
    var team = d.event !== SOLO;
    var rows = [
      ['Contact Name', esc(d.contactName)],
      ['Email', esc(d.email)],
      ['Phone', esc(d.phone)],
      ['Club / Academy', d.club ? esc(d.club) : '&mdash;'],
      ['City / District', esc(d.city)]
    ];
    var extra = '';
    if (team) {
      rows.push(['Team Name', esc(d.teamName)], ['Home Jersey', esc(d.kit)], ['Weight Category', '<span class="badge">' + esc(d.weight) + '</span>']);
      extra = '<h2 style="margin:22px 0 10px">Squad</h2><table class="squad"><tr><th>#</th><th>Role</th><th>Name</th><th>Position</th><th>Jersey</th></tr>';
      $.each(d.players, function (i, p) {
        extra += '<tr><td>' + (i + 1) + '</td><td>' + esc(p.role) + '</td><td>' + esc(p.name) + '</td><td>' + esc(p.pos) + '</td><td>' + esc(p.jersey) + '</td></tr>';
      });
      extra += '</table>';
    } else {
      rows.push(['Playing Position', esc(d.position)], ['Age', esc(d.age)], ['Experience', '<span class="badge">' + esc(d.experience) + '</span>']);
    }
    var html = '<div class="success-banner"><span class="tick">&#10003;</span><div><strong>Registration successful!</strong><br>You\u2019re in, ' + esc(d.contactName) + '. See you on the mat.</div></div>' +
      '<div class="pass"><div class="pass-head"><span class="game">' + esc(d.event).replace(/'/g, '’') + (d.event === "Men's League" ? ' &#9733;' : '') + '</span>' +
      '<span class="ref">' + esc(d.refNo) + '</span></div><table class="details">';
    $.each(rows, function (_, r) { html += '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>'; });
    html += '<tr><th>Registered On</th><td>' + esc(d.submittedAt) + '</td></tr></table></div>' + extra +
      '<div class="print-actions"><button type="button" id="printBtn">PRINT PASS</button>' +
      '<button type="button" id="newBtn" class="secondary">New Registration</button></div>';
    $('#formCard').hide();
    $('#result').html(html).prop('hidden', false).show();
    window.scrollTo(0, 0);
    try { $('html, body').scrollTop(0); } catch (e) {}
  }

  function showSuccess(d) {
    renderResult(d);
    $('#modalMsg').text('Congratulations, ' + d.contactName + '! Your ' + d.event + ' registration has been received.');
    $('#modalRef').text(d.refNo);
    $('#modal').prop('hidden', false);
    $('#modalBtn').trigger('focus');
  }
  $('#modalBtn').on('click', function () { $('#modal').prop('hidden', true); window.scrollTo(0, 0); });
  $(document).on('keydown', function (e) { if (e.key === 'Escape') $('#modal').prop('hidden', true); });


  function fakeServer() {
    var d = $.Deferred();
    setTimeout(function () {
      var o = {}; $.each($form.serializeArray(), function (_, f) { o[f.name] = f.value; });
      var team = o.event !== SOLO;
      var data = { event: o.event, contactName: trim(o.contactName), email: trim(o.email), phone: trim(o.phone), club: trim(o.club), city: trim(o.city) };
      if (team) {
        var roles = ['Captain','Player 2','Player 3','Player 4','Player 5','Player 6','Player 7','Sub 1','Sub 2','Sub 3'], pl = [];
        for (var i = 0; i < ROWS; i++) {
          var n = trim(o['players[' + i + '][name]']), p = trim(o['players[' + i + '][pos]']), j = trim(o['players[' + i + '][jersey]']);
          if (i >= STARTERS && !n && !p && !j) continue;
          pl.push({ role: roles[i], name: n, pos: p, jersey: j });
        }
        data.teamName = trim(o.teamName); data.players = pl; data.kit = o.kit; data.weight = o.weight || 'Open';
      } else { data.position = o.position; data.age = trim(o.age); data.experience = o.experience || 'Beginner'; }
      var pre = { "Men's League": 'MEN', "Women's Team": 'WOM', 'Junior (U-18)': 'JUN', 'Individual Trials': 'IND' }[o.event];
      var t = new Date(), z = function (n) { return ('0' + n).slice(-2); };
      data.refNo = pre + '-' + String(t.getFullYear()).slice(2) + z(t.getMonth() + 1) + z(t.getDate()) + '-' + Math.random().toString(16).slice(2, 8).toUpperCase();
      data.submittedAt = t.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      d.resolve({ success: true, data: data });
    }, 500);
    return d.promise();
  }

  // ---- Submit ----
  $form.on('submit', function (e) {
    e.preventDefault();
    $('#serverError, #formSummary').prop('hidden', true);
    if (!validate()) { showSummary(); return; }

    var $btn = $('#submitBtn').prop('disabled', true).text('SUBMITTING...');
    // Try the PHP backend first (process.php). On static hosting such as GitHub Pages it does not exist,
    // so fall back to the in-browser version of the same checks.
    $.ajax({ url: 'process.php', method: 'POST', data: $form.serialize(), dataType: 'json', timeout: 8000 })
      .then(null, function (xhr) { return (xhr && xhr.responseJSON) ? $.Deferred().reject(xhr) : fakeServer(); })
      .done(function (res) {
        if (res && res.success) { showSuccess(res.data); }
        else { $('#serverError').text('Unexpected server response. Please try again.').prop('hidden', false); toast('Registration failed.', 'bad'); }
      })
      .fail(function (xhr) {
        var res = xhr && xhr.responseJSON;
        if (res && res.errors) {
          problems = [];
          $.each(res.errors, function (k, msg) {
            var $el = $form.find('[name="' + k + '"]').first();
            $el.addClass('invalid').closest('.field').find('.err').first().text(msg);
            problems.push({ $el: $el, text: k.replace(/\[(\d+)\]\[(\w+)\]/, ' $1 $2') + ': ' + msg });
          });
          showSummary();
        } else {
          $('#serverError').text('Could not reach the server. Please try again.').prop('hidden', false);
          toast('Could not reach the server.', 'bad');
        }
      })
      .always(function () { $btn.prop('disabled', false).text('REGISTER NOW'); });
  });

  $form.on('input change', 'input, select', function () {
    $(this).removeClass('invalid').closest('.field').find('.err').first().text('');
  });
  $form.on('reset', function () {
    setTimeout(syncEvent, 0);
    $form.find('.err').text(''); $form.find('.invalid').removeClass('invalid');
    $('#serverError, #formSummary').prop('hidden', true);
  });

  $('#result').on('click', '#printBtn', function () { window.print(); });
  $('#result').on('click', '#newBtn', function () {
    $('#result').hide().empty(); $form[0].reset(); $('#formCard').fadeIn(200); syncEvent(); window.scrollTo(0, 0);
  });
});
