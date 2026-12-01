export interface IFixedRowColumnInputTable <T>{
	getFormValue(): T;
  addColumn(): void;
  addRow(): void;
}
