/**
 * Данные секции «09:00 — Как пациент записывается сам»:
 * диалог в Telegram и хронометраж рядом с ним.
 * Правится руками без разработчика.
 */

export interface ChatHeader {
	/** Буква в круглом аватаре */
	initial: string;
	name: string;
	status: string;
}

export type ChatItem =
	| { type: 'message'; from: 'user' | 'bot'; text: string }
	| { type: 'chips'; options: { label: string; picked?: boolean }[] };

export interface FlowStep {
	/** Метка слева: время от обращения или событие */
	mark: string;
	title: string;
	detail: string;
}

export const chatHeader: ChatHeader = {
	initial: 'П',
	name: 'Клиника ПРАКТИКА',
	status: 'бот · онлайн',
};

export const chatItems: ChatItem[] = [
	{ type: 'message', from: 'user', text: 'Здравствуйте, хочу на чистку' },
	{ type: 'message', from: 'bot', text: 'Чистка занимает 40 минут. Ближайшие окна:' },
	{
		type: 'chips',
		options: [
			{ label: 'Чт 10:00' },
			{ label: 'Чт 15:30', picked: true },
			{ label: 'Пт 09:00' },
		],
	},
	{
		type: 'message',
		from: 'bot',
		text: 'Записал: четверг, 15:30, кресло 2, гигиенист Полина. Напомню за сутки и за два часа.',
	},
	{ type: 'message', from: 'user', text: 'Спасибо' },
];

export const bookingFlow: FlowStep[] = [
	{ mark: '00:08', title: 'Бот ответил', detail: 'Днём, ночью, в выходной — одинаково' },
	{ mark: '00:40', title: 'Окна подобраны', detail: 'С учётом кресла, врача и длительности' },
	{ mark: '01:10', title: 'Приём в расписании', detail: 'Попал в CRM без участия администратора' },
	{ mark: '−24 ч', title: 'Напоминание', detail: 'Пациент подтверждает одной кнопкой' },
	{ mark: 'Отмена', title: 'Окно ушло в лист ожидания', detail: 'Предложено следующему, кто ждал' },
];
