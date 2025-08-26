import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IClinic } from "@shared/models/interfaces/http/IClinic";
import { IHospital } from "@shared/models/interfaces/http/IHospital";

@Injectable({
	providedIn: "root"
})
export class HospitalClinicService {
	getHospitalClinicOverView<T>(
		obs$: Observable<Array<IHospital | IClinic>>,
		data: Array<T>,
		mapperFn: (item: IHospital | IClinic, value: Array<T>) => Array<T>
	): Observable<Array<T>> {
		return obs$.pipe(
			map(response => {
				response.map(item => mapperFn(item, data));
				return data;
			})
		);
	}
}
