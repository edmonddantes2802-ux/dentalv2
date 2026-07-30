/**
 * Данные виджета живой записи в секции «Как пациент записывается сам».
 * Правится руками без разработчика.
 */

export interface ServiceOption {
	id: string;
	label: string;
	/** Длительность приёма, минут — определяет, сколько часовых окон подряд нужно */
	duration: number;
}

export const services: ServiceOption[] = [
	{ id: 'clean', label: 'Чистка', duration: 40 },
	{ id: 'exam', label: 'Осмотр', duration: 20 },
	{ id: 'treat', label: 'Лечение', duration: 60 },
	{ id: 'implant', label: 'Имплантация', duration: 90 },
];

export const widgetHeading = 'Или запишитесь прямо здесь';
export const widgetEmptyNote = 'Свободных окон под эту длительность сейчас нет.';
export const widgetResetLabel = 'Сбросить демо';
export const widgetHintNote = 'Выберите окно — запись появится в расписании и в ленте.';
