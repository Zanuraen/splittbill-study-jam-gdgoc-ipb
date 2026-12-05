import { useCallback, useEffect, useState } from 'react';
import { decodeBillFromShareHash } from '../core/shareCodec.ts';
import type { Bill } from '../types/bill.ts';

interface ShareSnapshotState {
  sharedBill: Bill | null;
  isCorrupted: boolean;
}

function readSnapshotFromLocation(): ShareSnapshotState {
  const hash = window.location.hash;
  const search = window.location.search;
  const hasBillParam =
    hash.startsWith('#bill=') ||
    new URLSearchParams(search).has('bill');

  if (!hasBillParam) {
    return { sharedBill: null, isCorrupted: false };
  }

  const decoded =
    decodeBillFromShareHash(hash) ?? decodeBillFromShareHash(search);
  if (!decoded) {
    return { sharedBill: null, isCorrupted: true };
  }

  return { sharedBill: decoded, isCorrupted: false };
}

export function useShareSnapshot() {
  const [snapshot, setSnapshot] = useState<ShareSnapshotState>(
    readSnapshotFromLocation,
  );

  useEffect(() => {
    const onHashChange = () => {
      setSnapshot(readSnapshotFromLocation());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const clearSnapshotUrl = useCallback(() => {
    const cleanUrl = `${window.location.pathname}`;
    window.history.replaceState(null, '', cleanUrl);
    setSnapshot({ sharedBill: null, isCorrupted: false });
  }, []);

  return {
    sharedBill: snapshot.sharedBill,
    isCorruptedShareUrl: snapshot.isCorrupted,
    clearSnapshotUrl,
  };
}
