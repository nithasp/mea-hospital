import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { ShortcutPayload, ShortcutPriorityPayload } from "@shared/models/payload/shortcut.payload";
import { SearchShortcutViewModel } from "@shared/models/view/search-shortcut.view";
import { ShortcutHttpService } from "@shared/services/local-services/http/shortcut-http.service";

@Injectable()
export class ShortcutWrapperService {
	constructor(private shortcutHttpService: ShortcutHttpService) {}

	getShortcuts(shortcutEnumId: number): Observable<SearchShortcutViewModel[]> {
		return this.shortcutHttpService
			.getShortcuts(shortcutEnumId)
			.pipe(map(response => response.items.map(item => SearchShortcutViewModel.mapFormViewModel(item))));
	}

	addShortCut(payload: ShortcutPayload): Observable<SearchShortcutViewModel | null> {
		return this.shortcutHttpService
			.addShortCut(payload)
			.pipe(map(response => (response ? SearchShortcutViewModel.mapFormViewModel(response) : null)));
	}

	deleteShortcut(shortcutId: number): Observable<boolean> {
		return this.shortcutHttpService.deleteShortCut(shortcutId);
	}

	updateShortcutPriority(payload: { items: ShortcutPriorityPayload[] }): Observable<boolean> {
		return this.shortcutHttpService.updateShortcutPriority(payload);
	}
}
