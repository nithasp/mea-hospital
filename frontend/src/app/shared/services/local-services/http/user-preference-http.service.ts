import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IBase } from "@shared/models/interfaces/base/IBase";
import { IUserPreference } from "@shared/models/interfaces/http/IUserPreference";
import { UserPreferencePayload } from "@shared/models/payload/user-preference.payload";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class UserPreferenceHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	getUserPreference(userId: string, moduleTypeId: number): Observable<IUserPreference> {
		return this.baseHttpService
			.get<IBase<IUserPreference>>(`users/${userId}/user-preferences/${moduleTypeId}`)
			.pipe(map(response => response.data));
	}

	setUserPreference(userId: string, moduleTypeId: number, payload: UserPreferencePayload): Observable<IUserPreference> {
		return this.baseHttpService
			.post<IBase<IUserPreference>>(`users/${userId}/user-preferences/${moduleTypeId}`, payload)
			.pipe(map(response => response.data));
	}
}
