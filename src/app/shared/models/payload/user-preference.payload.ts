import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { UserPreferencesViewModel } from "@shared/models/view/user-preferences.view";

export class UserPreferencePayload {
	idInt: number;
	preferences: string;
	userIdUlid: string;
	moduleType: IMasterData;

	static mapFromViewModel(viewData: UserPreferencesViewModel): UserPreferencePayload {
		let payload = new UserPreferencePayload();
		payload.idInt = viewData.idInt;
		payload.userIdUlid = viewData.userIdUlid;
		payload.moduleType = viewData.moduleType;
		payload.preferences = JSON.stringify(viewData.preferences);
		return payload;
	}
}
