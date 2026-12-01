import { Observable } from "rxjs";

interface ICheckbox<T = any> {
  id: string | number;
  value?: string | number;
  thai_value?: string | number;
  label$?: Observable<string>;
  isChecked?: boolean;
  data?: T;
}

export interface IMultiLevelCheckbox<T = any, U = any> extends ICheckbox<T> {
  children: ICheckbox<U>[];
}

export interface IMultiLevelCheckboxOutput {
  parent_id: number | string; 
  parent_label?: number | string;  
  child_ids: (number | string)[];
  child_labels?: (number | string)[];
}