import { Injectable } from "@angular/core";
import { IpdWorkListReturnMedicationHttpService as IpdPatientWorkListReturnMedicationHttpService } from "../http/ipd-work-list-return-medication-http.service";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { map, Observable } from "rxjs";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import {
	IIpdWorkListReturnMedicationView,
	IpdWorkListReturnMedicationViewModel
} from "@shared/models/view/ipd-work-list-return-medication.view";
import {
	IpdWorkListReturnMedicationCreatePayload,
	IpdWorkListReturnMedicationUpdatePayload
} from "@shared/models/payload/ipd-work-list-return-medication.payload";

@Injectable()
export class IpdPatientWorkListReturnMedicationWrapperService {
	constructor(private _ipdPatientWorkListReturnMedicationHttpService: IpdPatientWorkListReturnMedicationHttpService) {}

	getReturnMedicationList(filters: ICommonFiltersV2): Observable<IDataV2<IIpdWorkListReturnMedicationView>> {
		return this._ipdPatientWorkListReturnMedicationHttpService.getReturnMedicationList(filters).pipe(
			map(response => {
				if (response?.items) {
					const formattedContent: Array<IIpdWorkListReturnMedicationView> = [
						...response.items.map(item => IpdWorkListReturnMedicationViewModel.mapFromHttpModel(item))
					];
					return { ...response, total_elements: response.total_items, content: formattedContent };
				} else return response as any;
			})
		);
	}

	// getReturnedMedicationList(filters: ICommonFiltersV2): Observable<IDataV2<IIpdWorkListReturnedMedicationView>> {
	// 	return this._ipdPatientWorkListReturnMedicationHttpService.getReturnedMedicationList(filters).pipe(
	// 		map(response => {
	// 			if (response?.content) {
	// 				const formattedContent: Array<IIpdWorkListReturnedMedicationView> = [
	// 					...response.content.map(item => IpdWorkListReturnedMedicationViewModel.mapFromHttpModel(item))
	// 				];
	// 				return { ...response, content: formattedContent };
	// 			} else return response as any;
	// 		})
	// 	);
	// }

	createReturnMedicine(payload: IpdWorkListReturnMedicationCreatePayload) {
		return this._ipdPatientWorkListReturnMedicationHttpService.createReturnMedicine(payload);
	}

	updateReturnMedicine(payload: IpdWorkListReturnMedicationUpdatePayload, id: number) {
		return this._ipdPatientWorkListReturnMedicationHttpService.updateReturnMedicine(payload, id);
	}

	cancelReturnMedicine(note: string, id: number) {
		return this._ipdPatientWorkListReturnMedicationHttpService.cancelReturnMedicine(note, id);
	}

	printReturnMedication(id: number): Observable<
		IBaseV2<{
			pdf: any;
		}>
	> {
		return this._ipdPatientWorkListReturnMedicationHttpService.printReturnMedication(id);
	}
}
