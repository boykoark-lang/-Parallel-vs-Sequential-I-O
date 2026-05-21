const http = require('http');
const crypto = require('crypto');

const port = process.argv[2] || 3000;

// Функція-обгортка для створення одного важкого криптографічного завдання
function runHeavyCryptoTask() {
    return new Promise((resolve, reject) => {
        // Обираємо достатню кількість ітерацій (наприклад, 100,000), щоб навантажити процесор
        crypto.pbkdf2('secret-password', 'salt-string', 100000, 64, 'sha512', (err, derivedKey) => {
            if (err) return reject(err);
            resolve();
        });
    });
}

const server = http.createServer(async (req, res) => {
    // Обробляємо строго метод GET та ендпоінт /threadpool-limit
    if (req.method === 'GET' && req.url === '/threadpool-limit') {
        const startTime = Date.now();

        try {
            // Створюємо масив, що містить точно 8 важких асинхронних тасок
            const tasks = [];
            for (let i = 0; i < 8; i++) {
                tasks.push(runHeavyCryptoTask());
            }

            // Запускаємо всі 8 тасок паралельно (вони почнуть змагатися за 4 потоки лібув)
            await Promise.all(tasks);

            const durationMs = Date.now() - startTime;

            // Повертаємо результат
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                tasks: 8,
                durationMs: durationMs
            }));

        } catch (error) {
            res.writeHead(500, { 'Content-Type': 'text/plain' });
            res.end('Internal Server Error');
        }
    } else {
        // ЕДЖ-КЕЙС: Будь-які ліві маршрути чи неправильні методи повертають НЕ 200
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
    }
});

server.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});