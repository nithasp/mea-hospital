import { SeedConfigurationFormModel } from "@shared/models/forms/seed-configuration.form";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { SeedConfigurationViewModel } from "@shared/models/view/seed-configuration.view";

export class SeedConfigurationPayload {
	idUlid: string | null;
	title: string;
	templateIdConfiguration: string;
	displayIdConfiguration: string;
	systemTagType: IMasterData | number;
	isControlledSystemTag: boolean;
	startValue: number;
	endValue: any;
	prefix: any;
	separator: any;
	incrementBy: number;
	isReset: boolean;
	isOverLimitRunningId: boolean;
	isActive: boolean;
	resetFrequency: number;
	resetFrequencyUnit: IMasterData | number;
	resetTimeHour: number;
	startDateTime: string;
	endDateTime: string;

	static mapFromFormModel(formData: SeedConfigurationFormModel): SeedConfigurationPayload {
		const payload = new SeedConfigurationPayload();
		payload.idUlid = formData.idUlid;
		payload.title = formData.title;
		payload.templateIdConfiguration = formData.templateIdConfiguration;
		payload.displayIdConfiguration = formData.displayIdConfiguration;
		// payload.systemTagType = formData.systemTagType;
		// payload.isControlledSystemTag = formData.isControlledSystemTag;
		// payload.startValue = formData.startValue;
		// payload.endValue = formData.endValue;
		// payload.prefix = formData.prefix;
		// payload.separator = formData.separator;
		// payload.incrementBy = formData.incrementBy;
		// payload.isReset = formData.isReset;
		// payload.isOverLimitRunningId = formData.isOverLimitRunningId;
		payload.isActive = formData.isActive;
		payload.resetFrequency = formData.resetFrequency;
		payload.resetFrequencyUnit = formData.resetFrequencyUnit;
		// payload.resetTimeHour = formData.resetTimeHour;
		// payload.startDateTime = formData.startDateTime;
		// payload.endDateTime = formData.endDateTime;
		return payload;
	}

	static mapFromViewModel(viewData: SeedConfigurationViewModel): SeedConfigurationPayload {
		const payload = new SeedConfigurationPayload();
		payload.idUlid = viewData.idUlid;
		payload.title = viewData.title;
		payload.templateIdConfiguration = viewData.templateIdConfiguration;
		payload.displayIdConfiguration = viewData.displayIdConfiguration;
		// payload.systemTagType = viewData.systemTagType;
		// payload.isControlledSystemTag = viewData.isControlledSystemTag;
		// payload.startValue = viewData.startValue;
		// payload.endValue = viewData.endValue;
		// payload.prefix = viewData.prefix;
		// payload.separator = viewData.separator;
		// payload.incrementBy = viewData.incrementBy;
		// payload.isReset = viewData.isReset;
		// payload.isOverLimitRunningId = viewData.isOverLimitRunningId;
		payload.isActive = viewData.isActive;
		payload.resetFrequency = viewData.resetFrequency;
		payload.resetFrequencyUnit = viewData.resetFrequencyUnit;
		// payload.resetTimeHour = viewData.resetTimeHour;
		// payload.startDateTime = viewData.startDateTime;
		// payload.endDateTime = viewData.endDateTime;
		return payload;
	}
}
