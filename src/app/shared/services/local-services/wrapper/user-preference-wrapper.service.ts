import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { UserPreferencePayload } from "@shared/models/payload/user-preference.payload";
import { UserPreferencesViewModel } from "@shared/models/view/user-preferences.view";
import { UserPreferenceHttpService } from "@shared/services/local-services/http/user-preference-http.service";

@Injectable()
export class UserPreferenceWrapperService {
	constructor(private userPreferenceHttpService: UserPreferenceHttpService) {}

	getUserPreference(userId: string, moduleTypeId: number): Observable<UserPreferencesViewModel | null> {
		return this.userPreferenceHttpService
			.getUserPreference(userId, moduleTypeId)
			.pipe(map(response => (response ? UserPreferencesViewModel.mapFromHttpModel(response) : null)));
	}

	setUserPreference(
		userId: string,
		moduleTypeId: number,
		payload: UserPreferencePayload
	): Observable<UserPreferencePayload> {
		return this.userPreferenceHttpService
			.setUserPreference(userId, moduleTypeId, payload)
			.pipe(map(response => response));
	}
}
