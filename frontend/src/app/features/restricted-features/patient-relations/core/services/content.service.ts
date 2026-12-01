/* eslint-disable prettier/prettier */
import { Observable } from "rxjs";

import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";

import { CategoryResponse, ContentItem } from "../models/content";

import { GlobalsService } from "./globals.service";

@Injectable({
	providedIn: "root"
})
export class ContentsService {
	constructor(private http: HttpClient, private globalsSVC: GlobalsService) {}

	// public getContentItems(
	//   page: number,
	//   pageSize: number,
	//   status: string[] = [],
	//   startDate?: string,
	//   endDate?: string,
	//   category: string[] = []
	// ): Observable<ContentItem[]> {
	//   let params = new HttpParams().set("page", page.toString()).set("pageSize", pageSize.toString());

	//   status.forEach((s: string) => {
	//     params = params.append("status", s);
	//   });

	//   if (startDate) {
	//     params = params.set("startDate", startDate);
	//   }

	//   if (endDate) {
	//     params = params.set("endDate", endDate);
	//   }

	//   category.forEach((c: string) => {
	//     params = params.append("category", c);
	//   });

	//   return this.http.get<any[]>(`${this.globalsSVC.HV_BASE_URL}${this.globalsSVC.HV_API_PATHS.HV_CONTENTS_API}`, {
	//     params
	//   });
	// }
	getContentItems(page: number, pageSize: number, paramsObject: any): Observable<ContentItem[]> {
		let params = new HttpParams().set("page", page.toString()).set("pageSize", pageSize.toString());

		Object.keys(paramsObject).forEach(key => {
			if (Array.isArray(paramsObject[key])) {
				paramsObject[key].forEach((value: string) => {
					params = params.append(key, value);
				});
			} else if (paramsObject[key]) {
				params = params.set(key, paramsObject[key]);
			}
		});

		return this.http.get<ContentItem[]>(
			`${this.globalsSVC.HV_BASE_URL}${this.globalsSVC.HV_API_PATHS.HV_CONTENTS_API}`,
			{
				params
			}
		);
	}

	getContentItem(contentItemId: string): Observable<ContentItem> {
		const url = `${this.globalsSVC.HV_BASE_URL}${this.globalsSVC.HV_API_PATHS.HV_CONTENTS_API}/${contentItemId}`;
		return this.http.get<ContentItem>(url);
	}

	addContentItem(contentItem: ContentItem): Observable<ContentItem> {
		const url = `${this.globalsSVC.HV_BASE_URL}${this.globalsSVC.HV_API_PATHS.HV_CONTENTS_API}`;
		return this.http.post<ContentItem>(url, contentItem);
	}

	updateContentItem(contentItemId: string, updatedItem: Partial<ContentItem>): Observable<ContentItem> {
		const url = `${this.globalsSVC.HV_BASE_URL}${this.globalsSVC.HV_API_PATHS.HV_CONTENTS_API}/${contentItemId}`;
		return this.http.patch<ContentItem>(url, updatedItem);
	}

	deleteContentItem(id: string): Observable<any> {
		const url = `${this.globalsSVC.HV_BASE_URL}${this.globalsSVC.HV_API_PATHS.HV_CONTENTS_API}/delete/${id}`;
		return this.http.delete(url);
	}

	getCategories(): Observable<CategoryResponse> {
		const url = `${this.globalsSVC.HV_BASE_URL}${this.globalsSVC.HV_API_PATHS.HV_CATEGORY_API}`;
		return this.http.get<CategoryResponse>(url);
	}

	createCategory(categoryData: any): Observable<any> {
		const url = `${this.globalsSVC.HV_BASE_URL}${this.globalsSVC.HV_API_PATHS.HV_CATEGORY_API}`;
		return this.http.post(url, categoryData);
	}

	updateCategory(id: string, updateData: any): Observable<any> {
		const url = `${this.globalsSVC.HV_BASE_URL}${this.globalsSVC.HV_API_PATHS.HV_CATEGORY_API}/${id}`;
		return this.http.patch(url, updateData);
	}

	updatePriorities(categories: Array<{ id: string; priority: number }>): Observable<any> {
		const url = `${this.globalsSVC.HV_BASE_URL}${this.globalsSVC.HV_API_PATHS.HV_CATEGORY_API}/update/priority`;
		return this.http.post(url, categories);
	}

	deleteCategory(id: string): Observable<any> {
		const url = `${this.globalsSVC.HV_BASE_URL}${this.globalsSVC.HV_API_PATHS.HV_CATEGORY_API}/delete/${id}`;
		return this.http.delete(url);
	}
}
