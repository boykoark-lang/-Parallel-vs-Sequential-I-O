const http = require('http');
const fs = require('fs').promises; // Працюємо через проміси для Promise.all
const path = require('path');

const port = process.argv[2] || 3000;

const server = http.createServer(async (req, res) => {
    // Обробляємо метод GET та ендпоінт /parallel
    if (req.method === 'GET' && req.url === '/parallel') {
        const startTime = Date.now();

        try {
            const fileA = path.join(__dirname, 'a.txt');
            const fileB = path.join(__dirname, 'b.txt');
            const fileC = path.join(__dirname, 'c.txt');

            // ПАРАЛЕЛЕНЕ читання: запускаємо всі readFile одночасно.
            // Promise.all чекає, поки виконаються ВСІ проміси, і повертає масив результатів.
            const [contentA, contentB, contentC] = await Promise.all([
                fs.readFile(fileA, 'utf8'),
                fs.readFile(fileB, 'utf8'),
                fs.readFile(fileC, 'utf8')
            ]);

            // Об'єднуємо результати з масиву, очищаючи від зайвих пробілів (.trim())
            const combined = contentA.trim() + contentB.trim() + contentC.trim();
            const elapsedMs = Date.now() - startTime;

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                combined: combined,
                elapsedMs: elapsedMs
            }));

        } catch (error) {
            // Якщо хоч один файл пошкоджено або видалено — Promise.all викличе помилку, повертаємо 500
            res.writeHead(500, { 'Content-Type': 'text/plain' });
            res.end('Internal Server Error');
        }
    } else {
        // ЕДЖ-КЕЙС: Невідомі маршрути або неправильні методи -> повертаємо статус 404 (НЕ 200)
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
    }
});

server.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});