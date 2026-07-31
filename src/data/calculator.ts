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
	{ id: 'price', label: 'Средний чек, ₽', value: 7400, min: 500, max: 50000, step: 100 },
	{ id: 'lossPct', label: 'Сколько обращений теряется сейчас, %', value: 12, min: 0, max: 60, step: 1 },
];

export const calculatorHint = 'Подставьте свои числа — расчёт пересчитается';
export const calculatorGridCaption = 'Неделя окон. Закрашенные — те, что закрывает автоматизация.';
export const calculatorSumCaption = 'Дополнительная выручка в месяц при ваших вводных.';
/** Подпись при потоке больше вместимости: сумма показана, но срезана
    долей вместимости — пустого экрана нет, укора тоже. */
export const calculatorCapacityCaption =
	'При таком потоке вы уже отказываете — автоматизация вернёт часть потерь, но узкое место в креслах.';
/** Вместо суммы при 0% потерь: ноль в результате не показываем никогда. */
export const calculatorNoLossNote =
	'Потерь нет — возвращать нечего. Деньги в расчёте берутся только из потерянных обращений: поставьте свой реальный процент.';
/** Появляется у поля чека, если ввели больше максимума. */
export const calculatorPriceHint =
	'Считаем средний чек по всем приёмам, не цену самой дорогой работы — держим его в пределах 50 000 ₽.';
export const calculatorFormulaLead = 'Как считаем.';
export const calculatorLoadLabel = 'Загрузка кресел:';
export const calculatorLoadLead = 'Загрузка.';
export const calculatorFormulaNote = `Ничего не подставляем от себя: все четыре числа задаёте вы. Вместимость считаем по расписанию сверху: ${calculatorSlotsPerDay} окон на кресло в день.`;
