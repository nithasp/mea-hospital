import { BehaviorSubject } from "rxjs";

import { Injectable } from "@angular/core";

@Injectable({ providedIn: "root" })
export class InventoryMasterInventoryItemStateService {
	public _inventoryItemId$ = new BehaviorSubject<number | null>(null);
	public _inventoryItemType$ = new BehaviorSubject<string | null>(null);
	public _inventoryItemMode$ = new BehaviorSubject<string | null>(null);

	get inventoryItemId(): number {
		if (this._inventoryItemId$.value) {
			return this._inventoryItemId$.value;
		}
		return 0;
	}

	get inventoryItemType(): string {
		if (this._inventoryItemType$.value) {
			return this._inventoryItemType$.value;
		}
		return "";
	}

	get inventoryItemMode(): string {
		if (this._inventoryItemMode$.value) {
			return this._inventoryItemMode$.value;
		}
		return "";
	}

	setInventoryItemId(itemId: number) {
		if (this.inventoryItemId !== itemId) {
			this._inventoryItemId$.next(itemId);
		}
	}

	setInventoryItemType(itemType: string) {
		if (this.inventoryItemType !== itemType) {
			this._inventoryItemType$.next(itemType);
		}
	}

	setInventoryItemMode(mode: string | null) {
		if (this.inventoryItemMode !== mode) {
			this._inventoryItemMode$.next(mode);
		}
	}
}
