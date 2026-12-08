const promptSection = document.querySelector('.gratitude-prompts');
const promptButton = document.getElementById('gratitude-prompt-button');
const promptText = document.getElementById('gratitude-prompt');

const prompts = [
    'Who helped you today, even in a small way?',
    'What small moment made you smile?',
    'What is something you enjoyed eating or drinking today?',
    'What is one thing your body helped you do today?',
    'What made a difficult moment a little easier?',
    'What is something you learned recently?',
    'Who makes you feel supported or understood?',
    'What is something in nature you appreciated today?',
    'What ordinary comfort are you grateful for?',
    'What is one thing you’re glad you tried?',
    'What song, book, or message encouraged you?',
    'What is something you appreciate about yourself?',
];

let previousIndex = -1;

if (promptSection && promptButton && promptText) {
    promptSection.hidden = false;

    promptButton.addEventListener('click', () => {
        // Choose from every prompt except the one currently displayed.
        const availableIndexes = prompts
            .map((_, index) => index)
            .filter((index) => index !== previousIndex);

        const randomPosition = Math.floor(
            Math.random() * availableIndexes.length
        );

        const nextIndex = availableIndexes[randomPosition];

        promptText.textContent = prompts[nextIndex];
        previousIndex = nextIndex;
    });
}