import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { ContentsViewModel } from "@shared/models/view/contents.view";
import { BaseNodeHttpService } from "@shared/services/global-services/base/base-node-http.service";
import { ExternalHttpService } from "@shared/services/global-services/base/external-http.service";

@Injectable()
export class PatientRelationsHttpService {
	constructor(private baseHttpService: BaseNodeHttpService, private externalHttpService: ExternalHttpService) {}

	getContentItems(page: number, pageSize: number, paramsObject: any): Observable<ContentsViewModel[]> {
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

		return this.baseHttpService
			.get<ContentsViewModel[]>(`cms/content`, params)
			.pipe(map((response: any) => response?.data));
	}

	getContentItem(contentItemId: string): Observable<ContentsViewModel> {
		return this.baseHttpService.get<ContentsViewModel>(`cms/content/${contentItemId}`);
	}

	addContentItem(contentItem: ContentsViewModel): Observable<ContentsViewModel> {
		return this.baseHttpService.post<ContentsViewModel>(`cms/content`, contentItem);
	}

	updateContentItem(contentItemId: string, updatedItem: Partial<ContentsViewModel>): Observable<ContentsViewModel> {
		return this.baseHttpService.patch<ContentsViewModel>(`cms/content/${contentItemId}`, updatedItem);
	}

	deleteContentItem(id: string): Observable<any> {
		return this.baseHttpService.delete(`cms/content/delete/${id}`);
	}

	uploadContentImage(imageData: any): Observable<any> {
		return this.baseHttpService.post(`cms/content/upload-image`, imageData);
	}

	getUploadApiUrl(): string {
		return `cms/content/upload-image`;
	}

	getCategories(): Observable<any> {
		return this.baseHttpService.get<any>(`cms/category`);
	}

	createCategory(categoryData: any): Observable<any> {
		return this.baseHttpService.post(`cms/category`, categoryData);
	}

	updateCategory(id: string, updateData: any): Observable<any> {
		return this.baseHttpService.patch(`cms/category/${id}`, updateData);
	}

	updatePriorities(categories: Array<{ id: string; priority: number }>): Observable<any> {
		return this.baseHttpService.post(`cms/category/update/priority`, categories);
	}

	deleteCategory(id: string): Observable<any> {
		return this.baseHttpService.delete(`cms/category/delete/${id}`);
	}

	uploadIcon(pageName: string, file: File): Promise<any> {
		const formData: FormData = new FormData();
		formData.append("file", file);
		return this.baseHttpService.post<any>(`cms/page/${pageName}/upload-icon`, formData).toPromise();
	}

	uploadFile(pageName: string, file: File): Promise<any> {
		const formData: FormData = new FormData();
		formData.append("file", file);
		return this.baseHttpService.post<any>(`cms/page/${pageName}/upload-file`, formData).toPromise();
	}

	uploadImage(pageName: string, file: File): Promise<any> {
		const formData: FormData = new FormData();
		formData.append("file", file);
		return this.baseHttpService.post<any>(`cms/page/${pageName}/upload-image`, formData).toPromise();
	}
}
