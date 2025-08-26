import { BehaviorSubject } from "rxjs";

import { Injectable } from "@angular/core";
import { Router } from "@angular/router";

@Injectable({ providedIn: "root" })
export class InventoryMasterOtherSetupStateService {
	public _isSaveTriggered$ = new BehaviorSubject<boolean>(false);
	public _updatedAtInfo$ = new BehaviorSubject<{ at: string; by: string }>({ at: "", by: "" });

	constructor(private router: Router) {}

	get isSaveTriggered(): boolean {
		return this._isSaveTriggered$.value;
	}

	get updatedAtInfo(): { at: string; by: string } {
		return this._updatedAtInfo$.value;
	}

	setSaveTriggered(isSaveTriggered: boolean) {
		this._isSaveTriggered$.next(isSaveTriggered);
	}

	setUpdatedAtInfo(info: { at: string; by: string }) {
		this._updatedAtInfo$.next(info);
	}

	resetState() {
		this.setSaveTriggered(false);
    this.setUpdatedAtInfo({ at: "", by: "" });
	}
}
