let currentCipher = "";

// Select Cipher
function selectCipher(cipher) {
    currentCipher = cipher;

    const titles = {
        pollux: "Pollux Cipher",
        autokey: "Autokey Cipher",
        gronsfeld: "Gronsfeld Cipher",
        caesar: "Caesar Cipher"
    };

    const descriptions = {
        pollux: "Converts letters into Morse code and then maps Morse symbols to digits.",
        autokey: "Uses an initial keyword followed by plaintext letters to extend the key.",
        gronsfeld: "Uses a repeating numeric key to shift alphabetic characters.",
        caesar: "Shifts each alphabetic character by a fixed number of positions."
    };

    document.getElementById("cipher-title").textContent = titles[cipher];
    document.getElementById("cipher-description").textContent = descriptions[cipher];

    const keyInput = document.getElementById("cipherKey");

    const placeholders = {
        pollux: "Example: 012-345-6789",
        autokey: "Enter a keyword, e.g. KEY",
        gronsfeld: "Enter numeric key, e.g. 314",
        caesar: "Enter shift number, e.g. 3"
    };

    keyInput.placeholder = placeholders[cipher];
    keyInput.value = "";

    document.getElementById("plainText").value = "";
    document.getElementById("result").textContent =
        "Selected: " + titles[cipher];

    document.getElementById("workspace").scrollIntoView({
        behavior: "smooth"
    });
}

// Common letter processing
function shiftLetter(letter, shift) {
    const base = letter === letter.toUpperCase() ? 65 : 97;

    return String.fromCharCode(
        ((letter.charCodeAt(0) - base + shift + 26) % 26) + base
    );
}

// Caesar Cipher
function caesarEncrypt(text, key) {
    return [...text].map(char =>
        /[a-z]/i.test(char) ? shiftLetter(char, key) : char
    ).join("");
}

function caesarDecrypt(text, key) {
    return caesarEncrypt(text, -key);
}

// Gronsfeld Cipher
function gronsfeldEncrypt(text, key) {
    let index = 0;

    return [...text].map(char => {
        if (/[a-z]/i.test(char)) {
            const shift = Number(key[index % key.length]);
            index++;
            return shiftLetter(char, shift);
        }
        return char;
    }).join("");
}

function gronsfeldDecrypt(text, key) {
    let index = 0;

    return [...text].map(char => {
        if (/[a-z]/i.test(char)) {
            const shift = Number(key[index % key.length]);
            index++;
            return shiftLetter(char, -shift);
        }
        return char;
    }).join("");
}

// Autokey Cipher
function autokeyEncrypt(text, keyword) {
    const letters = text.match(/[a-z]/gi) || [];
    const plain = letters.join("").toUpperCase();
    const key = keyword.toUpperCase() + plain;

    let index = 0;

    return [...text].map(char => {
        if (/[a-z]/i.test(char)) {
            const shift = key.charCodeAt(index) - 65;
            index++;
            return shiftLetter(char, shift);
        }
        return char;
    }).join("");
}

function autokeyDecrypt(text, keyword) {
    let recovered = "";
    let index = 0;
    const key = keyword.toUpperCase();

    return [...text].map(char => {
        if (/[a-z]/i.test(char)) {
            let shift;

            if (index < key.length) {
                shift = key.charCodeAt(index) - 65;
            } else {
                shift = recovered.charCodeAt(index - key.length) - 65;
            }

            const plain = shiftLetter(char, -shift);
            recovered += plain.toUpperCase();
            index++;

            return plain;
        }

        return char;
    }).join("");
}

// Pollux Cipher
const MORSE = {
    A: ".-", B: "-...", C: "-.-.", D: "-..",
    E: ".", F: "..-.", G: "--.", H: "....",
    I: "..", J: ".---", K: "-.-", L: ".-..",
    M: "--", N: "-.", O: "---", P: ".--.",
    Q: "--.-", R: ".-.", S: "...", T: "-",
    U: "..-", V: "...-", W: ".--", X: "-..-",
    Y: "-.--", Z: "--.."
};

function validatePolluxKey(key) {
    const groups = key.split("-");

    if (groups.length !== 3) {
        throw new Error(
            "Pollux key must have three groups, e.g. 012-345-6789."
        );
    }

    const [dots, dashes, separators] = groups;
    const all = groups.join("");

    if (
        !groups.every(group => /^[0-9]+$/.test(group)) ||
        all.length !== 10 ||
        new Set(all).size !== 10 ||
        !dots || !dashes || !separators
    ) {
        throw new Error(
            "Use each digit 0-9 exactly once across three groups."
        );
    }

    return {
        dot: dots[0],
        dash: dashes[0],
        separator: separators[0],
        groups
    };
}

function polluxEncrypt(text, key) {
    const mapping = validatePolluxKey(key);
    const words = text.toUpperCase().split(/\s+/);

    return words.map(word => {
        return [...word].map(letter => {
            const code = MORSE[letter];

            if (!code) {
                throw new Error(
                    "Pollux supports English letters A-Z only."
                );
            }

            return [...code].map(symbol =>
                symbol === "." ? mapping.dot : mapping.dash
            ).join("");
        }).join(mapping.separator);
    }).join("/");
}

function polluxDecrypt(text, key) {
    const mapping = validatePolluxKey(key);

    const reverse = {};

    mapping.groups[0].split("").forEach(d => reverse[d] = ".");
    mapping.groups[1].split("").forEach(d => reverse[d] = "-");

    const separator = mapping.groups[2];

    return text.split("/").map(word => {
        return word.split(mapping.separator[0]).map(code => {
            const morse = [...code].map(digit => {
                if (!reverse[digit]) {
                    throw new Error("Invalid Pollux digit.");
                }
                return reverse[digit];
            }).join("");

            const letter = Object.keys(MORSE).find(
                key => MORSE[key] === morse
            );

            if (!letter) {
                throw new Error("Invalid Morse code.");
            }

            return letter;
        }).join("");
    }).join(" ");
}

// Encrypt Button
function encryptText() {
    try {
        if (!currentCipher) {
            throw new Error("Please select a cipher first.");
        }

        const text = document.getElementById("plainText").value;
        const key = document.getElementById("cipherKey").value.trim();

        if (!text.trim() || !key) {
            throw new Error("Please enter both text and key.");
        }

        let result;

        if (currentCipher === "caesar") {
            if (!/^\d+$/.test(key) || Number(key) > 25) {
                throw new Error("Caesar key must be a number from 0 to 25.");
            }
            result = caesarEncrypt(text, Number(key));
        }

        else if (currentCipher === "gronsfeld") {
            if (!/^\d+$/.test(key)) {
                throw new Error("Gronsfeld key must contain digits only.");
            }
            result = gronsfeldEncrypt(text, key);
        }

        else if (currentCipher === "autokey") {
            if (!/^[a-z]+$/i.test(key)) {
                throw new Error("Autokey requires an English alphabetic keyword.");
            }
            result = autokeyEncrypt(text, key);
        }

        else if (currentCipher === "pollux") {
            result = polluxEncrypt(text, key);
        }

        document.getElementById("result").textContent = result;

    } catch (error) {
        document.getElementById("result").textContent =
            "Error: " + error.message;
    }
}

// Decrypt Button
function decryptText() {
    try {
        if (!currentCipher) {
            throw new Error("Please select a cipher first.");
        }

        const text = document.getElementById("plainText").value;
        const key = document.getElementById("cipherKey").value.trim();

        if (!text.trim() || !key) {
            throw new Error("Please enter both text and key.");
        }

        let result;

        if (currentCipher === "caesar") {
            if (!/^\d+$/.test(key) || Number(key) > 25) {
                throw new Error("Caesar key must be a number from 0 to 25.");
            }
            result = caesarDecrypt(text, Number(key));
        }

        else if (currentCipher === "gronsfeld") {
            if (!/^\d+$/.test(key)) {
                throw new Error("Gronsfeld key must contain digits only.");
            }
            result = gronsfeldDecrypt(text, key);
        }

        else if (currentCipher === "autokey") {
            if (!/^[a-z]+$/i.test(key)) {
                throw new Error("Autokey requires an English alphabetic keyword.");
            }
            result = autokeyDecrypt(text, key);
        }

        else if (currentCipher === "pollux") {
            result = polluxDecrypt(text, key);
        }

        document.getElementById("result").textContent = result;

    } catch (error) {
        document.getElementById("result").textContent =
            "Error: " + error.message;
    }
}

// Clear Button
function clearFields() {
    document.getElementById("plainText").value = "";
    document.getElementById("cipherKey").value = "";
    document.getElementById("result").textContent =
        "Your result will appear here.";
}