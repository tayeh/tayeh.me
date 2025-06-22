// Theme management
const themes = ['default', 'matrix', 'retro'];
let currentThemeIndex = 0;

function cycleTheme() {
    currentThemeIndex = (currentThemeIndex + 1) % themes.length;
    document.body.setAttribute('data-theme', themes[currentThemeIndex]);
    localStorage.setItem('terminal-theme', themes[currentThemeIndex]);
}

// Load saved theme
const savedTheme = localStorage.getItem('terminal-theme');
if (savedTheme && themes.includes(savedTheme)) {
    currentThemeIndex = themes.indexOf(savedTheme);
    document.body.setAttribute('data-theme', savedTheme);
}

// Smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Terminal button actions
document.querySelector('.terminal-button.red').addEventListener('click', () => {
    if (confirm('Exit terminal?')) {
        window.close();
    }
});

document.querySelector('.terminal-button.yellow').addEventListener('click', () => {
    const container = document.querySelector('.terminal-container');
    container.style.transform = 'scale(0.9)';
    container.style.filter = 'brightness(0.8)';
    setTimeout(() => {
        container.style.transform = 'scale(1)';
        container.style.filter = 'brightness(1)';
    }, 300);
});

document.querySelector('.terminal-button.green').addEventListener('click', () => {
    document.documentElement.requestFullscreen();
});

// Add typing effect for commands
const commands = document.querySelectorAll('.command');
commands.forEach((cmd, index) => {
    if (!cmd.classList.contains('no-cursor')) {
        const text = cmd.textContent;
        cmd.textContent = '';
        cmd.style.animationDelay = `${index * 0.5}s`;
        
        setTimeout(() => {
            let i = 0;
            const typeInterval = setInterval(() => {
                if (i < text.length) {
                    cmd.textContent += text[i];
                    i++;
                } else {
                    clearInterval(typeInterval);
                }
            }, 120); // Increased from 50ms to 120ms for slower typing
        }, index * 500);
    }
});

// Copy to clipboard function
function copyToClipboard(text, button) {
    navigator.clipboard.writeText(text).then(() => {
        button.textContent = 'copied!';
        button.classList.add('copied');
        setTimeout(() => {
            button.textContent = 'copy';
            button.classList.remove('copied');
        }, 2000);
    });
}