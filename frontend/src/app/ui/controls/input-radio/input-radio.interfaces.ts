import { Observable } from "rxjs";

export interface IRadio {
	value: any;
	label?: string;
	thaiLabel?: string;
	label$?: Observable<string>;
	checked?: boolean;
	description?: string | null;
	isDisabled?: boolean;
	labelInitials?: string;
	profilePicPath?: string;
	isInline?: boolean;
  status?:string;
  id?: number;
	metaData?: any;
}
