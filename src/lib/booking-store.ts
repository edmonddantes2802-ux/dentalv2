/**
 * Минимальный общий store живой записи. Единственное место, где живёт
 * логика «подходит ли услуга по длительности» и мутация свободных окон —
 * виджет, ScheduleBoard и лента 10:00 её не дублируют, а реагируют на
 * события `practika:booked` / `practika:reset`.
 *
 * Импортируется и из клиентского скрипта (реальная запись), и из
 * Astro-фронтматтера при сборке (только чистые функции — book()/reset()
 * трогают window и на сборке никогда не вызываются).
 */
import { heroSchedule } from '../data/schedule';

const SLOT_MINUTES = 60;

export function slotsNeeded(durationMin: number): number {
	return Math.ceil(durationMin / SLOT_MINUTES);
}

let freeSlots: [number, number][] = heroSchedule.freeSlots.map(([r, c]) => [r, c] as [number, number]);
const initialFreeSlots = freeSlots.map((s) => [...s] as [number, number]);

export function isFree(row: number, col: number): boolean {
	return freeSlots.some(([r, c]) => r === row && c === col);
}

export function fitsAt(row: number, col: number, durationMin: number): boolean {
	const need = slotsNeeded(durationMin);
	if (row + need > heroSchedule.times.length) return false;
	for (let i = 0; i < need; i++) {
		if (!isFree(row + i, col)) return false;
	}
	return true;
}

export function availableSlots(durationMin: number): { row: number; col: number }[] {
	const out: { row: number; col: number }[] = [];
	for (let row = 0; row < heroSchedule.times.length; row++) {
		for (let col = 0; col < heroSchedule.chairs; col++) {
			if (fitsAt(row, col, durationMin)) out.push({ row, col });
		}
	}
	return out;
}

export interface BookingDetail {
	row: number;
	col: number;
	chair: number;
	time: string;
	serviceLabel: string;
	slots: [number, number][];
}

export function book(row: number, col: number, durationMin: number, serviceLabel: string): BookingDetail | null {
	if (!fitsAt(row, col, durationMin)) return null;
	const need = slotsNeeded(durationMin);
	const consumed: [number, number][] = [];
	for (let i = 0; i < need; i++) consumed.push([row + i, col]);
	freeSlots = freeSlots.filter(([r, c]) => !consumed.some(([cr, cc]) => cr === r && cc === c));

	const detail: BookingDetail = {
		row,
		col,
		chair: col + 1,
		time: heroSchedule.times[row],
		serviceLabel,
		slots: consumed,
	};
	window.dispatchEvent(new CustomEvent<BookingDetail>('practika:booked', { detail }));
	return detail;
}

export function reset(): void {
	freeSlots = initialFreeSlots.map((s) => [...s] as [number, number]);
	window.dispatchEvent(new CustomEvent('practika:reset'));
}
