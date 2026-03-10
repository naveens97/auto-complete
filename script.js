const searchInput = document.getElementById('search-input');
const suggestionsContainer = document.getElementById('suggestions-container');
const suggestionsList = document.getElementById('suggestions-list');
const searchWrapper = document.querySelector('.search-wrapper');

// Using Datamuse API for dictionary words

let selectedIndex = -1;

// Debounce function to limit processing on fast typing
function debounce(func, delay) {
    let timeoutId;
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
            func.apply(this, args);
        }, delay);
    };
}

const handleInput = debounce(async (e) => {
    const query = e.target.value.toLowerCase().trim();
    selectedIndex = -1; // Reset selection

    if (query.length === 0) {
        searchWrapper.classList.remove('active');
        return;
    }

    try {
        const response = await fetch(`https://api.datamuse.com/sug?s=${query}`);
        const data = await response.json();
        const suggestions = data.map(item => item.word).slice(0, 8);

        if (suggestions.length > 0) {
            renderSuggestions(suggestions, query);
            searchWrapper.classList.add('active');
        } else {
            searchWrapper.classList.remove('active');
        }
    } catch (error) {
        console.error("Error fetching dictionary:", error);
        searchWrapper.classList.remove('active');
    }
}, 50);

searchInput.addEventListener('input', handleInput);

// Handle clicking outside to close
document.addEventListener('click', (e) => {
    if (!searchWrapper.contains(e.target)) {
        searchWrapper.classList.remove('active');
    }
});

// Handle focus back on input
searchInput.addEventListener('focus', (e) => {
    if (e.target.value.trim().length > 0 && suggestionsList.children.length > 0) {
        searchWrapper.classList.add('active');
    }
});

function renderSuggestions(suggestions, query) {
    suggestionsList.innerHTML = '';

    suggestions.forEach((suggestion, index) => {
        const li = document.createElement('li');

        // Highlight matching text - only works perfectly for continuous matching, which we are doing with 'includes'
        const regex = new RegExp(`(${escapeRegExp(query)})`, 'gi');
        const highlightedText = suggestion.replace(regex, "<span class='match'>$1</span>");

        li.innerHTML = `<i class="fa-solid fa-magnifying-glass"></i><span>${highlightedText}</span>`;
        // Store actual plain text value in data attribute to retrieve it later easily without tags
        li.dataset.value = suggestion;

        // Handle click on suggestion
        li.addEventListener('click', () => {
            searchInput.value = suggestion;
            searchWrapper.classList.remove('active');
            searchInput.focus();
        });

        suggestionsList.appendChild(li);
    });
}

// Utility to escape regex special characters
function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Keyboard navigation
searchInput.addEventListener('keydown', (e) => {
    const items = suggestionsList.querySelectorAll('li');

    if (!searchWrapper.classList.contains('active') || items.length === 0) return;

    if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIndex = (selectedIndex + 1) % items.length;
        updateSelection(items);
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIndex = (selectedIndex - 1 + items.length) % items.length;
        updateSelection(items);
    } else if (e.key === 'Enter') {
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < items.length) {
            const selectedText = items[selectedIndex].dataset.value;
            searchInput.value = selectedText;
            searchWrapper.classList.remove('active');
        } else {
            // Just close if enter is pressed but no item selected explicitly
            searchWrapper.classList.remove('active');
        }
    } else if (e.key === 'Escape') {
        searchWrapper.classList.remove('active');
    }
});

function updateSelection(items) {
    items.forEach(item => item.classList.remove('selected'));
    if (selectedIndex >= 0) {
        items[selectedIndex].classList.add('selected');
    }
}
