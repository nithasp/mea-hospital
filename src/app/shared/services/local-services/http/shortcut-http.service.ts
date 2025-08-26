import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IActionStatus, IBase, IPageableData } from "@shared/models/interfaces/base/IBase";
import { IShortcut } from "@shared/models/interfaces/http/IShortcut";
import { ShortcutPayload, ShortcutPriorityPayload } from "@shared/models/payload/shortcut.payload";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class ShortcutHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	getShortcuts(shortcutEnumId: number): Observable<IPageableData<IShortcut>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IShortcut>>>(`shortcuts/${shortcutEnumId}`)
			.pipe(map(response => response?.data));
	}

	addShortCut(payload: ShortcutPayload): Observable<IShortcut> {
		return this.baseHttpService.post<IBase<IShortcut>>(`shortcut`, payload).pipe(map(response => response.data));
	}

	deleteShortCut(shortcutId: number): Observable<boolean> {
		return this.baseHttpService
			.delete<IBase<IActionStatus>>(`shortcut/${shortcutId}`)
			.pipe(map(response => !!response.data?.status));
	}

	updateShortcutPriority(payload: { items: ShortcutPriorityPayload[] }): Observable<boolean> {
		return this.baseHttpService
			.post<IBase<IActionStatus>>(`shortcuts/update-priority`, payload)
			.pipe(map(response => response?.data?.status));
	}
}
