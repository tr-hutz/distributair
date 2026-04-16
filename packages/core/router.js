// Simple graph routing (BFS)
function findRoute(graph, start, end) {
  const queue = [[start]];
  const visited = new Set();

  while (queue.length) {
    const path = queue.shift();
    const node = path[path.length - 1];

    if (node === end) {
      return path;
    }

    if (visited.has(node)) {
      continue;
    }

    visited.add(node);

    for (let neighbor of graph[node] || []) {
      queue.push([...path, neighbor]);
    }
  }

  return null;
}

export default findRoute;
