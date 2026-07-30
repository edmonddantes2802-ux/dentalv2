/**
 * Данные секции «18:00 — расчёт». Правится руками без разработчика.
 * Значения по умолчанию используются и для серверного рендера примера
 * расчёта (без JS), и как стартовые value полей.
 *
 * Число окон в дне берётся из данных расписания первого экрана — та же
 * сетка, которую посетитель видит сверху. Импорт живёт только на сборке:
 * клиентский скрипт калькулятора этот файл не тянет.
 */
import { heroSchedule } from './schedule';

/** Окон на кресло в день — вместимость считается по расписанию сверху */
export const calculatorSlotsPerDay = heroSchedule.times.length;

export interface CalculatorField {
	id: string;
	label: string;
	value: number;
	min: number;
	max?: number;
	step: number;
}

export const calculatorFields: CalculatorField[] = [
	{ id: 'chairs', label: 'Кресел в клинике', value: 4, min: 1, max: 20, step: 1 },
	{ id: 'requests', label: 'Обращений в день', value: 34, min: 1, max: 300, step: 1 },
	{ id: 'price', label: 'Средний чек, ₽', value: 7400, min: 500, step: 100 },
	{ id: 'lossPct', label: 'Сколько обращений теряется сейчас, %', value: 12, min: 0, max: 60, step: 1 },
];

export const calculatorHint = 'Подставьте свои числа — расчёт пересчитается';
export const calculatorGridCaption = 'Неделя окон. Закрашенные — те, что закрывает автоматизация.';
export const calculatorSumCaption = 'Дополнительная выручка в месяц при ваших вводных.';
export const calculatorCapacityCaption =
	'Упираетесь в вместимость: кресла закрывают не все потерянные обращения — дело уже не только в записи.';
export const calculatorFormulaLead = 'Как считаем.';
export const calculatorLoadLabel = 'Загрузка кресел:';
export const calculatorLoadLead = 'Загрузка.';
export const calculatorFormulaNote = `Ничего не подставляем от себя: все четыре числа задаёте вы. Вместимость считаем по расписанию сверху: ${calculatorSlotsPerDay} окон на кресло в день.`;
