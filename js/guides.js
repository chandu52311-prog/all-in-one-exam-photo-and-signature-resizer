(() => {
  const fmt = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 4 });
  const n = value => fmt.format(value);
  const rules = {
    quarter: [1, 1, 4],
    third: [1, 1, 3],
    double: [2, 2, 3],
    one: [1, 0, 1],
    two: [2, 0, 1]
  };
  const solve = {
    rates({ first, second, delay }) {
      if (delay >= first) return `Finished in ${n(first)} h. The first person completes the job before the second can contribute.`;
      const remaining = 1 - delay / first;
      const shared = remaining / (1 / first + 1 / second);
      return `After ${n(delay)} h, ${n(remaining * 100)}% remains. Divide this fraction by (1/${n(first)} + 1/${n(second)}) jobs per hour. Together they work for ${n(shared)} h. Total elapsed time ≈ ${n(delay + shared)} h.`;
    },
    score({ total, right, wrong, rule }) {
      const attempts = right + wrong;
      if (attempts > total) return 'Correct and wrong answers together cannot exceed the number of questions.';
      const [marks, numerator, denominator] = rules[rule];
      // Sum in integral units before dividing to avoid rounding each penalty.
      const loss = wrong * numerator;
      const score = (right * marks * denominator - loss) / denominator;
      const max = total * marks;
      const accuracy = attempts ? n(100 * right / attempts) + '%' : 'undefined (no attempts)';
      return `Raw score ${n(score)} out of ${n(max)} (${n(100 * score / max)}%). Earned ${n(right * marks)} marks, penalty ${n(loss / denominator)}. Attempted ${n(attempts)}, blank ${n(total - attempts)}. Accuracy ${accuracy}.`;
    },
    crop({ sw, sh, tw, th }) {
      const scale = Math.min(sw / tw, sh / th);
      const difference = sw * th - sh * tw;
      const edges = difference === 0 ? 'The shapes match. No edge is cropped.'
        : difference > 0 ? `Remove about ${n(difference / (2 * th))} px from each side (left and right).`
        : `Remove about ${n(-difference / (2 * tw))} px from both the top and the bottom.`;
      return `Keep approximately ${n(tw * scale)} × ${n(th * scale)} source pixels. ${edges}` +
        (scale < 1 ? ' This would enlarge the crop. Check for blur or choose a higher resolution source.' : '');
    }
  };
  const form = document.querySelector('form[data-guide]');
  const result = form.querySelector('output');
  form.addEventListener('input', () => { result.textContent = ''; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    for (const key of Object.keys(data)) {
      if (key !== 'rule') data[key] = Number(data[key]);
    }
    result.textContent = solve[form.dataset.guide](data);
  });
  form.hidden = false;
})();
