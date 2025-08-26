/* eslint-disable prettier/prettier */
import { catchError, map, Observable, throwError } from "rxjs";
import { environment } from "src/environments/environment";

import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { CatalogResponse, MetaPagination } from "@shared/models/interfaces/http/ICatalogPrices";
import {
	CatelogPriceLabViewModel,
	CatelogPriceMealViewModel,
	CatelogPriceMedViewModel,
	CatelogPricePharmacyViewModel,
	CatelogPriceRediologyViewModel,
	CatelogPriceServeViewModel
} from "@shared/models/view/catalog-price.view";
import { APP_SETTINGS } from "@shared/constants/app-settings";

export interface FilterParams {
	[key: string]: number | string | undefined;

	page?: number;
	pageSize?: number;
	field?: string;
	direction?: string;
	search?: string;
	min_price?: number;
	max_price?: number;
	status?: string;
	includes?: string;
}

function formatFiltersForApi(params: FilterParams): { [key: string]: number | string | undefined } {
	const apiParams: { [key: string]: number | string | undefined } = {};

	for (const [key, value] of Object.entries(params)) {
		if (["min_price", "max_price", "status"].includes(key) && value !== undefined) {
			apiParams[`filters[${key}]`] = value;
		} else if (value !== undefined) {
			apiParams[key] = value;
		}
	}
	return apiParams;
}

@Injectable({
	providedIn: "root"
})
export class CatalogPricesHttpService {
	private baseUrl = APP_SETTINGS.api_url;
	private nodeAPiPrefix = APP_SETTINGS.node_api_prefix;
	private HV_BASE_URL: string = `${this.baseUrl}${this.nodeAPiPrefix}`;

	constructor(private http: HttpClient) {}

	private fetchData<T>(
		endpoint: string,
		filters: FilterParams,
		mapper: (item: any) => T
	): Observable<CatalogResponse<T[]>> {
		const formattedFilters = formatFiltersForApi(filters);

		let params = new HttpParams();
		Object.keys(formattedFilters).forEach(key => {
			const value = formattedFilters[key];
			if (value !== null && value !== undefined) {
				params = params.set(key, value.toString());
			}
		});

		return this.http
			.get<{ status: any; data: { items: any[]; meta: MetaPagination } }>(`${this.HV_BASE_URL}cms/${endpoint}`, {
				params
			})
			.pipe(
				map(response => {
					return {
						items: response.data.items.map(item => mapper(item)),
						meta: response.data.meta
					};
				}),
				catchError(error => {
					console.error("Error occurred:", error);
					return throwError("Something went wrong; please try again later.");
				})
			);
	}

	getPharmacyItems(filters: FilterParams): Observable<CatalogResponse<CatelogPricePharmacyViewModel[]>> {
		return this.fetchData("pharmacy", filters, CatelogPricePharmacyViewModel.mapFromHttpModel);
	}

	getLabItems(filters: FilterParams): Observable<CatalogResponse<CatelogPriceLabViewModel[]>> {
		return this.fetchData("lap", filters, CatelogPriceLabViewModel.mapFromHttpModel);
	}

	getRadiologyItems(filters: FilterParams): Observable<CatalogResponse<CatelogPriceRediologyViewModel[]>> {
		return this.fetchData("radiology", filters, CatelogPriceRediologyViewModel.mapFromHttpModel);
	}

	getServeItems(filters: FilterParams): Observable<CatalogResponse<CatelogPriceServeViewModel[]>> {
		return this.fetchData("serve", filters, CatelogPriceServeViewModel.mapFromHttpModel);
	}

	getMedicalPackageItems(filters: FilterParams): Observable<CatalogResponse<CatelogPriceMedViewModel[]>> {
		return this.fetchData("medical", filters, CatelogPriceMedViewModel.mapFromHttpModel);
	}

	getMealItems(filters: FilterParams): Observable<CatalogResponse<CatelogPriceMealViewModel[]>> {
		return this.fetchData("meal", filters, CatelogPriceMealViewModel.mapFromHttpModel);
	}
}

// TODO:filter like filters[min_price]?? filters[max_price]

//   getPharmacytems(filters: FilterParams): Observable<CatalogResponse> {
//     let formattedFilters = formatFiltersForApi(filters);

//     let params = new HttpParams();
//     Object.keys(formattedFilters).forEach(key => {
//       const value = formattedFilters[key];
//       if (value !== null && value !== undefined) {
//         params = params.set(key, value.toString());
//       }
//     });

//     return this.http.get<{ status: any, data: { items: IPharmacy[], meta: MetaPagination } }>(
//       `${this.HV_BASE_URL}/cms/pharmacy`, { params }
//     ).pipe(
//       map(response => {
//         return {
//           items: response.data.items.map(item => CatelogPricePharmacyViewModel.mapFromHttpModel(item)),
//           meta: response.data.meta
//         };
//       })
//     );
// }
