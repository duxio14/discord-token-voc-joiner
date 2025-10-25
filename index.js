const fs = require('fs');
const { join, check } = require('./functions');
const colors = require("colors");
const {
    channelId, guildId
} = require("./config.json");
const tokensFile = 'tokens.txt';
let i = 0;

let tokens = fs.readFileSync(tokensFile, 'utf8')
    .split(/\r?\n/)
    .filter(line => line.trim() !== '');

tokens = tokens.map(line => {
    const parts = line.split(':');
    return parts[parts.length - 1];
});

const newContent = tokens.join('\n');
fs.writeFileSync(tokensFile, newContent, 'utf8');

console.log(colors.bgYellow(`Vérification de ${tokens.length} tokens...\n`));
const checked_tokens = [];
const invalides = [];

async function checkTokens() {

    for (const token of tokens) {
        const result = await check(token);
        if (result.valid) {
            checked_tokens.push(token);
            console.log(colors.green(`${token} valide !`));
        }
        else {
            invalides.push(token);
            console.log(colors.red(`${token} invalide ! ${result.reason || 'Unknown'}`));
        }
    }

    fs.writeFileSync(tokensFile, checked_tokens.join('\n'), 'utf8');
    console.log(colors.blue(`${checked_tokens.length} tokens valides à connecter.\n-------------------------------------`));

    for (const token of checked_tokens) {
        i++;
        join(token, channelId, guildId);
        console.log(colors.green(`[${i}] ${token} a rejoint le salon vocal.`));
    };
    console.log(colors.yellow(`----------------------------------\nJ'ai supprimé le(s) token(s) suivant car ils sont invalide : ${invalides}`))
}

checkTokens();
