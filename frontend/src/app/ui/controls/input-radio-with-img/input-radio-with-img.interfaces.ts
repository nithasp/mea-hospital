import { Observable } from "rxjs";

export interface IRadioWithImage {
	value: any;
	label?: string;
	thaiLabel?: string;
	label$?: Observable<string>;
	checked?: boolean;
	description?: string | null;
	isDisabled?: boolean;
	labelInitials?: string;
	profilePicPath?: string;
	img?: string;
}
