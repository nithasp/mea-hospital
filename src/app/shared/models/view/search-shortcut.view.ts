import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { IShortcut } from "@shared/models/interfaces/http/IShortcut";

export class SearchShortcutViewModel {
	idInt: number;
	title: string;
	actualText: string;
	shortcutFunctionality: IMasterData;
	shortcutFunctionalityId: number;
	shortcutFunctionalityValue: string;
	recordedAt: string;
	recordedById: string;
	recordedBy: IRecordedBy;
	recordVersion: number;
	priority: number;

	static mapFormViewModel(httpData: IShortcut) {
		const viewModel = new SearchShortcutViewModel();
		viewModel.idInt = httpData.idInt;
		viewModel.title = httpData.title;
		viewModel.priority = httpData.priority;
		viewModel.actualText = httpData.actualText;
		viewModel.shortcutFunctionality = httpData.shortcutFunctionality;
		viewModel.shortcutFunctionalityId = httpData.shortcutFunctionality?.idInt;
		viewModel.shortcutFunctionalityValue = httpData.shortcutFunctionality?.label;
		viewModel.recordedAt = httpData.recordedAt;
		viewModel.recordedById = httpData.recordedById;
		viewModel.recordedBy = httpData.recordedBy;
		viewModel.recordVersion = httpData.recordVersion;
		return viewModel;
	}
}
