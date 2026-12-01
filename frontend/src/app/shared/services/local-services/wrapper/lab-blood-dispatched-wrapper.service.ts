import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { LabBloodDispatchedHttpService } from "../http/lab-blood-dispatched-http.service";
import { LabBloodDispatchedViewModel } from "@shared/models/view/lab-blood-dispatched.view";
import { ILabBloodBankFilter } from "@shared/models/interfaces/filters/ILabBloodBankFilter";
import { LabBloodReturnPayload } from "@shared/models/payload/lab-blood-return.payload";

import { Observable } from "rxjs";
import { map } from "rxjs/operators";

@Injectable()
export class LabBloodDispatchedWrapperService {
	constructor(private labBloodDispatchedHttpService: LabBloodDispatchedHttpService) {}

	getLabBloodDispatchedList(filters: ILabBloodBankFilter): Observable<IDataV2<LabBloodDispatchedViewModel>> {
		return this.labBloodDispatchedHttpService.getLabBloodDispatchedList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => LabBloodDispatchedViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getLabBloodDispatchedById(dispatchedId: number): Observable<LabBloodDispatchedViewModel> {
		return this.labBloodDispatchedHttpService
			.getLabBloodDispatchedById(dispatchedId)
			.pipe(map(response => LabBloodDispatchedViewModel.mapFromHttpModel(response)));
	}

	returnDispatchedBloodStock(
		dispatchedId: number,
		payload: LabBloodReturnPayload
	): Observable<LabBloodDispatchedViewModel> {
		return this.labBloodDispatchedHttpService
			.returnDispatchedBloodStock(dispatchedId, payload)
			.pipe(map(response => LabBloodDispatchedViewModel.mapFromHttpModel(response)));
	}

	revertToBloodStock(dispatchedId: number): Observable<IBaseV2<string>> {
		return this.labBloodDispatchedHttpService.revertToBloodStock(dispatchedId);
	}
}
