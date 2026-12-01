/* eslint-disable prettier/prettier */
import { Observable } from "rxjs";
import { PageResponse } from "src/app/features/restricted-features/patient-relations/core/models/pages";

import { HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { APP_SETTINGS } from "@shared/constants/app-settings";
import { ContentsViewModel } from "@shared/models/view/contents.view";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";

interface ApiPaths {
	HV_CONTENTS_API: string;
	HV_CMS_API: string;
	HV_CATEGORY_API: string;
	UPLOAD_IMAGE_API: string;
	UPLOAD_FILE_API: string;
	UPLOAD_CONTENT_IMAGE_API: string;
	UPLOAD_ICON_API: string;
}

@Injectable({
	providedIn: "root"
})
export class CmsHttpService {
	constructor(private http: BaseGatewayHttpService) {}
	private baseUrl = APP_SETTINGS.gateway_api_url;
	private nodeAPiPrefix = APP_SETTINGS.gateway_api_v1;

	public HV_BASE_URL: string = `${this.baseUrl}${this.nodeAPiPrefix}`;
	public HV_API_PATHS: ApiPaths = {
		HV_CONTENTS_API: "cms/content",
		HV_CMS_API: "cms/page",
		HV_CATEGORY_API: "cms/category",
		UPLOAD_IMAGE_API: "cms/page/:pageName/upload-image",
		UPLOAD_FILE_API: "cms/page/:pageName/upload-file",
		UPLOAD_CONTENT_IMAGE_API: "cms/content/upload-image",
		UPLOAD_ICON_API: "cms/page/:pageName/upload-icon"
	};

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

		const path = `${this.HV_API_PATHS.HV_CONTENTS_API}`; // Adjust the path as needed
		return this.http.get<ContentsViewModel[]>(path, params);
	}

	getContentItem(contentItemId: string): Observable<ContentsViewModel> {
		const url = `${this.HV_API_PATHS.HV_CONTENTS_API}/${contentItemId}`;
		return this.http.get<ContentsViewModel>(url);
	}

	addContentItem(contentItem: ContentsViewModel): Observable<ContentsViewModel> {
		const url = `${this.HV_API_PATHS.HV_CONTENTS_API}`;
		return this.http.post<ContentsViewModel>(url, contentItem);
	}

	updateContentItem(contentItemId: string, updatedItem: Partial<ContentsViewModel>): Observable<ContentsViewModel> {
		const url = `${this.HV_API_PATHS.HV_CONTENTS_API}/${contentItemId}`;
		return this.http.patch<ContentsViewModel>(url, updatedItem);
	}

	deleteContentItem(id: string): Observable<any> {
		const url = `${this.HV_API_PATHS.HV_CONTENTS_API}/delete/${id}`;
		return this.http.delete(url, "");
	}

	uploadContentImage(imageData: any): Observable<any> {
		const url = `${this.HV_API_PATHS.UPLOAD_CONTENT_IMAGE_API}`;
		return this.http.post(url, imageData);
	}

	getUploadApiUrl(): string {
		return `${this.HV_API_PATHS.UPLOAD_CONTENT_IMAGE_API}`;
	}

	// CategoryResponse
	getCategories(): Observable<any> {
		const url = `${this.HV_API_PATHS.HV_CATEGORY_API}`;
		return this.http.get<any>(url);
	}

	createCategory(categoryData: any): Observable<any> {
		const url = `${this.HV_API_PATHS.HV_CATEGORY_API}`;
		return this.http.post(url, categoryData);
	}

	updateCategory(id: string, updateData: any): Observable<any> {
		const url = `${this.HV_API_PATHS.HV_CATEGORY_API}/${id}`;
		return this.http.patch(url, updateData);
	}

	updatePriorities(categories: Array<{ id: string; priority: number }>): Observable<any> {
		const url = `${this.HV_API_PATHS.HV_CATEGORY_API}/update/priority`;
		return this.http.post(url, categories);
	}

	deleteCategory(id: string): Observable<any> {
		const url = `${this.HV_API_PATHS.HV_CATEGORY_API}/delete/${id}`;
		return this.http.delete(url, "");
	}

	//PageName

	getPageContent(pageName: string): Observable<PageResponse> {
		return this.http.get<PageResponse>(`${this.HV_API_PATHS.HV_CMS_API}/${pageName}`);
	}

	updatePageContent(pageName: string, data: any): Observable<PageResponse> {
		return this.http.patch<PageResponse>(`${this.HV_API_PATHS.HV_CMS_API}/${pageName}`, { content: data });
	}

	uploadImage(pageName: string, imageData: File): Promise<any> {
		const url = `${this.HV_API_PATHS.UPLOAD_FILE_API.replace(":pageName", pageName)}`;
		return this.http.postFile<any>(url, { imageData }).toPromise();
	}

	uploadFile(pageName: string, formData: File): Promise<any> {
		const url = `${this.HV_API_PATHS.UPLOAD_FILE_API.replace(":pageName", pageName)}`;
		return this.http.postFile<any>(url, { file: formData }).toPromise();
	}

	uploadIcon(pageName: string, formData: File): Promise<any> {
		const url = `${this.HV_API_PATHS.UPLOAD_ICON_API.replace(":pageName", pageName)}`;
		return this.http.postFile<any>(url, { file: formData }).toPromise();
	}
}
