import { BehaviorSubject, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { ContentsViewModel } from "@shared/models/view/contents.view";
import { PatientRelationsHttpService } from "@shared/services/local-services/http/patient-relations-http.service";

@Injectable()
export class PatientRelationsWrapperService {
	cardCountUpdate$: BehaviorSubject<null> = new BehaviorSubject<null>(null);

	constructor(private patientRelationsHttpService: PatientRelationsHttpService) {}

	getContentItems(page: number, pageSize: number, paramsObject: any): Observable<ContentsViewModel[]> {
		return this.patientRelationsHttpService.getContentItems(page, pageSize, paramsObject);
	}

	getContentItem(contentItemId: string): Observable<ContentsViewModel> {
		return this.patientRelationsHttpService.getContentItem(contentItemId);
	}

	addContentItem(contentItem: ContentsViewModel): Observable<ContentsViewModel> {
		return this.patientRelationsHttpService.addContentItem(contentItem);
	}

	updateContentItem(contentItemId: string, updatedItem: Partial<ContentsViewModel>): Observable<ContentsViewModel> {
		return this.patientRelationsHttpService.updateContentItem(contentItemId, updatedItem);
	}

	deleteContentItem(id: string): Observable<any> {
		return this.patientRelationsHttpService.deleteContentItem(id);
	}

	uploadContentImage(imageData: any): Observable<any> {
		return this.patientRelationsHttpService.uploadContentImage(imageData);
	}

	getUploadApiUrl(): string {
		return this.patientRelationsHttpService.getUploadApiUrl();
	}

	getCategories(): Observable<any> {
		return this.patientRelationsHttpService.getCategories();
	}

	createCategory(categoryData: any): Observable<any> {
		return this.patientRelationsHttpService.createCategory(categoryData);
	}

	updateCategory(id: string, updateData: any): Observable<any> {
		return this.patientRelationsHttpService.updateCategory(id, updateData);
	}

	updatePriorities(categories: Array<{ id: string; priority: number }>): Observable<any> {
		return this.patientRelationsHttpService.updatePriorities(categories);
	}

	deleteCategory(id: string): Observable<any> {
		return this.patientRelationsHttpService.deleteCategory(id);
	}

	uploadIcon(pageName: string, file: File): Promise<any> {
		return this.patientRelationsHttpService.uploadIcon(pageName, file);
	}

	uploadFile(pageName: string, file: File): Promise<any> {
		return this.patientRelationsHttpService.uploadFile(pageName, file);
	}

	uploadImage(pageName: string, file: File): Promise<any> {
		return this.patientRelationsHttpService.uploadImage(pageName, file);
	}
}
