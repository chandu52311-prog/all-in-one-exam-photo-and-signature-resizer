(() => {
  const answers = document.querySelector('.answers');
  const feedback = document.getElementById('feedback');
  const tips = [
    'Try again. Together they finish half the task in the first hour.',
    'Correct! Two hours at half a task per hour completes the job.',
    'Try again. Working together should take less than three hours.'
  ];
  [...answers.children].forEach((button, index) => {
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      for (const choice of answers.children) choice.setAttribute('aria-pressed', String(choice === button));
      feedback.textContent = tips[index];
    });
  });
  answers.hidden = false;
})();
