import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { LabBloodReservedHttpService } from "../http/lab-blood-reserved-http.service";
import { LabBloodReservedViewModel } from "@shared/models/view/lab-blood-reserved.view";
import { ILabBloodBankFilter } from "@shared/models/interfaces/filters/ILabBloodBankFilter";
import { LabBloodDispatchPayload } from "@shared/models/payload/lab-blood-dispatch.payload";

import { Observable } from "rxjs";
import { map } from "rxjs/operators";

@Injectable()
export class LabBloodReservedWrapperService {
	constructor(private labBloodReservedHttpService: LabBloodReservedHttpService) {}

	getLabBloodReservedList(filters: ILabBloodBankFilter): Observable<IDataV2<LabBloodReservedViewModel>> {
		return this.labBloodReservedHttpService.getLabBloodReservedList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => LabBloodReservedViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getLabBloodReservedById(reservedId: number): Observable<LabBloodReservedViewModel> {
		return this.labBloodReservedHttpService
			.getLabBloodReservedById(reservedId)
			.pipe(map(response => LabBloodReservedViewModel.mapFromHttpModel(response)));
	}

	getReserveBloodReport(reservedId: number): Observable<IBaseV2<{ pdf: any }>> {
		return this.labBloodReservedHttpService.getReserveBloodReport(reservedId);
	}

	cancelBloodReservation(reservedId: number): Observable<LabBloodReservedViewModel> {
		return this.labBloodReservedHttpService
			.cancelBloodReservation(reservedId)
			.pipe(map(response => LabBloodReservedViewModel.mapFromHttpModel(response)));
	}

	dispatchBlood(dispatchData: LabBloodDispatchPayload): Observable<IBaseV2<string>> {
		return this.labBloodReservedHttpService.dispatchBlood(dispatchData);
	}
}
