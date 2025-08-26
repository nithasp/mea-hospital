import { Observable } from "rxjs";

import { Status } from "@ui/shared-resources/computed-types/status.type";

import { SnackbarActionLayoutEnum } from "./snackbar.enum";

export type SnackbarActionLayout = keyof typeof SnackbarActionLayoutEnum;

export class SnackbarAction {
	title$: Observable<string>;
	dismiss?: boolean = true;
	btnClass?: string = "";
	callbackFn: () => any;
}

export class SnackbarData {
	message?: string;
	message$?: Observable<string>;
	status?: Status = "none";
	icon?: string;
	actionLayout?: SnackbarActionLayout = "inline";
	actions?: SnackbarAction[] = [];
	isAlert?: boolean = false;
	duration?: number;
	hideXClose?: boolean = false;

	constructor(message?: string) {
		this.message = message;
	}

	static getSnackBarWithStatus(message: string, status?: Status, icon?: string): SnackbarData {
		const data = new SnackbarData(message);
		data.status = status;
		data.icon = icon;

		return data;
	}

	static getAlertSnackbar(): SnackbarData {
		const data = new SnackbarData();
		data.actionLayout = "row";
		data.isAlert = true;
		return data;
	}
}
