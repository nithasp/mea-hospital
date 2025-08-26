import { ISeedConfiguration } from "@shared/models/interfaces/http/ISeedConfiguration";

export class SeedConfigurationViewModel {
	idUlid: string;
	title: string;
	templateIdConfiguration: string;
	displayIdConfiguration: string;
	systemTagTypeId: number;
	systemTagTypeValue: string;
	isActive: boolean;
	resetFrequencyUnit: number;
	resetFrequency: number;
	static mapFromHttpModel(httpData: ISeedConfiguration): SeedConfigurationViewModel {
		const viewData = new SeedConfigurationViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.title = httpData.title;
		viewData.displayIdConfiguration = httpData.displayIdConfiguration;
		if (httpData.systemTagType) {
			viewData.systemTagTypeId = httpData.systemTagType.idInt;
			viewData.systemTagTypeValue = httpData.systemTagType.label;
		}
		viewData.isActive = httpData.isActive;
		viewData.templateIdConfiguration = httpData.templateIdConfiguration;
		viewData.resetFrequencyUnit = httpData.resetFrequencyUnit.idInt;
		viewData.resetFrequency = httpData.resetFrequency;
		return viewData;
	}
}
