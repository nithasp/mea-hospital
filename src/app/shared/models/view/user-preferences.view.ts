import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPreference, IUserPreference } from "@shared/models/interfaces/http/IUserPreference";

export class UserPreferencesViewModel {
	idInt: number;
	preferences: Array<IPreference>;
	userIdUlid: string;
	moduleType: IMasterData;

	static mapFromHttpModel(httpData: IUserPreference): UserPreferencesViewModel {
		const viewData = new UserPreferencesViewModel();
		viewData.idInt = httpData.idInt;
		viewData.userIdUlid = httpData.userIdUlid;
		viewData.moduleType = httpData.moduleType;
		const preferences = JSON.parse(JSON.stringify(httpData.preferences)) as IPreference[];
		viewData.preferences = Array.isArray(preferences)
			? preferences.map(item => PreferenceViewModel.mapFromHttpModel(item))
			: [];
		return viewData;
	}
}

export class PreferenceViewModel {
	isChecked?: boolean;
	fieldTitle: string;
	sortingIndex: number;

	static mapFromHttpModel(httpData: IPreference): PreferenceViewModel {
		const viewModel = new PreferenceViewModel();
		viewModel.isChecked = httpData.isChecked;
		viewModel.fieldTitle = httpData.fieldTitle;
		viewModel.sortingIndex = httpData.sortingIndex;
		return viewModel;
	}
}
