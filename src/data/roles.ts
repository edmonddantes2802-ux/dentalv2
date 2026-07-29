/**
 * Данные секции «13:00 — что меняется для каждого» (вкладки Владелец /
 * Управляющий / Администратор) и экрана пульта управления внутри
 * вкладки «Владелец». Правится руками без разработчика.
 */

export interface RoleMetric {
	/** Крупное число или короткая формулировка результата */
	label: string;
	detail: string;
}

export interface RoleTab {
	key: string;
	label: string;
	heading: string;
	metrics: RoleMetric[];
}

export const roleTabs: RoleTab[] = [
	{
		key: 'owner',
		label: 'Владелец',
		heading: 'Видно, где деньги, без сведения таблиц',
		metrics: [
			{ label: '+752 000 ₽', detail: 'в месяц за счёт закрытых окон' },
			{ label: '8:00 каждый день', detail: 'отчёт по загрузке кресел в Telegram' },
			{ label: 'Без найма', detail: 'рост записи не требует второго администратора' },
		],
	},
	{
		key: 'manager',
		label: 'Управляющий',
		heading: 'Расписание сходится само',
		metrics: [
			{ label: '−2,5 часа', detail: 'в день не уходит на переносы и обзвон' },
			{ label: 'Один экран', detail: 'все кресла и врачи в общем расписании' },
			{ label: 'Ноль потерь', detail: 'отменённое окно уходит в лист ожидания сразу' },
		],
	},
	{
		key: 'admin',
		label: 'Администратор',
		heading: 'Стойка перестаёт быть колл-центром',
		metrics: [
			{ label: 'Бот', detail: 'берёт запись, перенос и напоминания' },
			{ label: 'Только люди', detail: 'остаётся встреча пациента и касса' },
			{ label: 'Без «перезвоню»', detail: 'очередь у стойки не блокирует запись' },
		],
	},
];

export interface DashboardMetric {
	label: string;
	value: string;
}

/** Экран пульта управления внутри вкладки «Владелец»: 4 метрики + та же сетка расписания. */
export const ownerDashboardMetrics: DashboardMetric[] = [
	{ label: 'Загрузка кресел', value: '75%' },
	{ label: 'Выручка за вчера', value: '298 400 ₽' },
	{ label: 'Неявки', value: '1 из 12' },
	{ label: 'Обращения', value: '34' },
];

export const ownerDashboardNote =
	'Демо-данные: цифры смоделированы, не выручка реальной клиники.';
