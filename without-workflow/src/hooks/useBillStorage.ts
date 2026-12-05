import { useCallback, useEffect, useState } from 'react';
import { validateAndSanitizeBill } from '../core/shareCodec.ts';
import { createEmptyBill } from '../data/sampleBill.ts';
import type { Bill } from '../types/bill.ts';

const STORAGE_KEY_BILLS = 'patungan.bills.v1';
const STORAGE_KEY_ACTIVE_ID = 'patungan.activeBillId.v1';
const MAX_HISTORY_BILLS = 30;

interface StorageState {
  bills: Bill[];
  activeBillId: string;
}

function loadInitialStorage(): StorageState {
  try {
    const rawBills = window.localStorage.getItem(STORAGE_KEY_BILLS);
    const rawActiveId = window.localStorage.getItem(STORAGE_KEY_ACTIVE_ID);

    if (rawBills) {
      const parsed: unknown = JSON.parse(rawBills);
      if (Array.isArray(parsed)) {
        const validBills = parsed
          .map((item) => validateAndSanitizeBill(item))
          .filter((b): b is Bill => b !== null);

        if (validBills.length > 0) {
          const matchedActive = validBills.find((b) => b.id === rawActiveId);
          return {
            bills: validBills,
            activeBillId: matchedActive ? matchedActive.id : validBills[0].id,
          };
        }
      }
    }
  } catch {
    // Graceful fallback if localStorage is unavailable or corrupted
  }

  const initial = createEmptyBill();
  return {
    bills: [initial],
    activeBillId: initial.id,
  };
}

export function useBillStorage() {
  const [state, setState] = useState<StorageState>(loadInitialStorage);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY_BILLS,
        JSON.stringify(state.bills.slice(0, MAX_HISTORY_BILLS)),
      );
      window.localStorage.setItem(STORAGE_KEY_ACTIVE_ID, state.activeBillId);
    } catch {
      // Ignore quota exceeded / privacy mode write errors gracefully
    }
  }, [state]);

  const activeBill =
    state.bills.find((b) => b.id === state.activeBillId) ?? state.bills[0];

  const updateActiveBill = useCallback((updater: (prev: Bill) => Bill) => {
    setState((prev) => {
      const idx = prev.bills.findIndex((b) => b.id === prev.activeBillId);
      const current = idx >= 0 ? prev.bills[idx] : prev.bills[0];
      if (!current) return prev;

      const updated: Bill = {
        ...updater(current),
        updatedAt: new Date().toISOString(),
      };
      const nextBills = [...prev.bills];
      if (idx >= 0) {
        nextBills[idx] = updated;
      } else {
        nextBills.unshift(updated);
      }
      return { ...prev, bills: nextBills };
    });
  }, []);

  const insertAndActivateBill = useCallback((newBill: Bill) => {
    setState((prev) => ({
      bills: [newBill, ...prev.bills.filter((b) => b.id !== newBill.id)].slice(
        0,
        MAX_HISTORY_BILLS,
      ),
      activeBillId: newBill.id,
    }));
  }, []);

  const selectBill = useCallback((billId: string) => {
    setState((prev) => {
      if (!prev.bills.some((b) => b.id === billId)) return prev;
      return { ...prev, activeBillId: billId };
    });
  }, []);

  const deleteBill = useCallback((billId: string) => {
    setState((prev) => {
      const remaining = prev.bills.filter((b) => b.id !== billId);
      if (remaining.length === 0) {
        const fresh = createEmptyBill();
        return { bills: [fresh], activeBillId: fresh.id };
      }
      const nextActive =
        prev.activeBillId === billId ? remaining[0].id : prev.activeBillId;
      return { bills: remaining, activeBillId: nextActive };
    });
  }, []);

  return {
    bills: state.bills,
    activeBill,
    updateActiveBill,
    insertAndActivateBill,
    selectBill,
    deleteBill,
  };
}
