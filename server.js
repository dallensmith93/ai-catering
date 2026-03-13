const http = require("http");
const fs = require("fs");
const path = require("path");

const createManagerAgent = require("./agents/managerAgent");
const events = require("./data/events.json");
const menu = require("./data/menu.json");
const staff = require("./data/staff.json");

const publicDir = path.join(__dirname, "public");
const port = Number(process.env.PORT || 3000);

function getContentType(filePath) {
  const extension = path.extname(filePath).toLowerCase();

  return (
    {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".js": "application/javascript; charset=utf-8",
      ".json": "application/json; charset=utf-8",
      ".svg": "image/svg+xml",
    }[extension] || "application/octet-stream"
  );
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(payload, null, 2));
}

function serveStatic(requestPath, response) {
  const normalizedPath = requestPath === "/" ? "index.html" : requestPath.replace(/^\/+/, "");
  const filePath = path.resolve(publicDir, normalizedPath);

  if (!filePath.startsWith(publicDir)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(404);
      response.end("Not found");
      return;
    }

    response.writeHead(200, { "Content-Type": getContentType(filePath) });
    response.end(content);
  });
}

const server = http.createServer((request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);

  if (url.pathname === "/api/dashboard") {
    const manager = createManagerAgent({ events, menu, staff });
    sendJson(response, 200, manager);
    return;
  }

  serveStatic(url.pathname, response);
});

server.listen(port, () => {
  console.log(`AI Catering Business Manager running at http://localhost:${port}`);
});
