import {
  leaderboardTableMaxHeight,
  leaderboardVisibleRowCount,
} from '@leaderboard/paginationConstants';
import { useEffect, useState } from 'react';

export function useLeaderboardViewportRows(): {
  visibleRows: number;
  tableMaxHeightPx: number;
} {
  const [visibleRows, setVisibleRows] = useState(() =>
    typeof window !== 'undefined' ? leaderboardVisibleRowCount(window.innerHeight) : 7,
  );

  useEffect(() => {
    const update = () => {
      setVisibleRows(leaderboardVisibleRowCount(window.innerHeight));
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return {
    visibleRows,
    tableMaxHeightPx: leaderboardTableMaxHeight(visibleRows),
  };
}
