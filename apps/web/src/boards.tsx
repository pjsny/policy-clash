import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { ENVIRONMENTS, SNAPSHOT, type Board, type Boards } from "./data";

const BoardsContext = createContext<Boards>(SNAPSHOT);

// Starts from the boards bundled at deploy, then swaps in each live board from
// /api/boards/<dir> (main on GitHub, cached at the edge) as it arrives.
export function BoardsProvider({ children }: { children: ReactNode }) {
  const [boards, setBoards] = useState<Boards>(SNAPSHOT);

  useEffect(() => {
    for (const env of ENVIRONMENTS) {
      if (!env.boardDir) continue;
      fetch(`/api/boards/${env.boardDir}`)
        .then((res) => (res.ok ? (res.json() as Promise<Board>) : null))
        .then((board) => board && setBoards((prev) => ({ ...prev, [env.id]: board })))
        .catch(() => {});
    }
  }, []);

  return <BoardsContext.Provider value={boards}>{children}</BoardsContext.Provider>;
}

export const useBoards = () => useContext(BoardsContext);
