import { Observable } from "rxjs";

import { Status } from "@ui/shared-resources/computed-types/status.type";

export interface IChipSet {
	id: string | number | boolean;
	value?: any;
	value$?: Observable<string>;
	status?: Status;
	iconColor?: string;
	iconPrefix?: string;
	iconSuffix?: string;
	isClicked?: boolean;
}

export interface IChipStatus extends IChipSet {}

export interface IChipInputs extends IChipSet {}
