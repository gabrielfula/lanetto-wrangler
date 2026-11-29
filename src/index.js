const ALLOWED_ORIGINS = ['https://www.lanettofitness.com.br'];

export default {
	async fetch(request, env) {
		const origin = request.headers.get('Origin');

		if (request.method === 'OPTIONS') {
			return cors(origin, new Response(null, { status: 204 }));
		}

		if (request.method !== 'POST') {
			return new Response('Método não permitido', { status: 405 });
		}

		if (!ALLOWED_ORIGINS.includes(origin)) {
			return new Response('Origem não permitida', { status: 403 });
		}

		if (request.headers.get('X-Notify-Token') !== env.NOTIFY_TOKEN) {
			return new Response('Não autorizado', { status: 401 });
		}

		const text = `👀 Alguém entrou na landing page\n🕒 ${new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}\n🌐 ${request.headers.get('user-agent') ?? 'desconhecido'}`;

		await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text }),
		});

		return cors(
			origin,
			new Response(JSON.stringify({ ok: true }), {
				headers: { 'Content-Type': 'application/json' },
			}),
		);
	},
};

function cors(origin, response) {
	const headers = new Headers(response.headers);
	if (ALLOWED_ORIGINS.includes(origin)) {
		headers.set('Access-Control-Allow-Origin', origin);
	}
	headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
	headers.set('Access-Control-Allow-Headers', 'Content-Type, X-Notify-Token');
	return new Response(response.body, { status: response.status, headers });
}
