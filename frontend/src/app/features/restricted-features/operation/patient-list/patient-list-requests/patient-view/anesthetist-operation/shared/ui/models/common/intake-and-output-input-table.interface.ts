export interface IIntakeAndOutputInputTable<T> {
	getIntakeFormValue(): T;
	getOutputFormValue(): T;
	addTimeSlot(): void;
}
