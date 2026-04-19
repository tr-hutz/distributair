// Breadth First Search (BFS) routing
function findRoute(graph, start, end) {
  if (!graph[start] || !graph[end]) {
    console.error("Invalid node: ", start, end);
    return null;
  }

  const queue = [[start]];
  const visited = new Set();

  while (queue.length > 0) {
    const path = queue.shift();
    const node = path[path.length - 1];

    if (node === end) {
      return path;
    }

    if (!visited.has(node)) {
      visited.add(node);

      const neighbors = graph[node] || [];

      for (let neighbor of neighbors) {
        queue.push([...path, neighbor]);
      }
    }
  }

  return null;
}

export default findRoute;
