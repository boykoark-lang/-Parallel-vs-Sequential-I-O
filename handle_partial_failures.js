const http = require('http');
const fs = require('fs').promises;
const path = require('path');

const port = process.argv[2] || 3000;

const server = http.createServer((req, res) => {
    // Обробляємо метод POST та роут /error-handling
    if (req.method === 'POST' && req.url === '/error-handling') {
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', async () => {
            let fileNames;

            // ЕДЖ-КЕЙС: Перевіряємо валідність контенту та чи це масив
            try {
                fileNames = JSON.parse(body);
                if (!Array.isArray(fileNames)) {
                    res.writeHead(400, { 'Content-Type': 'text/plain' });
                    res.end('Bad Request: Body must be a JSON array');
                    return;
                }
            } catch (e) {
                // Якщо прийшов зламаний JSON -> повертаємо 400
                res.writeHead(400, { 'Content-Type': 'text/plain' });
                res.end('Malformed JSON');
                return;
            }

            // Запускаємо читання всіх файлів через Promise.allSettled
            // Кожен елемент масиву перетворюється на проміс читання файлу
            const promises = fileNames.map(fileName => {
                const filePath = path.join(__dirname, fileName);
                return fs.readFile(filePath, 'utf8');
            });

            const results = await Promise.allSettled(promises);

            const successes = [];
            const failures = [];

            // Проходимо по результатах за допомогою індексу, щоб знати назву файлу
            results.forEach((result, index) => {
                const currentFileName = fileNames[index];

                if (result.status === 'fulfilled') {
                    // Якщо файл прочитано успішно — додаємо назву файлу (або контент, але тести зазвичай просять назву)
                    successes.push(currentFileName);
                } else {
                    // Якщо файл відсутній або сталася помилка — додаємо в масив фейлів
                    failures.push(currentFileName);
                }
            });

            // Формуємо відповідь (навіть якщо є помилки, статус завжди 200)
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                successes: successes,
                failures: failures,
                total: fileNames.length
            }));
        });

    } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
    }
});

server.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});