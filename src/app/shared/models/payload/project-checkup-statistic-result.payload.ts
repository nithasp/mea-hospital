import { FormGroup } from "@angular/forms";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

import { IProjectSetupStatisticResultFilters } from "../forms/project-setup-statistic-result-filters.form";

export interface IProjectSetupStatisticResult extends ICommonFiltersV2 {
	department: Array<string> | undefined;
	check_up: Array<number> | undefined;
	projectId: number | null;
}

export class ProjectSetupStatisticResultPayload implements IProjectSetupStatisticResult {
	department: string[] | undefined;
	check_up: number[] | undefined;
	projectId: number | null;

	static mapFromFormModel(formData: FormGroup<IProjectSetupStatisticResultFilters>["value"]) {
		const payload: IProjectSetupStatisticResult = new ProjectSetupStatisticResultPayload();

		payload.department = (formData.department ?? []).length ? formData.department! : undefined;

		if (formData.peCheckAll) {
			payload.check_up = [
				formData.peCheckeye,
				formData.peCheckoral,
				formData.peChecklung,
				formData.peCheckekg,
				formData.peCheckchestxray,
				formData.peCheckinbody
			].filter((value): value is number => value !== null && value !== undefined);
		} else {
			payload.check_up = [
				formData.peCheckeye,
				formData.peCheckoral,
				formData.peChecklung,
				formData.peCheckekg,
				formData.peCheckchestxray,
				formData.peCheckinbody
			].filter((value): value is number => value !== null && value !== undefined);
		}
		payload.projectId = formData.projectId ? formData.projectId : null;

		return payload;
	}
}
