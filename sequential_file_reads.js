const http = require('http');
const fs = require('fs').promises; // Використовуємо .promises для зручного async/await
const path = require('path');

const port = process.argv[2] || 3000;

const server = http.createServer(async (req, res) => {
    // Обробляємо строго GET та ендпоінт /sequential
    if (req.method === 'GET' && req.url === '/sequential') {
        // Фіксуємо час початку операції
        const startTime = Date.now();

        try {
            // Визначаємо шляхи до файлів
            const fileA = path.join(__dirname, 'a.txt');
            const fileB = path.join(__dirname, 'b.txt');
            const fileC = path.join(__dirname, 'c.txt');

            // ПОСЛІДОВНЕ читання: чекаємо кожен файл по черзі через await
            const contentA = await fs.readFile(fileA, 'utf8');
            const contentB = await fs.readFile(fileB, 'utf8');
            const contentC = await fs.readFile(fileC, 'utf8');

            // Об'єднуємо вміст файлів (видаляємо зайві пробіли/переноси рядків через .trim())
            const combined = contentA.trim() + contentB.trim() + contentC.trim();

            // Рахуємо, скільки мілісекунд пройшло
            const elapsedMs = Date.now() - startTime;

            // Віддаємо успішну відповідь
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                combined: combined,
                elapsedMs: elapsedMs
            }));

        } catch (error) {
            // Якщо якогось файлу немає або сталася помилка — віддаємо 500
            res.writeHead(500, { 'Content-Type': 'text/plain' });
            res.end('Internal Server Error: Missing or corrupted files');
        }
    } else {
        // ЕДЖ-КЕЙС: Невідомі роути або неправильний метод повертають НЕ 200 (наприклад, 404)
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
    }
});

server.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});