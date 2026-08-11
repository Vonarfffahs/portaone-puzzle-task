import { readFile } from "node:fs/promises";

async function readPuzzlesFile() {
  try {
    const data = await readFile("source.txt", "utf8");

    const puzzles = data
      .split(/\r?\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    return puzzles;
  } catch (error) {
    console.error("Error reading file:", error.message);
  }
}

function separateFirstAndLastTwoDigits(puzzles) {
  let separatedPuzzles = {
    startsWith: {},
    endsWith: {},
  };

  puzzles.forEach((puzzle) => {
    const firstTwoDigits = puzzle.slice(0, 2);
    const lastTwoDigits = puzzle.slice(-2);

    if (!separatedPuzzles.startsWith[firstTwoDigits]) {
      separatedPuzzles.startsWith[firstTwoDigits] = [];
    }
    separatedPuzzles.startsWith[firstTwoDigits].push(puzzle);

    if (!separatedPuzzles.endsWith[lastTwoDigits]) {
      separatedPuzzles.endsWith[lastTwoDigits] = [];
    }
    separatedPuzzles.endsWith[lastTwoDigits].push(puzzle);
  });

  return separatedPuzzles;
}

function findLongestPuzzle(separatedPuzzles, currentPuzzle, currentPath, visited, result) {
  const nextPrefix = currentPuzzle.slice(-2);
  const candidates = separatedPuzzles.startsWith[nextPrefix] || [];
  let isDeadEnd = true;

  for (const nextPuzzle of candidates) {
    if (!visited.has(nextPuzzle)) {
      isDeadEnd = false;

      visited.add(nextPuzzle);
      currentPath.push(nextPuzzle);

      findLongestPuzzle(separatedPuzzles, nextPuzzle, currentPath, visited, result);

      currentPath.pop();
      visited.delete(nextPuzzle);
    }
  }

  if (isDeadEnd) {
    if (currentPath.length > result.longestPath.length) {
      result.longestPath = [...currentPath];
    }
  }
}

async function main() {
  const puzzles = await readPuzzlesFile();
  if (puzzles.length === 0) return;

  const separatedPuzzles = separateFirstAndLastTwoDigits(puzzles);

  let result = { longestPath: [] };

  puzzles.forEach((startPuzzle) => {
    const visited = new Set([startPuzzle]);
    findLongestPuzzle(separatedPuzzles, startPuzzle, [startPuzzle], visited, result);
  });

  const longestPuzzleLength = result.longestPath.length;

  if (result.longestPath.length > 0) {
    let combinedPuzzle = result.longestPath[0];

    for (let i = 1; i < result.longestPath.length; i++) {
      combinedPuzzle += result.longestPath[i].slice(2);
    }

    console.log(`Length of the longest puzzle: ${longestPuzzleLength}`);
    console.log(`Longest puzzle: ${combinedPuzzle}`);
    console.log(`Symbol length: ${combinedPuzzle.length}`);
  } else {
    console.error("Cannot build any puzzle");
  }
}

main();
