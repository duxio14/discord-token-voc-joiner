const WebSocket = require('ws');
const fetch = require('node-fetch');

module.exports.join = (token, channelId, guildId) => {

    async function getGateway() {
        const res = await fetch('https://discord.com/api/v10/gateway', {
            headers: { Authorization: `${token}` }
        });
        const data = await res.json();
        return data.url;
    }

    async function connect() {
        const gateway = await getGateway();
        const ws = new WebSocket(`${gateway}/?v=10&encoding=json`);

        let heartbeatInterval;

        ws.on('open', () => {
            ws.send(JSON.stringify({
                op: 2,
                d: {
                    token,
                    intents: 32768,
                    properties: { $os: 'linux', $browser: 'my_library', $device: 'my_library' }
                }
            }));
        });

        ws.on('message', (msg) => {

            const payload = JSON.parse(msg);
            const { t, op, d, s } = payload;

            if (t === 'READY') {

                ws.send(JSON.stringify({
                    op: 4,
                    d: { guild_id: guildId, channel_id: channelId, self_mute: false, self_deaf: false }
                }));
            }

            if (op === 10) {
                const interval = d.heartbeat_interval;
                heartbeatInterval = setInterval(() => {
                    ws.send(JSON.stringify({ op: 1, d: s || null }));
                }, interval);
            }
        });

        ws.on('close', () => {
            clearInterval(heartbeatInterval);
            setTimeout(connect, 5000);
        });

        ws.on('error', (err) => console.error('Erreur WebSocket :', err));
    }

    connect();
};

module.exports.check = async (token) => {
    try {
        const response = await fetch('https://discord.com/api/v10/users/@me', {
            headers: {
                'Authorization': token,
                'Content-Type': 'application/json'
            }
        });

        if (response.status === 200) {
            return {
                valid: true,
            };
        }

        return { valid: false };

    } catch (error) {
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
            return { valid: false, reason: 'Token invalide ou expiré' };
        }

        return { valid: false, reason: error.message };
    }
}